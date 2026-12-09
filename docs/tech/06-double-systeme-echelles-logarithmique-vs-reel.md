# Fiche Tech 06 : Double Système d'Échelles (Logarithmique vs Proportions Réelles) 📏🌌

## 1. Le Paradoxe Physique de la Cartographie Spatiale
Modéliser le système solaire sur un écran de smartphone de 6 pouces se heurte à des ordres de grandeur vertigineux :
- Le diamètre du Soleil (~1 392 700 km) est environ **285 fois plus grand** que celui de Mercure (~4 879 km).
- La distance Neptune-Soleil (~4,5 milliards de km) est **30 fois plus grande** que la distance Terre-Soleil (~150 millions de km).

Si l'on affichait le système solaire en proportions strictement réelles sur mobile :
- Si la scène entière est visible, **la Terre et Mercure mesurent moins d'un dixième de pixel** : elles sont invisibles et impossibles à cibler au toucher.
- Si la Terre a une taille de 2 cm à l'écran, le Soleil ferait plus de 2 mètres de diamètre et Neptune se situerait à **7 kilomètres** de votre téléphone !

---

## 2. La Solution : Deux Vues Complémentaires

```
┌────────────────────────────────────────────────────────────────────────┐
│                   COMMUTATEUR D'ÉCHELLES EN EN-TÊTE                    │
├───────────────────────────────────┬────────────────────────────────────┤
│ 1. VUE ERGONOMIQUE (LOGARITHMIQUE)│ 2. VUE PROPORTIONS RÉELLES         │
│ - Recommandée par défaut mobile   │ - Démonstration scientifique       │
│ - Planètes visibles et tactiles   │ - Illustre l'immensité du vide     │
│ - Distances et rayons normalisés  │ - Les planètes deviennent des points│
└───────────────────────────────────┴────────────────────────────────────┘
```

---

## 3. Formules Mathématiques de Normalisation Logarithmique

Pour la **Vue Ergonomique**, nous appliquons une fonction logarithmique à base 10 modulée par des coefficients d'ajustement perceptuel :

### Pour le Rayon des Astres ($R_{\text{visuel}}$) :
$$R_{\text{visuel}} = C_{\text{base}} + k_r \times \log_{10}\left(\frac{R_{\text{km}}}{R_{\text{terre}}}\right)$$

### Pour les Distances Orbitales ($D_{\text{visuel}}$) :
$$D_{\text{visuel}} = D_0 + k_d \times \log_2\left(1 + \frac{D_{\text{km}}}{D_{\text{mercure}}}\right)$$

```typescript
// src/utils/scale.ts
export function calculateLogRadius(radiusKm: number, isSun = false): number {
  if (isSun) return 18; // Taille plafonnée pour éviter d'écraser la scène
  // Normalisation logarithmique centrée sur la Terre (Rayon Terre ~ 6371 km -> visuel = 3.2)
  const earthRadius = 6371;
  const ratio = radiusKm / earthRadius;
  return Math.max(1.2, Math.log10(ratio + 1) * 4.5 + 2.0);
}

export function calculateLogDistance(distanceMillionKm: number): number {
  // Compression douce des distances pour préserver l'ordonnancement sans vide infini
  return Math.log10(distanceMillionKm + 10) * 40 - 15;
}
```

---

## 4. Tableau Comparatif des Rayons

| Corps Céleste | Rayon Réel (km) | Rayon Visuel Réel (Relatif) | Rayon Visuel Logarithmique (Mobile) |
| :--- | :--- | :--- | :--- |
| **Soleil** | 696 340 km | 109.0 R⊕ | 18.0 units |
| **Mercure** | 2 439 km | 0.38 R⊕ | 1.4 units (Clairement cliquable) |
| **Vénus** | 6 052 km | 0.95 R⊕ | 2.8 units |
| **Terre** | 6 371 km | 1.00 R⊕ (Base) | 3.2 units |
| **Mars** | 3 389 km | 0.53 R⊕ | 2.1 units |
| **Jupiter** | 69 911 km | 11.20 R⊕ | 8.5 units |
| **Saturne** | 58 232 km | 9.45 R⊕ | 7.4 units |
| **Uranus** | 25 362 km | 4.00 R⊕ | 5.2 units |
| **Neptune** | 24 622 km | 3.88 R⊕ | 5.0 units |

---

## 5. Transition Animée entre les Deux Modes
Grâce à Zustand et la boucle `useFrame`, l'alternance entre les modes logarithmique et réel ne recharge pas la scène :
- Les positions orbitales glissent doucement (*lerp*) de leur valeur logarithmique vers leur position réelle le long d'un vecteur radial.
- La caméra effectue un zoom arrière proportionnel pour conserver un cadrage cohérent.

---

## 6. Inclinaisons Orbitales par Rapport au Plan de l'Écliptique
Le commutateur d'échelle pilote également la géométrie 3D des plans orbitaux :
- **Mode Ergonomique (`logarithmic`) :** Toutes les orbites sont projetées dans le plan horizontal (`y = 0`) pour maximiser la lisibilité schématique et le confort tactile sur smartphone.
- **Mode Proportions Réelles (`real`) :** Chaque planète et son tracé `OrbitLine` appliquent son **inclinaison orbitale réelle $i$** (NASA, Terre = 0° par définition de l'écliptique, Mercure = 7,00°, Vénus = 3,39°, Saturne = 2,49°, Mars = 1,85°, Neptune = 1,77°, Jupiter = 1,30°, Uranus = 0,77°) ainsi que sa **longitude du nœud ascendant $\Omega$**.

La fonction pure `setOrbitalPosition()` dans `src/utils/scale.ts` utilise l'argument de latitude $u = \theta - \Omega$ afin que la bascule entre *Ergonomique* et *Réelle* conserve exactement la même longitude écliptique sans saut azimutal, avec zéro allocation mémoire dans `useFrame` et zéro draw call supplémentaire.

