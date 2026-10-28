// src/components/canvas/SolarCanvas.tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Sun } from './Sun';
import { Planet } from './Planet';
import { OrbitLine } from './OrbitLine';
import { PLANETS_DATA } from '../../data/planets';
import { getVisualOrbitDistance } from '../../utils/scale';
import { useSolarStore } from '../../store/solarStore';

export function SolarCanvas() {
  const scaleMode = useSolarStore((state) => state.scaleMode);
  const showOrbits = useSolarStore((state) => state.showOrbits);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);

  return (
    <div className="absolute inset-0 w-full h-full webgl-canvas-container">
      <Canvas
        // Règle WebGL mobile non négociable : cap DPR [1, 1.5]
        dpr={[1, 1.5]}
        camera={{
          position: [0, 110, 160],
          fov: 45,
          near: 0.5,
          far: 6000,
        }}
        gl={{
          powerPreference: 'high-performance',
          antialias: true,
          stencil: false,
          depth: true,
        }}
        onPointerMissed={() => setSelectedPlanetId(null)}
      >
        {/* Lumière ambiante très douce pour déboucher les ombres du vide spatial */}
        <ambientLight intensity={0.12} />

        {/* Champ d'étoiles procédural Drei économe en GPU */}
        <Stars
          radius={400}
          depth={80}
          count={2500}
          factor={4}
          saturation={0}
          fade
          speed={0.8}
        />

        {/* Contrôles orbitaux de caméra */}
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={10}
          maxDistance={1200}
          maxPolarAngle={Math.PI / 2 + 0.05} // Ne pas passer sous le plan de base
        />

        {/* Le Soleil au centre */}
        <Sun />

        {/* Orbites filaires vectorielles */}
        {showOrbits &&
          PLANETS_DATA.map((planet) => {
            const distance = getVisualOrbitDistance(planet.orbitDistanceMillionKm, scaleMode);
            return (
              <OrbitLine
                key={`orbit-${planet.id}`}
                distance={distance}
                lineWidth={1.0}
                opacity={0.2}
              />
            );
          })}

        {/* Rendu des 8 planètes */}
        {PLANETS_DATA.map((planet) => (
          <Planet key={planet.id} planet={planet} />
        ))}
      </Canvas>
    </div>
  );
}
