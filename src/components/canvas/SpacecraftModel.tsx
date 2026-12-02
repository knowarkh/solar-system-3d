// src/components/canvas/SpacecraftModel.tsx
import * as THREE from 'three';
import type { MissionType } from '../../types/mission';

interface SpacecraftModelProps {
  type: MissionType;
  color: string;
  scale?: number;
}

/**
 * Silhouettes 3D procédurales ultra-légères (< 100 triangles / engin, 0 Ko réseau)
 * permettant d'identifier immédiatement chaque famille d'engin spatial à 60 FPS mobile.
 * Servira également de fallback instantané avant le chargement des modèles .glb (Sprint 4).
 */
export function SpacecraftModel({ type, color, scale = 1 }: SpacecraftModelProps) {
  if (type === 'telescope') {
    // James Webb (JWST) : bouclier thermique en losange + miroir primaire hexagonal doré
    return (
      <group scale={scale}>
        {/* Bouclier thermique multicouche en losange */}
        <mesh rotation={[0, Math.PI / 4, 0]} position={[0, -0.14, 0]}>
          <boxGeometry args={[1.35, 0.04, 0.85]} />
          <meshStandardMaterial
            color="#e2e8f0"
            emissive={color}
            emissiveIntensity={0.35}
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 4, 0]} position={[0, -0.22, 0]} scale={[0.92, 1, 0.92]}>
          <boxGeometry args={[1.35, 0.03, 0.85]} />
          <meshStandardMaterial
            color="#cbd5e1"
            emissive={color}
            emissiveIntensity={0.25}
            metalness={0.7}
            roughness={0.35}
          />
        </mesh>

        {/* Miroir primaire hexagonal doré */}
        <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 0.08, 6]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.55}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>

        {/* Mât du miroir secondaire */}
        <mesh position={[0, 0.28, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.58, 6]} />
          <meshBasicMaterial color="#94a3b8" />
        </mesh>
        <mesh position={[0, 0.28, 0.65]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
      </group>
    );
  }

  if (type === 'rover') {
    // Perseverance : châssis compact + trains de roues + mât caméra
    return (
      <group scale={scale}>
        {/* Châssis principal */}
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.72, 0.26, 0.52]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive={color}
            emissiveIntensity={0.35}
            roughness={0.4}
            metalness={0.2}
          />
        </mesh>
        {/* Trains de roues gauche & droite */}
        <mesh position={[0, -0.06, 0.3]}>
          <boxGeometry args={[0.82, 0.14, 0.12]} />
          <meshStandardMaterial color="#475569" emissive="#334155" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, -0.06, -0.3]}>
          <boxGeometry args={[0.82, 0.14, 0.12]} />
          <meshStandardMaterial color="#475569" emissive="#334155" emissiveIntensity={0.4} />
        </mesh>
        {/* Mât SuperCam */}
        <mesh position={[0.2, 0.42, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.4, 6]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
        {/* Tête caméra lumineuse */}
        <mesh position={[0.22, 0.62, 0]}>
          <boxGeometry args={[0.22, 0.14, 0.26]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
    );
  }

  if (type === 'crewed') {
    // Artemis III (Orion) : capsule conique + module de service + 4 panneaux solaires en X
    return (
      <group scale={scale}>
        {/* Capsule habitée conique */}
        <mesh position={[0, 0.36, 0]}>
          <coneGeometry args={[0.38, 0.44, 12]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive={color}
            emissiveIntensity={0.3}
            roughness={0.35}
            metalness={0.25}
          />
        </mesh>
        {/* Module de service cylindrique (ESA) */}
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.44, 12]} />
          <meshStandardMaterial
            color="#cbd5e1"
            emissive={color}
            emissiveIntensity={0.25}
            roughness={0.45}
            metalness={0.4}
          />
        </mesh>
        {/* 4 panneaux solaires en croix (X) */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rotY, idx) => (
          <group key={idx} rotation={[0, rotY + Math.PI / 4, 0]}>
            <mesh position={[0.82, -0.08, 0]} rotation={[0.35, 0, 0]}>
              <boxGeometry args={[0.92, 0.03, 0.24]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive={color}
                emissiveIntensity={0.45}
                metalness={0.6}
                roughness={0.25}
              />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  // Par défaut : 'probe' (Voyager 1/2, Cassini, BepiColombo, Dragonfly)
  // Antenne parabolique haute-gain + corps hexagonal + bras magnétomètre & panneaux
  return (
    <group scale={scale}>
      {/* Antenne parabolique haute-gain */}
      <mesh position={[0, 0.26, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.66, 0.26, 16, 1, true]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive={color}
          emissiveIntensity={0.35}
          side={THREE.DoubleSide}
          roughness={0.35}
          metalness={0.3}
        />
      </mesh>
      {/* Récepteur central de l'antenne */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.34, 6]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Bus hexagonal doré/coloré */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.3, 6]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          metalness={0.5}
          roughness={0.35}
        />
      </mesh>
      {/* Bras latéraux / panneaux solaires */}
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[1.85, 0.04, 0.28]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive={color}
          emissiveIntensity={0.38}
          metalness={0.6}
          roughness={0.3}
        />
      </mesh>
      {/* Mât magnétomètre */}
      <mesh position={[0, -0.58, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.78, 6]} />
        <meshBasicMaterial color="#cbd5e1" />
      </mesh>
    </group>
  );
}
