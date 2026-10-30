# Fiche Tech 10 : Fiches d'Identité Bottom-Sheet, Échelles Relatives & Immersion UX 🪐📜

## 1. Ergonomie Mobile : Pourquoi une Modale Centrée est Inappropriée
Sur une application web de cartographie 3D sur smartphone, afficher une fenêtre modale centrée classique présente deux défauts majeurs :
1. **Elle obstrue totalement l'astre en cours d'observation**, rompant le contact visuel direct avec le rendu WebGL.
2. **Elle oblige l'utilisateur à étirer le pouce** tout en haut de l'écran pour atteindre la croix de fermeture ("X").

La solution ergonomique retenue est un **tiroir tactile rétractable bas d'écran (*bottom-sheet*) à double état**, manipulable à une seule main au creux du pouce (*thumb-zone*) :

```
┌──────────────────────────────────────────┐
│                                          │
│             🪐 Planète 3D                │
│       (Libre et visible à 85%)           │
│                                          │
├──────────────────────────────────────────┤
│ 🔵 MARS  [Tellurique]  0.53× 🌍  1.52 UA │ <- Mode "Peek" compact (par défaut)
├──────────────────────────────────────────┤
│ ✨ Anecdote didactique                   │
│ 📊 Grille télémétrique relative (g, UA)  │ <- Mode "Déplié" (à la demande)
└──────────────────────────────────────────┘
```

---

## 2. Pédagogie Immédiate : Les Comparaisons "vs Terre"

Pour le grand public et les élèves, les chiffres astronomiques bruts (ex: rayon de 69 911 km ou distance de 778,6 M km) manquent d'ancrage intuitif.  
L'architecture de données intègre un objet comparatif `earthComparison` dans chaque corps céleste :
- **Rayon relatif :** `11.0× la Terre` (Jupiter), `0.38×` (Mercure).
- **Distance en Unités Astronomiques (UA) :** 1 UA = distance Terre-Soleil (149.6M km). Ex: Mars = `1.52 UA`, Neptune = `30.0 UA`.
- **Gravité de surface normalisée :** En fraction de `g` (9.81 m/s²). Ex: Terre = `1.0 g`, Mars = `0.38 g` (38%), Jupiter = `2.53 g`.
- **Révolution formulée en langage clair :** *"88 jours"* pour Mercure, *"11,86 ans"* pour Jupiter.

Dans le carousel horizontal, un séparateur didactique matérialise visuellement la **Ceinture d'astéroïdes** entre Mars (dernière planète tellurique) et Jupiter (première géante gazeuse).

---

## 3. Immersion Graphique & Dynamic Theme Tinting

Pour renforcer l'immersion sans surcharger le GPU :
1. **Teinte dynamique de l'UI (*Accent Tinting*) :**  
   L'enveloppe de la fiche applique dynamiquement la couleur spectrale signature de l'astre ciblé (ocre pour Mars `#C1440E`, doré pour Saturne `#F4D06F`, etc.) sur les bordures et les halos de projection (`box-shadow: 0 16px 36px -12px ${accentColor}25`).
2. **Mode Plein Écran Natif (Fullscreen API) :**  
   Bascule de l'en-tête vers le mode immersif complet sans barre d'adresse ni onglet.
3. **Indicateur de geste au premier lancement (`GestureHint`) :**  
   Un toast discret d'onboarding s'affiche au démarrage pour guider le premier geste (*Glissez pour pivoter • Pincez pour zoomer • Touchez un astre*), s'estompant automatiquement après la première interaction tactile et mémorisé en `sessionStorage`.

---

## 4. Structure Technique du Composant `PlanetQuickBar`

Le composant gère l'état déplié via un état pur React 19 sans effet en cascade :

```tsx
// src/components/ui/PlanetQuickBar.tsx
const [expandedPlanetId, setExpandedPlanetId] = useState<string | null>(null);

// L'état déplié est purement dérivé de l'astre actuellement sélectionné
const isExpanded = activeBody !== null && expandedPlanetId === activeBody.id;

const toggleExpanded = () => {
  setExpandedPlanetId(isExpanded ? null : (activeBody?.id ?? null));
};
```

---

## 5. Pièges Évités (Gotchas & Bonnes Pratiques)
1. **Encombrement de la 3D :** Laisser le mode "Peek" actif par défaut permet d'admirer la planète en mouvement sans qu'elle soit cachée derrière un pavé de texte.
2. **Anti-pattern `setState` synchrone dans un `useEffect` :** Ne jamais appeler `setIsExpanded(false)` dans un effet observant `selectedPlanetId`. L'état dérivé `expandedPlanetId === selectedPlanetId` garantit un repli instantané lors du changement d'astre sans déclencher de second render en cascade.
3. **Safe Areas Mobile :** Intégration de `env(safe-area-inset-bottom)` dans la classe `.safe-area-container` pour éviter que le carousel ne chevauche la barre gestuelle d'accueil d'iOS/Android.
