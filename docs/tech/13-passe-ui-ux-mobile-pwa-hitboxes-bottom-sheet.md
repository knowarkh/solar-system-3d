# Fiche Tech 13 : Passe UI/UX Mobile, Bottom-Sheet 3 Crans, Hitboxes & PWA Offline 📱🚀

Cette fiche documente les choix d'ingénierie et les compromis (*trade-offs*) mis en œuvre lors de la passe d'ergonomie mobile-first avant le Sprint 4.

---

## 1. Viewport dynamique (`100dvh`) & En-tête contextuel
- **Problème mobile :** `100vh` (`h-screen`) sur Safari iOS et Chrome Android inclut la barre d'adresse rétractable, ce qui coupe le bas de l'interface ou provoque des sauts visuels au défilement.
- **Solution :** Passage à `w-dvw h-dvh` dans [App.tsx](../../src/App.tsx) avec fallback CSS `height: 100%; height: 100dvh;` dans [index.css](../../src/index.css), couplé à `touch-pan-x` sur les carousels horizontaux.
- **Header transparent aux gestes 3D :** Le `<header>` dans [Header.tsx](../../src/components/ui/Header.tsx) applique `pointer-events-none` (seuls les groupes interactifs portent `pointer-events-auto`) et affiche un bouton contextuel **« Vue système »** en haut à gauche dès qu'un astre ou une mission est focalisé.

---

## 2. Hitboxes élargies & Labels dynamiques (WebGL pur)
- **Piège Three.js évité :** Un `<mesh visible={false}>` est **ignoré par le Raycaster** de Three.js et ne reçoit aucun clic/tap.
- **Solution retenue :** Sphères de collision low-poly (`10×10` ou `12×12` segments) avec `<meshBasicMaterial transparent opacity={0} depthWrite={false} />` dans [Planet.tsx](../../src/components/canvas/Planet.tsx), [Moon.tsx](../../src/components/canvas/Moon.tsx) et [MissionProbe.tsx](../../src/components/canvas/MissionProbe.tsx).
- **Trade-off Labels (`<Billboard><Text>` vs `<Html>`) :**
  - `<Html>` (DOM superposé) recalcule des matrices CSS `matrix3d` à chaque frame et dégrade le framerate mobile dès 10+ étiquettes.
  - Conserver `<Billboard><Text>` (rendu WebGL SDF pur, zéro nœud DOM) en le rendant cliquable préserve les 60 FPS.
- **Labels dynamiques :** Les sondes locales ancrées sur une planète (`JWST`, `Perseverance`, `Artemis III`) masquent leur label en vue globale et ne le révèlent que lors du focus sur leur planète hôte ou la mission elle-même.

---

## 3. Bottom-Sheet tactile à 3 crans & Décalage caméra (`setFocalOffset`)
- **Composant unifié :** [BottomSheet.tsx](../../src/components/ui/BottomSheet.tsx) gère le glissement vertical par Pointer Events (`setPointerCapture`) sur une poignée tactile `touch-none` avec 3 crans synchronisés dans [solarStore.ts](../../src/store/solarStore.ts) (`pill` / `half` à `40dvh` / `full` à `82dvh`).
- **Décalage caméra sans décentrer le pivot :**
  - Déplacer `target.y` ferait tourner la planète autour d'un point décalé (effet de balancier au toucher).
  - [FocusController.tsx](../../src/components/canvas/FocusController.tsx) utilise `CameraControls.setFocalOffset(0, offsetY, 0, true)` dans un `useEffect` dédié (sans réinitialiser le zoom ni l'angle utilisateur). En `camera-controls`, un `focalOffset.y > 0` abaisse la caméra le long de son axe vertical local, ce qui remonte l'astre au centre de la moitié supérieure visible.

---

## 4. PWA Offline & Cache `CacheFirst` (`vite-plugin-pwa`)
- Configuré dans [vite.config.ts](../../vite.config.ts) avec `registerType: 'autoUpdate'` et `manifest: false` (conservation de `public/manifest.webmanifest` comme source unique de vérité).
- **App Shell précaché** (`dist/sw.js`) pour des ouvertures instantanées et un usage hors ligne.
- **Stratégie `CacheFirst`** (`solar-textures-3d-cache`, 30 jours, `statuses: [0, 200]`) prête pour les futures textures WebP/KTX2 et modèles GLB du Sprint 4 (Supabase Storage).
