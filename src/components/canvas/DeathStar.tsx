// src/components/canvas/DeathStar.tsx
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import { useSolarStore } from '../../store/solarStore';
import { getVisualOrbitDistance, calculateOrbitalSpeed } from '../../utils/scale';
import { registerCelestialBody, unregisterCelestialBody } from '../../utils/celestialRegistry';
import { setPointerCursor, resetPointerCursor } from '../../utils/cursor';

export const DEATH_STAR_ID = 'death-star';
export const DEATH_STAR_VISUAL_RADIUS = 1.75;
// Positionnée dans la ceinture d'astéroïdes (entre Mars 228 M km et Jupiter 778 M km)
const DEATH_STAR_ORBIT_MILLION_KM = 420;
const DEATH_STAR_ORBITAL_PERIOD_DAYS = 1680;

const EMITTER_ANGLES = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI * 2) / 8);

/**
 * Génère deux textures procédurales légères (512×256) :
 * - colorMap : panneaux de blindage métalliques + tranchée équatoriale
 * - emissiveMap : micro-lumières de hublots impériaux
 */
function createDeathStarTextures(): {
  colorMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 256;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const ectx = emissiveCanvas.getContext('2d');

  if (ctx && ectx) {
    // Base métallique grise
    ctx.fillStyle = '#8b96a5';
    ctx.fillRect(0, 0, width, height);

    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, width, height);

    // Générateur pseudo-aléatoire déterministe pour les panneaux de blindage
    let seed = 1977;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Bandes de panneaux rectangulaires (méridiens & parallèles)
    const rows = 24;
    const rowH = height / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 16 + Math.floor(rand() * 16);
      const colW = width / cols;
      for (let c = 0; c < cols; c++) {
        const shade = Math.floor(118 + rand() * 44);
        ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
        ctx.fillRect(c * colW + 0.5, r * rowH + 0.5, colW - 1, rowH - 1);

        // Micro-hublots lumineux épars
        if (rand() > 0.84) {
          ectx.fillStyle = rand() > 0.3 ? '#cbd5e1' : '#7dd3fc';
          ectx.fillRect(c * colW + rand() * (colW - 2), r * rowH + rand() * (rowH - 2), 1.6, 1.2);
        }
      }
      // Ligne horizontale de structure
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(0, r * rowH, width, 0.8);
    }

    // Tranchée équatoriale sombre et profonde
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, height / 2 - 5, width, 10);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, height / 2 - 6, width, 1.5);
    ctx.fillRect(0, height / 2 + 5, width, 1.5);

    // Lumières fines dans la tranchée équatoriale
    for (let x = 0; x < width; x += 6) {
      if (rand() > 0.45) {
        ectx.fillStyle = '#94a3b8';
        ectx.fillRect(x, height / 2 - 1, 2, 1.5);
      }
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;

  return { colorMap, emissiveMap };
}

export function DeathStar() {
  const deathStarActive = useSolarStore((state) => state.deathStarActive);
  if (!deathStarActive) return null;
  return <DeathStarMesh />;
}

