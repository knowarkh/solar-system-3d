# Fiche Tech 13 : Passe UI/UX Mobile & Desktop, Bottom-Sheet / Side Inspector, Hitboxes & PWA Offline 📱🖥️🚀

Cette fiche documente les choix d'ingénierie et les compromis (*trade-offs*) mis en œuvre lors de la passe d'ergonomie mobile-first et d'épuration desktop avant le Sprint 4.

---

## 1. Viewport dynamique (`100dvh`) & Header « glass pill »
- **Problème mobile :** `100vh` (`h-screen`) sur Safari iOS et Chrome Android inclut la barre d'adresse rétractable, ce qui coupe le bas de l'interface ou provoque des sauts visuels au défilement.
- **Solution :** Passage à `w-dvw h-dvh` dans [App.tsx](../../src/App.tsx) avec fallback CSS `height: 100%; height: 100dvh;` dans [index.css](../../src/index.css), couplé à `touch-pan-x` sur les carousels horizontaux.
- **Header regroupé et transparent aux gestes 3D :** [Header.tsx](../../src/components/ui/Header.tsx) applique `pointer-events-none` sur son conteneur, affiche un bouton contextuel **« Vue système »** en haut à gauche lors d'un focus, et regroupe les commandes dans une pilule vitrée unique ordonnée logiquement : **Calques 3D (`Orbites` · `Missions`) | Physique (`Échelle`) | Affichage & Aide (`Immersion` · `?` · `Plein écran`)**.

---

## 2. Hitboxes élargies & Labels dynamiques (WebGL pur)
- **Piège Three.js évité :** Un `<mesh visible={false}>` est **ignoré par le Raycaster** de Three.js et ne reçoit aucun clic/tap.
- **Solution retenue :** Sphères de collision low-poly (`10×10` ou `12×12` segments) avec `<meshBasicMaterial transparent opacity={0} depthWrite={false} />` dans [Planet.tsx](../../src/components/canvas/Planet.tsx), [Moon.tsx](../../src/components/canvas/Moon.tsx) et [MissionProbe.tsx](../../src/components/canvas/MissionProbe.tsx).
- **Trade-off Labels (`<Billboard><Text>` vs `<Html>`) :**
  - `<Html>` (DOM superposé) recalcule des matrices CSS `matrix3d` à chaque frame et dégrade le framerate mobile dès 10+ étiquettes.
  - Conserver `<Billboard><Text>` (rendu WebGL SDF pur, zéro nœud DOM) en le rendant cliquable préserve les 60 FPS.
- **Labels dynamiques :** Les sondes locales ancrées sur une planète (`JWST`, `Perseverance`, `Artemis III`) masquent leur label en vue globale et ne le révèlent que lors du focus sur leur planète hôte ou la mission elle-même.

---

## 3. Bottom-Sheet 3 crans (mobile) & Side Inspector droit (desktop) + `setFocalOffset` adaptatif
- **Composant unifié adaptatif :** [BottomSheet.tsx](../../src/components/ui/BottomSheet.tsx) adapte automatiquement son format :
  - **Mobile / Tablette (`< lg`) :** tiroir tactile 3 crans (`pill` / `half` à `40dvh` / `full` à `82dvh`) manipulable par Pointer Events (`setPointerCapture`) sur une poignée `touch-none`.
  - **Desktop (`lg:`) :** panneau latéral flottant à droite (`w-[360px]`, hauteur auto plafonnée à `max-h-[calc(100dvh-12rem)]` pour éviter tout chevauchement avec le dock inférieur, grille télémétrique 2 colonnes et satellites en `lg:flex-wrap`).
- **Décalage caméra sans décentrer le pivot :** [FocusController.tsx](../../src/components/canvas/FocusController.tsx) utilise `CameraControls.setFocalOffset(x, y, 0, true)` dans un `useEffect` dédié (sans réinitialiser le zoom ni l'angle manuel) :
  - Sur **desktop**, décalage horizontal `+x` pour centrer l'astre dans les 70 % gauches libres.
  - Sur **mobile**, décalage vertical `+y` pour remonter l'astre au-dessus du tiroir à mi-hauteur.
  - En **Mode Immersion (`H`)**, recentrage immédiat à `(0, 0, 0)`.

---

## 4. Dock unifié (`Planètes | Missions`), `TimeControls` compact & Mode Immersion
- **Dock 1 ligne sur desktop :** [TimeControls.tsx](../../src/components/ui/TimeControls.tsx) adopte un popover compact (`Pause` + `1x ▾`), libérant la largeur du bas d'écran pour le carousel.
- **Commutateur `Planètes | Missions` (`dockTab`) :** Quand le calque 3D des missions est actif, le dock permet de basculer la barre inférieure entre le carousel de planètes et les filtres/sondes **sans masquer les missions 3D**.
- **Indicateurs de défilement :** [PlanetQuickBar.tsx](../../src/components/ui/PlanetQuickBar.tsx) observe le débordement horizontal via `ResizeObserver` + `onScroll` pour afficher des dégradés latéraux et des flèches cliquables `‹` / `›`.
- **Mode Immersion (`H`) :** Masque en fondu tout le HUD (`opacity-0` + attribut `inert` pour libérer 100 % des interactions 3D), avec une pilule discrète en bas à droite ou `H`/`Échap` pour réafficher l'interface.

---

## 5. PWA Offline & Cache `CacheFirst` (`vite-plugin-pwa`)
- Configuré dans [vite.config.ts](../../vite.config.ts) avec `registerType: 'autoUpdate'` et `manifest: false` (conservation de `public/manifest.webmanifest` comme source unique de vérité).
- **App Shell précaché** (`dist/sw.js`) pour des ouvertures instantanées et un usage hors ligne.
- **Stratégie `CacheFirst`** (`solar-textures-3d-cache`, 30 jours, `statuses: [0, 200]`) prête pour les futures textures WebP/KTX2 et modèles GLB du Sprint 4 (Supabase Storage).
