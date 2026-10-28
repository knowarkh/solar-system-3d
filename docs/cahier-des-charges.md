# Spécifications Projet v1.0 — Cahier des Charges : Système Solaire 3D 🪐

Application web 3D interactive, mobile-first, cartographie planétaire et suivi vectoriel des missions spatiales.

| Paramètre | Spécification |
| :--- | :--- |
| **Environnement IDE** | Antigravity & Gemini CLI |
| **Hébergement Frontend** | Vercel (Edge CDN mondial) |
| **Backend & Assets** | Supabase (Storage S3 & PostgreSQL DB) |
| **Audience Cible** | Grand public, mobile-first |
| **Cible Performance** | Framerate stable ≥ 50-60 FPS sur GPU smartphone |

---

## 1. Contexte & Vision du Projet

Le projet vise à développer un **atlas spatial tridimensionnel interactif, fluide et pédagogique**. Conçu prioritairement pour une utilisation tactile sur smartphone tout en offrant un rendu plein écran sur navigateur de bureau, le produit permet :
- D'explorer le système solaire dans sa globalité avec une vue systémique animée.
- D'analyser en détail chaque corps céleste (les 8 planètes, le Soleil et les lunes majeures).
- De visualiser l'épopée de l'exploration spatiale à travers le suivi vectoriel des sondes interplanétaires, télescopes et rovers.

---

## 2. Architecture Technique & Choix des Technologies

Pour garantir un framerate stable à 60 FPS sur les processeurs graphiques mobiles sans surchauffe ni saturation de mémoire vive, la pile repose sur l'écosystème React et Three.js, orchestré par Vite pour un build optimisé et ultra-léger.

| Composant | Technologie retenue | Justification & Rôle architectural |
| :--- | :--- | :--- |
| **Socle Applicatif** | **Vite + React (TypeScript)** | Compilation instantanée, typage strict des données orbitales et interfaces réactives sans surcharge de framework backend. |
| **Moteur 3D** | **Three.js + React Three Fiber (R3F) + Drei** | Rendu WebGL déclaratif via React Three Fiber et composants utilitaires Drei, permettant un cycle de vie réactif synchronisé avec le DOM. |
| **Gestion d'État** | **Zustand** | Store ultra-léger sans boilerplate, idéal pour synchroniser l'UI 2D (tiroirs, sélecteurs) et la boucle de rendu 3D sans déclencher de re-renders complets du Canvas. |
| **Contrôles Caméra** | **Drei CameraControls** | Interpolations cinématiques fluides pour les transitions entre astres sans rupture de repère spatial. |
| **Plateforme Web** | **Vercel** | Déploiement continu via Git, distribution mondiale d'actifs statiques sur CDN Edge avec temps de réponse minimal. |
| **Stockage & Données** | **Supabase** | Bucket S3 public (`solar-assets`) pour héberger les textures WebP et les modèles GLB légers, base PostgreSQL pour les données de missions spatiales. |

---

## 3. Spécifications Fonctionnelles Détaillées

L'application articule son ergonomie autour de deux modes d'exploration complémentaires : **une vue globale systémique** et **une vue d'inspection rapprochée par astre**.

### 3.1. Navigation Globale & Vue Systémique
- La scène initiale affiche l'ensemble du système solaire avec le Soleil au centre, les trajectoires orbitales filaires elliptiques et les planètes en révolution synchrone.
- L'utilisateur peut effectuer des rotations spatiales à 360°, modifier l'inclinaison du plan de l'écliptique et pincer (pinch-to-zoom) pour agrandir la scène.
- Un sélecteur de vitesse temporelle permet d'accélérer la révolution orbitale, de la ralentir ou de figer le temps pour analyser les positions relatives à un instant donné.

### 3.2. Mode Carousel & Transitions Cinématiques
- En mode inspection, un carousel tactile horizontal permet de basculer instantanément d'une planète à sa voisine.
- La transition est animée de façon cinématographique : la caméra effectue un travelling fluide en se dégageant de l'orbite actuelle pour venir se verrouiller sur la cible suivante, sans saut brusque ni rupture visuelle (via le composant `FocusController` et `CameraControls.setLookAt()`).

### 3.3. Fiches d'Identité & Satellites Naturels
- Lors de la mise au point sur un corps céleste, ses lunes principales apparaissent à l'échelle (ex. Titan pour Saturne, Ganymède et Europe pour Jupiter, la Lune pour la Terre).
- Une fiche synthétique se déploie sous forme de tiroir rétractable (*bottom-sheet*) sur mobile sans masquer la planète.
- Données présentées :
  - Nom & classification.
  - Diamètre moyen et masse relative.
  - Période orbitale et période de rotation sur elle-même.
  - Composition atmosphérique et température moyenne.
  - Fait marquant pédagogique ou anecdote historique.

### 3.4. Module de Suivi des Missions Spatiales (Fonctionnalité Majeure)
Le visualisateur intègre un calque 3D dédié aux engins d'exploration spatiale (sondes interplanétaires, télescopes spatiaux et astromobiles/rovers) avec un sélecteur d'état à trois facettes :

```
┌────────────────────────────────────────────────────────────────────────┐
│               CALQUE 3D DES MISSIONS SPATIALES                         │
├─────────────────────┬───────────────────────┬──────────────────────────┤
│ 1. PASSÉES          │ 2. EN COURS           │ 3. À VENIR               │
│ - Voyager 1 & 2     │ - James Webb (L2)     │ - Artemis III (Lune)     │
│ - Cassini-Huygens   │ - BepiColombo         │ - Dragonfly (Titan)      │
│ Trajectoire histo-  │ - Perseverance        │ Fenêtres de tir,         │
│ rique complète et   │ Position temps-réel   │ vecteurs d'injection et  │
│ assistance grav.    │ calculée & objectifs. │ routes de transit.       │
└─────────────────────┴───────────────────────┴──────────────────────────┘
```

