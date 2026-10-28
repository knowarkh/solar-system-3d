# Fiche Tech 07 : Gestion des Gestes Mobiles, Touch-Action & Pointer-Events 📱👆

## 1. Le Piège Classique des Applications Web 3D sur Smartphone
Lorsqu'un utilisateur fait glisser son doigt sur un écran de smartphone affichant un Canvas 3D :
- Par défaut, le navigateur mobile (Safari iOS, Chrome Android) interprète ce geste comme une intention de **faire défiler la page web** verticalement ou de déclencher un rafraîchissement par le haut (*pull-to-refresh*).
- De même, un pincement à deux doigts (*pinch*) tente d'effectuer un zoom natif sur la page HTML au lieu d'ajuster le champ de vision (FOV / distance) de la caméra Three.js.
- Enfin, les conteneurs d'interface 2D superposés (en-têtes, boutons, jauges) créent des rectangles transparents invisibles qui bloquent tous les clics destinés aux planètes 3D sous-jacentes.

```
┌────────────────────────────────────────────────────────┐
│ UI Overlay HTML : pointer-events: none (transparent)   │
│   ┌────────────────┐            ┌────────────────────┐ │
│   │ [Bouton Échelle]│ (auto)     │ [Sélecteur Vitesse]│ │
│   └────────────────┘            └────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ Canvas 3D WebGL : touch-action: none                   │
│ Intercepte 100% des rotations et zooms sans scroll     │
│                                                        │
│                          🪐 Terre                      │
└────────────────────────────────────────────────────────┘
```

---

## 2. Règle N°1 : `touch-action: none` sur le Canvas 3D

La propriété CSS `touch-action: none` informe directement le moteur de rendu du navigateur qu'aucun geste tactile ne doit être traité par le défilement natif :

```css
/* src/index.css */
.webgl-canvas-container {
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
  overflow: hidden;
}
```

Grâce à cette règle, `CameraControls` reçoit les événements `pointerdown`, `pointermove` et `pointerup` avec une réactivité instantanée, sans aucune latence ni saccade de défilement.

---

## 3. Règle N°2 : La Technique du Masque `pointer-events: none / auto`

Pour que l'UI 2D (boutons, tiroir bottom-sheet, indicateurs) s'affiche au-dessus de la scène 3D sans empêcher l'interaction avec les planètes situées derrière les zones vides :

```tsx
// src/components/ui/OverlayLayout.tsx
export function OverlayLayout({ children }: { children: React.ReactNode }) {
  return (
    // Le conteneur plein écran laisse passer TOUS les clics vers le Canvas 3D
    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between">
      {/* En-tête : les boutons redeviennent cliquables */}
      <header className="pointer-events-auto p-4 flex justify-between items-center">
        <ScaleToggle />
        <TimeControls />
      </header>

      {/* Zone centrale : 100% transparente aux clics (pour toucher les planètes) */}
      <main className="flex-1" />

      {/* Pied de page : carousel et tiroir redevenus interactifs */}
      <footer className="pointer-events-auto p-4 flex flex-col gap-2">
        <PlanetCarousel />
        <PlanetBottomSheet />
      </footer>
    </div>
  );
}
```

---

## 4. Prise en Compte des Safe Areas (Notch & Barres Mobiles)
Pour éviter que les boutons soient masqués par l'encoche de la caméra (iPhone Dynamic Island) ou la barre de navigation gesture d'Android :

```css
.safe-area-container {
  padding-top: max(1rem, env(safe-area-inset-top));
  padding-bottom: max(1rem, env(safe-area-inset-bottom));
  padding-left: max(1rem, env(safe-area-inset-left));
  padding-right: max(1rem, env(safe-area-inset-right));
}
```

---

## 5. Pièges Fréquents (Gotchas)
1. **L'effet rebond iOS (*rubber-banding*) :** Ajouter `overscroll-behavior: none` sur la balise `body` et `html` pour empêcher la fenêtre de rebondir en fin de course.
2. **Double-tap zoom automatique :** Safari iOS déclenche un zoom intempestif si l'utilisateur tapote rapidement sur une planète. `touch-action: none` neutralise ce comportement natif non désiré.

