// src/components/canvas/Sun.tsx
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SUN_DATA } from '../../data/planets';
import { getVisualRadius, calculateRotationSpeed } from '../../utils/scale';
import { useSolarStore } from '../../store/solarStore';
import { registerCelestialBody, unregisterCelestialBody } from '../../utils/celestialRegistry';
import { setPointerCursor, resetPointerCursor } from '../../utils/cursor';

// Couleurs statiques réutilisées en boucle (zéro allocation GPU dans useFrame)
const _colorNormal = new THREE.Color(SUN_DATA.color);
const _colorRedGiant = new THREE.Color('#FF3D00');
const _colorFlash = new THREE.Color('#FFFFFF');
const _colorNeutron = new THREE.Color('#38BDF8');
const _colorShockStart = new THREE.Color('#38BDF8');
const _colorShockEnd = new THREE.Color('#A855F7');
const _workingColor = new THREE.Color();

const SUPERNOVA_DURATION_S = 9.0;
const TAP_WINDOW_MS = 1400;

export function Sun() {
  const sunGroupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const sunMatRef = useRef<THREE.MeshBasicMaterial>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null!);
  const lightRef = useRef<THREE.PointLight>(null!);
  const shockwaveRef = useRef<THREE.Mesh>(null!);
  const shockwaveMatRef = useRef<THREE.MeshBasicMaterial>(null!);
  const ringWaveRef = useRef<THREE.Mesh>(null!);
  const ringWaveMatRef = useRef<THREE.MeshBasicMaterial>(null!);
  const jetsRef = useRef<THREE.Group>(null!);

  // Suivi des 5 taps rapides sur le Soleil pour déclencher la Supernova
  const tapCountRef = useRef<number>(0);
  const lastTapTimeRef = useRef<number>(0);
  const supernovaTimeRef = useRef<number>(0);
  const supernovaEndingRef = useRef<boolean>(false);

  const scaleMode = useSolarStore((state) => state.scaleMode);
  const timeSpeed = useSolarStore((state) => state.timeSpeed);
  const isPaused = useSolarStore((state) => state.isPaused);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);
  const isSelected = useSolarStore((state) => state.selectedPlanetId === 'sun');
  const supernovaActive = useSolarStore((state) => state.supernovaActive);
  const triggerSupernova = useSolarStore((state) => state.triggerSupernova);
  const endSupernova = useSolarStore((state) => state.endSupernova);
  const showToast = useSolarStore((state) => state.showToast);

  const radius = getVisualRadius(SUN_DATA.radiusKm, true, scaleMode);
  const rotSpeed = calculateRotationSpeed(SUN_DATA.rotationPeriodHours, timeSpeed);
  const baseIntensity = modeIntensity(scaleMode);

  useEffect(() => {
    if (sunGroupRef.current) {
      registerCelestialBody('sun', sunGroupRef.current);
    }
    return () => {
      unregisterCelestialBody('sun');
      resetPointerCursor();
    };
  }, []);

  // Réinitialisation propre des chronos à chaque démarrage/fin de supernova
  useEffect(() => {
    if (supernovaActive) {
      supernovaTimeRef.current = 0;
      supernovaEndingRef.current = false;
    } else {
      if (meshRef.current) meshRef.current.scale.set(1, 1, 1);
      if (sunMatRef.current) sunMatRef.current.color.copy(_colorNormal);
      if (glowRef.current) glowRef.current.scale.set(1, 1, 1);
      if (glowMatRef.current) {
        glowMatRef.current.color.set('#FF9500');
        glowMatRef.current.opacity = 0.3;
      }
      if (lightRef.current) lightRef.current.intensity = baseIntensity;
    }
  }, [supernovaActive, baseIntensity]);

  const handleSunClick = () => {
    // Pendant la supernova, ignorer les taps pour ne jamais re-zoomer sur le Soleil
    if (supernovaActive) return;

    const now = performance.now();
    if (now - lastTapTimeRef.current <= TAP_WINDOW_MS) {
      tapCountRef.current += 1;
    } else {
      tapCountRef.current = 1;
    }
    lastTapTimeRef.current = now;

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      triggerSupernova();
      return;
    }

    setSelectedPlanetId('sun');
    if (tapCountRef.current === 3) {
      showToast('Instabilité solaire détectée…');
    }
  };

  useFrame((_, delta) => {
    if (!supernovaActive) {
      if (!isPaused && meshRef.current) {
        meshRef.current.rotation.y += delta * rotSpeed;
      }
      if (glowRef.current) {
        const time = performance.now() * 0.0015;
        const scale = 1 + Math.sin(time) * 0.02;
        glowRef.current.scale.set(scale, scale, scale);
      }
      return;
    }

    // Séquence cinématique Supernova (9 secondes) — 100% mutations directes, zéro allocation
    supernovaTimeRef.current += delta;
    const t = supernovaTimeRef.current;

    if (t >= SUPERNOVA_DURATION_S) {
      if (!supernovaEndingRef.current) {
        supernovaEndingRef.current = true;
        endSupernova();
      }
      return;
    }

    if (t < 2.4) {
      // Phase 1 (0 -> 2.4s) : Gonflement en géante rouge instable & vibrations
      const p = t / 2.4;
      const tremor = Math.sin(t * (18 + p * 28)) * 0.06 * p;
      const s = 1 + p * 0.75 + tremor;
      meshRef.current?.scale.set(s, s, s);
      sunMatRef.current?.color.copy(_colorNormal).lerp(_colorRedGiant, Math.min(1, p * 1.2));
      if (glowRef.current && glowMatRef.current) {
        const gs = 1 + p * 0.95;
        glowRef.current.scale.set(gs, gs, gs);
        glowMatRef.current.color.copy(_colorRedGiant);
        glowMatRef.current.opacity = 0.3 + p * 0.45;
      }
      if (lightRef.current) lightRef.current.intensity = baseIntensity * (1 + p * 0.9);
      if (shockwaveRef.current) shockwaveRef.current.visible = false;
      if (ringWaveRef.current) ringWaveRef.current.visible = false;
      if (jetsRef.current) jetsRef.current.visible = false;
    } else if (t < 3.1) {
      // Phase 2 (2.4 -> 3.1s) : Effondrement brutal du cœur & flash blanc incandescent
      const p = (t - 2.4) / 0.7;
      const s = THREE.MathUtils.lerp(1.75, 0.22, p * p);
      meshRef.current?.scale.set(s, s, s);
      sunMatRef.current?.color.copy(_colorRedGiant).lerp(_colorFlash, p);
      if (glowRef.current && glowMatRef.current) {
        const gs = THREE.MathUtils.lerp(1.95, 3.2, p);
        glowRef.current.scale.set(gs, gs, gs);
        glowMatRef.current.color.copy(_colorFlash);
        glowMatRef.current.opacity = 0.75 + p * 0.25;
      }
      if (lightRef.current) lightRef.current.intensity = baseIntensity * (1.9 + p * 3.5);
      if (shockwaveRef.current) shockwaveRef.current.visible = false;
      if (ringWaveRef.current) ringWaveRef.current.visible = false;
      if (jetsRef.current) jetsRef.current.visible = false;
    } else if (t < 7.6) {
      // Phase 3 (3.1 -> 7.6s) : Onde de choc nébuleuse + étoile à neutrons (pulsar) au centre
      const p = (t - 3.1) / 4.5;
      meshRef.current?.scale.set(0.24, 0.24, 0.24);
      if (meshRef.current) meshRef.current.rotation.y += delta * 14;
      sunMatRef.current?.color.copy(_colorFlash).lerp(_colorNeutron, Math.min(1, p * 3));

      if (glowRef.current && glowMatRef.current) {
        const gs = 0.55 + Math.sin(t * 20) * 0.06;
        glowRef.current.scale.set(gs, gs, gs);
        glowMatRef.current.color.copy(_colorNeutron);
        glowMatRef.current.opacity = 0.65;
      }
      if (lightRef.current) {
        lightRef.current.intensity = baseIntensity * THREE.MathUtils.lerp(5.4, 0.8, Math.min(1, p * 2.2));
      }

      // Expansion de la sphère d'onde de choc
      if (shockwaveRef.current && shockwaveMatRef.current) {
        shockwaveRef.current.visible = true;
        const waveScale = 1 + Math.pow(p, 0.75) * 28;
        shockwaveRef.current.scale.set(waveScale, waveScale, waveScale);
        _workingColor.copy(_colorShockStart).lerp(_colorShockEnd, p);
        shockwaveMatRef.current.color.copy(_workingColor);
        shockwaveMatRef.current.opacity = Math.max(0, (1 - p) * 0.65);
      }

      // Onde de choc équatoriale dans le plan écliptique
      if (ringWaveRef.current && ringWaveMatRef.current) {
        ringWaveRef.current.visible = true;
        const ringScale = 1 + Math.pow(p, 0.7) * 34;
        ringWaveRef.current.scale.set(ringScale, ringScale, 1);
        ringWaveMatRef.current.color.copy(_colorShockStart).lerp(_colorShockEnd, p);
        ringWaveMatRef.current.opacity = Math.max(0, (1 - p) * 0.8);
      }

      // Jets polaires du pulsar en rotation rapide
      if (jetsRef.current) {
        jetsRef.current.visible = true;
        jetsRef.current.rotation.y += delta * 6;
        jetsRef.current.rotation.z = 0.35;
      }
    } else {
      // Phase 4 (7.6 -> 9.0s) : Régénération douce vers le Soleil normal
      const p = (t - 7.6) / 1.4;
      const ease = 1 - Math.pow(1 - p, 3);
      const s = THREE.MathUtils.lerp(0.24, 1.0, ease);
      meshRef.current?.scale.set(s, s, s);
      sunMatRef.current?.color.copy(_colorNeutron).lerp(_colorNormal, ease);
      if (glowRef.current && glowMatRef.current) {
        const gs = THREE.MathUtils.lerp(0.55, 1.0, ease);
        glowRef.current.scale.set(gs, gs, gs);
        glowMatRef.current.color.copy(_colorNeutron).lerp(_colorNormal, ease);
        glowMatRef.current.opacity = THREE.MathUtils.lerp(0.65, 0.3, ease);
      }
      if (lightRef.current) {
        lightRef.current.intensity = THREE.MathUtils.lerp(baseIntensity * 0.8, baseIntensity, ease);
      }
      if (shockwaveRef.current) shockwaveRef.current.visible = false;
      if (ringWaveRef.current) ringWaveRef.current.visible = false;
      if (jetsRef.current) jetsRef.current.visible = false;
    }
  }, -3);

  return (
    <group ref={sunGroupRef} position={[0, 0, 0]}>
      {/* Source lumineuse ponctuelle centrale illuminant toutes les planètes */}
      <pointLight
        ref={lightRef}
        color="#FFF6D5"
        intensity={baseIntensity}
        distance={2500}
        decay={1.2}
      />

      {/* Sphère principale du Soleil */}
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointerCursor();
        }}
        onPointerOut={resetPointerCursor}
        onClick={(e) => {
          e.stopPropagation();
          handleSunClick();
        }}
      >
        <sphereGeometry args={[radius, 32, 32]} />
        <meshBasicMaterial ref={sunMatRef} color={SUN_DATA.color} />
      </mesh>

      {/* Halo d'aura / couronne solaire */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[radius * 1.18, 32, 32]} />
        <meshBasicMaterial
          ref={glowMatRef}
          color="#FF9500"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Calque Supernova monté uniquement pendant l'Easter Egg (0 draw call au repos) */}
      {supernovaActive && (
        <>
          {/* Sphère d'onde de choc nébuleuse */}
          <mesh ref={shockwaveRef} visible={false}>
            <sphereGeometry args={[radius, 32, 32]} />
            <meshBasicMaterial
              ref={shockwaveMatRef}
              color="#38BDF8"
              transparent
              opacity={0.6}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Anneau d'onde de choc dans le plan écliptique */}
          <mesh ref={ringWaveRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
            <ringGeometry args={[radius * 0.85, radius * 1.15, 48]} />
            <meshBasicMaterial
              ref={ringWaveMatRef}
              color="#38BDF8"
              transparent
              opacity={0.8}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Jets polaires relativistes du pulsar central */}
          <group ref={jetsRef} visible={false}>
            <mesh position={[0, radius * 1.4, 0]}>
              <coneGeometry args={[radius * 0.16, radius * 2.6, 12]} />
              <meshBasicMaterial
                color="#7DD3FC"
                transparent
                opacity={0.75}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, -radius * 1.4, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[radius * 0.16, radius * 2.6, 12]} />
              <meshBasicMaterial
                color="#7DD3FC"
                transparent
                opacity={0.75}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        </>
      )}

      {/* Bague de sélection active */}
      {isSelected && !supernovaActive && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.3, radius * 1.38, 48]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function modeIntensity(scaleMode: string): number {
  return scaleMode === 'logarithmic' ? 4500 : 12000;
}