function DeathStarMesh() {
  const groupRef = useRef<THREE.Group>(null!);
  const bodyRef = useRef<THREE.Group>(null!);
  const laserGroupRef = useRef<THREE.Group>(null!);
  const angleRef = useRef<number>(1.05);
  const laserClockRef = useRef<number>(0);

  const scaleMode = useSolarStore((state) => state.scaleMode);
  const timeSpeed = useSolarStore((state) => state.timeSpeed);
  const isPaused = useSolarStore((state) => state.isPaused);
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);

  const isSelected = selectedPlanetId === DEATH_STAR_ID;
  const r = scaleMode === 'logarithmic' ? DEATH_STAR_VISUAL_RADIUS : 1.1;
  const hitboxRadius = Math.max(r * 2.1, 3.4);
  const orbitDistance = getVisualOrbitDistance(DEATH_STAR_ORBIT_MILLION_KM, scaleMode);
  // Altitude au-dessus de l'épaisseur max de la ceinture d'astéroïdes (zéro collision garantie)
  const orbitElevationY = scaleMode === 'logarithmic' ? 5.4 : 7.2;

  // Textures procédurales générées une fois et libérées proprement au démontage (dispose)
  const { colorMap, emissiveMap } = useMemo(() => createDeathStarTextures(), []);

  useEffect(() => {
    return () => {
      colorMap.dispose();
      emissiveMap.dispose();
    };
  }, [colorMap, emissiveMap]);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(
        Math.cos(angleRef.current) * orbitDistance,
        orbitElevationY,
        Math.sin(angleRef.current) * orbitDistance
      );
      registerCelestialBody(DEATH_STAR_ID, groupRef.current);
    }
    return () => {
      unregisterCelestialBody(DEATH_STAR_ID);
      resetPointerCursor();
    };
  }, [orbitDistance, orbitElevationY]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    if (!isPaused) {
      const orbSpeed = calculateOrbitalSpeed(DEATH_STAR_ORBITAL_PERIOD_DAYS, timeSpeed);
      angleRef.current += delta * orbSpeed;
      if (bodyRef.current) {
        bodyRef.current.rotation.y += delta * 0.22;
      }
    }

    groupRef.current.position.set(
      Math.cos(angleRef.current) * orbitDistance,
      orbitElevationY,
      Math.sin(angleRef.current) * orbitDistance
    );

    // Tir périodique du superlaser vert (toutes les 6s pendant 0.9s)
    laserClockRef.current = (laserClockRef.current + delta) % 6.0;
    if (laserGroupRef.current) {
      const firing = laserClockRef.current > 4.5 && laserClockRef.current < 5.4;
      laserGroupRef.current.visible = firing;
    }
  }, -3);

  const dishRadius = r * 0.31;
  const dishDepth = r * 0.14;

  return (
    <group ref={groupRef}>
      {/* Hitbox tactile élargie invisible */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointerCursor();
        }}
        onPointerOut={resetPointerCursor}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedPlanetId(DEATH_STAR_ID);
        }}
      >
        <sphereGeometry args={[hitboxRadius, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Modèle procédural détaillé de l'Étoile Noire */}
      <group ref={bodyRef}>
        {/* Coque sphérique métallique texturée (budget 32×32 respecté) */}
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            setPointerCursor();
          }}
          onPointerOut={resetPointerCursor}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPlanetId(DEATH_STAR_ID);
          }}
        >
          <sphereGeometry args={[r, 32, 32]} />
          <meshStandardMaterial
            map={colorMap}
            emissive="#ffffff"
            emissiveMap={emissiveMap}
            emissiveIntensity={0.55}
            metalness={0.55}
            roughness={0.5}
          />
        </mesh>

        {/* Anneau de relief de la tranchée équatoriale */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r * 0.992, r * 0.032, 10, 32]} />
          <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.65} />
        </mesh>

        {/* Parabole concave 3D du superlaser (hémisphère nord) */}
        <group position={[0, r * 0.45, r * 0.81]} rotation={[-0.5, 0, 0]}>
          {/* Rebord métallique biseauté épousant la coque */}
          <mesh>
            <torusGeometry args={[dishRadius, r * 0.032, 12, 32]} />
            <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.35} />
          </mesh>

          {/* Cuvette concave intérieure (cône creusé orienté vers l'intérieur) */}
          <mesh position={[0, 0, -dishDepth * 0.45]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[dishRadius * 0.98, r * 0.055, dishDepth, 24, 1, true]} />
            <meshStandardMaterial
              color="#334155"
              metalness={0.7}
              roughness={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Disque de fond sombre au centre de la parabole */}
          <mesh position={[0, 0, -dishDepth * 0.92]}>
            <circleGeometry args={[r * 0.065, 16]} />
            <meshStandardMaterial color="#020617" roughness={0.9} />
          </mesh>

          {/* Anneau intérieur technologique */}
          <mesh position={[0, 0, -dishDepth * 0.42]}>
            <torusGeometry args={[dishRadius * 0.56, r * 0.014, 8, 24]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
          </mesh>

          {/* 8 bras concentrateurs radiaux de la parabole */}
          {EMITTER_ANGLES.map((angle, idx) => (
            <mesh
              key={`rib-${idx}`}
              position={[
                Math.cos(angle) * dishRadius * 0.52,
                Math.sin(angle) * dishRadius * 0.52,
                -dishDepth * 0.45,
              ]}
              rotation={[0, 0, angle]}
            >
              <boxGeometry args={[dishRadius * 0.84, r * 0.014, r * 0.016]} />
              <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.4} />
            </mesh>
          ))}

          {/* Émetteur central émeraude du superlaser */}
          <mesh position={[0, 0, -dishDepth * 0.72]}>
            <sphereGeometry args={[r * 0.058, 12, 12]} />
            <meshBasicMaterial color="#4ade80" />
          </mesh>

          {/* Tir superlaser vert : point focal + faisceau cœur blanc + halo vert additif */}
          <group ref={laserGroupRef} visible={false}>
            {/* Point de convergence devant la parabole */}
            <mesh position={[0, 0, r * 0.28]}>
              <sphereGeometry args={[r * 0.075, 12, 12]} />
              <meshBasicMaterial
                color="#bbf7d0"
                transparent
                opacity={0.95}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {/* 8 faisceaux convergeant du bord de la parabole vers le point focal */}
            {EMITTER_ANGLES.map((angle, idx) => (
              <mesh
                key={`beam-${idx}`}
                position={[
                  Math.cos(angle) * dishRadius * 0.46,
                  Math.sin(angle) * dishRadius * 0.46,
                  r * 0.14,
                ]}
                rotation={[
                  -Math.sin(angle) * 0.82,
                  Math.cos(angle) * 0.82,
                  angle,
                ]}
              >
                <boxGeometry args={[dishRadius * 0.96, r * 0.012, r * 0.012]} />
                <meshBasicMaterial
                  color="#4ade80"
                  transparent
                  opacity={0.8}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            ))}

            {/* Cœur incandescent du faisceau principal */}
            <mesh position={[0, 0, r * 6.8]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[r * 0.022, r * 0.032, r * 13, 8]} />
              <meshBasicMaterial color="#dcfce7" />
            </mesh>

            {/* Halo vert additif du faisceau principal */}
            <mesh position={[0, 0, r * 6.8]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[r * 0.065, r * 0.09, r * 13, 8]} />
              <meshBasicMaterial
                color="#22c55e"
                transparent
                opacity={0.65}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* Anneau indicateur de sélection active */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r * 1.38, r * 1.52, 36]} />
          <meshBasicMaterial color="#22c55e" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Étiquette cliquable orientée caméra */}
      <Billboard position={[0, r + 1.1, 0]}>
        <Text
          fontSize={1.05}
          color={isSelected ? '#4ade80' : '#cbd5e1'}
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.08}
          outlineColor="#090d16"
          onPointerOver={(e) => {
            e.stopPropagation();
            setPointerCursor();
          }}
          onPointerOut={resetPointerCursor}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPlanetId(DEATH_STAR_ID);
          }}
        >
          Étoile Noire
        </Text>
      </Billboard>
    </group>
  );
}
