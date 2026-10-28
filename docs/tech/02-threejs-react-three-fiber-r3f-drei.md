# Fiche Tech 02 : Three.js, React Three Fiber (R3F) & Utilitaires Drei 🌐

## 1. Le Concept Fondamental de React Three Fiber
**React Three Fiber (R3F)** n'est pas un wrapper ou une couche d'émulation : c'est un **réconciliateur React officiel pour Three.js** (au même titre que `react-dom` est le réconciliateur pour les balises HTML).

Chaque balise JSX déclarée dans un `<Canvas>` instancie directement l'objet Three.js correspondant sans surcoût de performance :
- `<mesh />` instancie `new THREE.Mesh()`
- `<sphereGeometry />` instancie `new THREE.SphereGeometry()`
- `<meshStandardMaterial />` instancie `new THREE.MeshStandardMaterial()`

```
  React JSX Declarative Tree               Three.js Scene Graph (WebGL)
┌────────────────────────────┐           ┌─────────────────────────────┐
│ <Canvas>                   │           │ new THREE.Scene()           │
│   <ambientLight />         │  ──────>  │   ├── new THREE.AmbientLight│
│   <mesh ref={planetRef}>   │           │   └── new THREE.Mesh()      │
│     <sphereGeometry />     │           │         ├── Geometry        │
│     <meshStandardMaterial/>│           │         └── Material        │
│   </mesh>                  │           └─────────────────────────────┘
│ </Canvas>                  │
└────────────────────────────┘
```

---

## 2. Alternatives & Compromis Techniques (Trade-offs)

| Critère | R3F + Drei (Choix Retenu) | Three.js Vanilla (Impératif) | Babylon.js |
| :--- | :--- | :--- | :--- |
| **Gestion du cycle de vie** | Déclaratif via composants React, nettoyage automatique | Manuel (`scene.add`, `scene.remove`, `dispose`) | Déclaratif ou impératif |
| **Composabilité** | Maximale : composants réutilisables (`<Planet />`, `<Orbit />`) | Faible : code monolithique difficile à fragmenter | Bonne mais écosystème React réduit |
| **Écosystème d'aides** | Gigantesque grâce à **Drei** (`CameraControls`, `Stars`, `Line`) | Dépendances disparates issues de `three/addons` | Nombreux utilitaires intégrés |
| **Courbe d'apprentissage** | Nécessite la maîtrise conjointe de React et WebGL | Requiert une gestion rigoureuse de la boucle d'anim | Spécifique au moteur Babylon |

---

## 3. L'Écosystème Drei : Accélérateur de Développement
La bibliothèque `@react-three/drei` fournit des abstractions haut niveau taillées pour la production :
- `<CameraControls />` : Gestion cinématique fluide des angles de vue et focales.
- `<Line />` / `Line2` : Traçage de lignes filaires avec épaisseur constante en pixels (crucial pour les orbites).
- `<Stars />` : Arrière-plan de champ d'étoiles procédural économe en mémoire GPU.
- `<Billboard />` : Étiquettes textuelles qui font face en permanence à la caméra.

---

## 4. Exemple d'Implémentation d'un Astre dans R3F

```tsx
import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface PlanetProps {
  radius: number;
  rotationSpeed: number;
  orbitRadius: number;
  orbitSpeed: number;
}

export function Planet({ radius, rotationSpeed, orbitRadius, orbitSpeed }: PlanetProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const orbitGroupRef = useRef<THREE.Group>(null!);

  useFrame((_, delta) => {
    // Rotation propre sur l'axe polaire
    meshRef.current.rotation.y += delta * rotationSpeed;
    // Révolution orbitale autour du Soleil
    orbitGroupRef.current.rotation.y += delta * orbitSpeed;
  });

  return (
    <group ref={orbitGroupRef}>
      <mesh ref={meshRef} position={[orbitRadius, 0, 0]}>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial color="#4A90E2" roughness={0.7} />
      </mesh>
    </group>
  );
}
```

---

## 5. Pièges Fréquents (Gotchas)
1. **Ne pas confondre Hooks DOM et Hooks R3F :** `useFrame` et `useThree` ne peuvent être appelés qu'**à l'intérieur** d'un composant enfant de `<Canvas>`. Ils lèvent une exception s'ils sont appelés au niveau racine du composant parent.
2. **Propriété `attach` :** R3F devine automatiquement l'attachement (`material`, `geometry`), mais pour des configurations personnalisées (ex. textures, shaders), l'attribut `attach="map"` ou `attach="material"` est indispensable.