---

## 4. Ergonomie Mobile & Modélisation des Échelles

La représentation du système solaire dans un viewport mobile impose des compromis physiques rigoureux afin d'éviter l'invisibilité des planètes intérieures tout en préservant la cohérence de l'expérience.

### 4.1. Double Système d'Échelles (Schématique vs Réel)
Un commutateur (*toggle*) dans l'en-tête permet d'alterner dynamiquement entre :
1. **Vue Ergonomique (Logarithmique — Recommandée mobile) :**
   - Normalisation logarithmique des rayons et des demi-grands axes orbitaux.
   - Rend les petites planètes rocheuses intérieures (Mercure, Vénus, Terre, Mars) immédiatement visibles et sélectionnables au toucher sur un écran de 6 pouces.
2. **Vue Proportions Réelles :**
   - Distances et diamètres authentiques calculés à l'échelle physique.
   - Met en valeur l'immensité vertigineuse du vide spatial et les distances réelles séparant les géantes gazeuses.

### 4.2. Intégration Supabase : Données & CDN d'Assets
L'hébergement des fichiers graphiques volumineux est délégué à Supabase afin de maintenir un dépôt Git compact (< 10 Mo) et d'accélérer le temps de build et déploiement sur Vercel :
- **Storage (Bucket Public `solar-assets`) :**
  - Textures planétaires en WebP optimisé (résolutions 1K pour smartphones d'entrée de gamme, 2K pour tablettes et desktop).
  - Modèles 3D compressés au format GLB (Draco / Meshopt) pour les sondes spatiales.
- **Database (PostgreSQL) :**
  - Table structurée `missions` (identifiant, chronologie, vecteurs orbitaux 3D, description textuelle, métadonnées).
  - Permet d'enrichir le catalogue des missions sans avoir à rebuilder ou redéployer le code applicatif.

### 4.3. Règle Mobile : Gestion des Gestes et Conflits Touch
- **Conteneur 3D :** Doit impérativement appliquer la règle CSS `touch-action: none` afin que les événements tactiles (pincements, glissements) soient interceptés par Three.js / CameraControls sans déclencher le défilement vertical ou le zoom natif de la page du navigateur.
- **Surcouche HTML 2D :** Le conteneur racine des contrôles UI (boutons, tiroirs, carousel) applique `pointer-events: none`. Chaque élément interactif enfant applique explicitement `pointer-events: auto`.

---

## 5. Optimisations WebGL & Performance Mobile

Pour garantir une autonomie préservée de la batterie et l'absence totale de saccades sur smartphone :
1. **Pixel Ratio Capé :** Configuration du canvas R3F sur `dpr={[1, 1.5]}` pour éviter le sur-échantillonnage inutile sur les dalles Retina à haute densité de pixels.
2. **Résolution Géométrique :** Sphères plafonnées à un maximum de **32 segments longitudinaux et latitudinaux**, largement suffisants pour un rendu sphérique parfait sur mobile tout en divisant les sommets traités par le vertex shader par 4.
3. **Trajectoires Vectorielles :** Tracé des orbites et des routes de transit via `CatmullRomCurve3` de Three.js combiné avec `Line2` (Fat Lines) pour conserver une épaisseur constante en pixels quelle que soit la distance de la caméra.

---

## 6. Roadmap d'Implémentation & Gemini CLI

Le développement dans Antigravity IDE est structuré en quatre jalons modulaires, directement actionnables avec les commandes de l'agent Gemini CLI :

| Jalon | Livrables Techniques | Instructions Clés Gemini CLI |
| :--- | :--- | :--- |
| **Sprint 1** | Scène 3D de base, orbites et boucle de révolution | Génération du store Zustand (`solarStore`) et de la boucle `useFrame` planétaire avec calcul des coordonnées orbitales. |
| **Sprint 2** | Contrôleur caméra cinématique et mode carousel | Composant `FocusController` avec `CameraControls.setLookAt()`, animation travelling et carrousel horizontal tactile. |
| **Sprint 3** | Missions spatiales et courbes de trajectoire | Interpolateur de coordonnées splines et sélecteur d'état passé / en cours / à venir. |
| **Sprint 4** | Intégration Supabase & Fiches tactiles | Composant modal Bottom-sheet mobile rétractable et loader de textures distantes depuis le bucket CDN. |

---

## 7. Critères d'Acceptation & Déploiement Vercel

### Validation Technique :
- [ ] Framerate stable **≥ 50 FPS** (visant 60 FPS) sur iPhone et smartphone milieu de gamme Android.
- [ ] Poids initial du bundle JavaScript Vercel **< 350 Ko (gzip)**.
- [ ] Zéro layout-shift (CLS = 0) lors des transitions cinématiques de caméra.
- [ ] Zéro fuite de mémoire GPU (disposal systématique des géométries et textures).

### Validation Métier :
- [ ] Exactitude des données physiques et orbitales des 8 planètes + Soleil + lunes majeures.
- [ ] Visualisation fidèle d'au moins **6 missions spatiales emblématiques** (Voyager 1, Voyager 2, Cassini-Huygens, JWST, Perseverance, BepiColombo / Artemis).
- [ ] Navigation tactile fluide et ergonomique à une seule main sur écran mobile.

