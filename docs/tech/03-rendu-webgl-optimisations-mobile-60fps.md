# Fiche Tech 03 : Optimisations WebGL & Framerate 60 FPS Mobile ⚡📱

## 1. Le Défi Mobile : Énergie, Chaleur et Framerate
Le rendu WebGL 3D sur smartphone fait face à deux contraintes physiques majeures :
1. **L'enveloppe thermique (*thermal throttling*) :** Si le processeur graphique (GPU) est sollicité à 100% de sa capacité, le smartphone surchauffe en moins de 2 minutes et bride automatiquement sa fréquence d'horloge, faisant chuter le framerate de 60 à 20 FPS.
2. **L'autonomie de la batterie :** Chaque calcul de pixel (fragment shader) et chaque passage du Garbage Collector (GC) réduit l'autonomie du terminal.

Pour garantir un **framerate stable ≥ 50-60 FPS**, nous appliquons un ensemble de règles strictes d'ingénierie WebGL.

---

## 2. Règle N°1 : Plafonner le Device Pixel Ratio (`dpr`)

Sur un iPhone ou un smartphone haut de gamme récent, le `window.devicePixelRatio` natif atteint **3.0** (écran Super Retina). 
Rendre une scène 3D à un ratio de 3.0 signifie calculer **9 fois plus de pixels** qu'à un ratio de 1.0 !

```tsx
// Configuration Canvas R3F obligatoire
<Canvas
  dpr={[1, 1.5]} // Limite le rendu entre 1x et 1.5x max
  gl={{
    powerPreference: 'high-performance',
    antialias: true,
    stencil: false,
    depth: true,
  }}
>
```

| Device Pixel Ratio | Nombre de Pixels calculés (ex. 390x844) | Charge GPU relative | Rendu perceptible sur 6 pouces |
| :--- | :--- | :--- | :--- |
| **DPR = 1.0** | ~329 000 pixels | 100% (Base) | Très fluide, léger crénelage |
| **DPR = 1.5 (Choix Retenu)** | **~740 000 pixels** | **225% (Idéal)** | **Netteté visuelle parfaite, 60 FPS garanti** |
| **DPR = 3.0 (Natif Retina)** | ~2 960 000 pixels | 900% (Critique) | Surchauffe, chute à 25 FPS |

---

## 3. Règle N°2 : Plafond Polygonal à 32 Segments

Une sphère planétaire par défaut dans Three.js utilise souvent 64 ou 128 segments pour paraître lisse. 
Sur un écran mobile, une résolution de **32 segments longitudinaux et latitudinaux** produit une courbure indistinguable de la perfection tout en réduisant considérablement le nombre de sommets :

```tsx
// Recommandé mobile :
<sphereGeometry args={[planetRadius, 32, 32]} /> // ~1 000 sommets

// À PROSCRIRE sur mobile :
<sphereGeometry args={[planetRadius, 128, 128]} /> // ~16 000 sommets par astre !
```

---

## 4. Règle N°3 : Boucle `useFrame` Zéro-Allocation & Zéro-Re-render

Le Garbage Collector (GC) de JavaScript suspend l'exécution du thread principal lorsqu'il libère de la mémoire. Toute création d'objet dans la boucle à 60 FPS déclenche des micro-saccades (*jank*).

### ❌ Mauvaise pratique (Déclenche le Garbage Collector) :
```tsx
useFrame(() => {
  // Mauvais : instancie un nouvel objet à chaque frame (60 fois par seconde !)
  const tempVec = new THREE.Vector3(x, y, z);
  meshRef.current.position.copy(tempVec);
});
```

### ✅ Bonne pratique (Recyclage de mémoire hors de la boucle) :
```tsx
const reusableVec = new THREE.Vector3(); // Alloué une seule fois en mémoire

export function Planet() {
  useFrame((_, delta) => {
    // Réutilise le même conteneur mémoire
    reusableVec.set(calculatedX, calculatedY, calculatedZ);
    meshRef.current.position.copy(reusableVec);
  });
}
```

---

## 5. Règle N°4 : Nettoyage Systématique de la VRAM (`dispose`)

Lorsqu'un composant 3D est démonté (ex. changement de calque de mission), Three.js ne libère pas automatiquement les buffers de texture et de géométrie de la carte graphique.

```tsx
useEffect(() => {
  return () => {
    // Libération explicite des ressources GPU au démontage
    geometryRef.current?.dispose();
    materialRef.current?.dispose();
    textureRef.current?.dispose();
  };
}, []);
```

