# Système Solaire 3D 🪐🚀

> **L'atlas spatial tridimensionnel interactif, mobile-first et pédagogique.**  
> Explorez le système solaire à 60 FPS, observez les planètes et leurs lunes à l'échelle, et visualisez l'épopée spatiale à travers le suivi vectoriel 3D des sondes, télescopes et rovers.

[![CI](https://github.com/knowarkh/solar-system-3d/actions/workflows/ci.yml/badge.svg)](https://github.com/knowarkh/solar-system-3d/actions/workflows/ci.yml)
[![React 19](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-black?style=flat-square&logo=three.js)](https://threejs.org/)
[![React Three Fiber](https://img.shields.io/badge/R3F-v9-red?style=flat-square)](https://docs.pmnd.rs/react-three-fiber)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-CSS%20v4-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Zustand](https://img.shields.io/badge/Zustand-v5-orange?style=flat-square)](https://github.com/pmndrs/zustand)
[![Supabase](https://img.shields.io/badge/Supabase-Storage%20%26%20Postgres-emerald?style=flat-square&logo=supabase)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel%20Edge-black?style=flat-square&logo=vercel)](https://vercel.com/)
[![Propriétaire](https://img.shields.io/badge/Licence-Tous%20droits%20r%C3%A9serv%C3%A9s-slate?style=flat-square)](#licence)

---

## ✨ Fonctionnalités Clés

### 🪐 Navigation Globale & Vue Systémique
- **Scène 3D Dynamique :** Soleil central lumineux, orbites filaires elliptiques et révolution planétaire synchrone respectant les périodes orbitales.
- **Contrôles Spatiaux Intuitifs :** Rotation 3D à 360°, bascule du plan de l'écliptique et zoom continu (pincement tactile sur mobile ou molette souris sur PC).
- **Vitesse Temporelle Paramétrable :** Accélérez l'écoulement du temps pour visualiser les conjonctions planétaires, ralentissez la révolution ou figez la scène en pause.

### 🎠 Mode Carousel & Transitions Cinématiques
- **Travelling Cinématique Fluide (`FocusController`) :** Verrouillage de la caméra sur n'importe quel astre via `CameraControls.setLookAt()` avec interpolation douce, sans saut brusque ni rupture visuelle.
- **Carousel Tactile Horizontal :** Sur mobile, faites défiler les planètes d'un simple balayage du pouce en bas d'écran.

### 🛰️ Module de Suivi des Missions Spatiales (Fonctionnalité Majeure)
- **Calque 3D Vectoriel des Engins d'Exploration :** Tracé précis des routes de transit par courbes splines de **Catmull-Rom** et rendu `Line2` (épaisseur en pixels constante).
- **Sélecteur d'Époque Temporelle :**
  - **Passées :** *Voyager 1 & 2*, *Cassini-Huygens* (trajectoires historiques complètes et manœuvres d'assistance gravitationnelle).
  - **En cours :** *James Webb Space Telescope* (orbite de halo au point de Lagrange L2), *BepiColombo* (vers Mercure), *Perseverance* (sur Mars).
  - **À venir :** *Artemis III* (retour sur la Lune), *Dragonfly* (drone autonome vers Titan).

### 📏 Double Système d'Échelles (Schématique vs Réel)
- **Vue Ergonomique (Logarithmique — Recommandée mobile) :** Normalisation logarithmique des rayons et distances pour rendre les planètes rocheuses intérieures (Mercure, Vénus, Terre, Mars) immédiatement visibles et sélectionnables au toucher.
- **Vue Proportions Réelles :** Rayons et distances à l'échelle astronomique authentique, démontrant visuellement l'immensité vertigineuse du vide spatial.

### 📱 Ergonomie Mobile-First, Desktop Épuré & PWA Offline
- **Viewport & Gestes Verrouillés :** Conteneur `100dvh` (`h-dvh`), règle CSS `touch-action: none` sur le Canvas WebGL (bloque le *pull-to-refresh* et le scroll natif) et `pointer-events: none` sur l'overlay UI.
- **Fiches Adaptatives & Décalage Caméra (`setFocalOffset`) :** Tiroir tactile rétractable à **3 crans** (pilule / 40 % / 82 %) sur mobile, et **Side Inspector flottant à droite** sur desktop (`lg:`), avec décalage caméra automatique (vertical sur mobile, horizontal sur desktop) sans jamais décentrer le pivot d'orbite.
- **Précision du Tap & Labels Dynamiques :** Hitboxes sphériques élargies (raycastables) + étiquettes WebGL `<Billboard><Text>` cliquables ; les satellites naturels (11 lunes majeures) et les sondes locales (`JWST`, `Perseverance`, `Artemis III`) ne se révèlent qu'au focus.
- **Dock Unifié & Mode Immersion (`H`) :** Commutateur `Planètes | Missions` dans le dock inférieur (gardant planètes et missions visibles simultanément en 3D), contrôle de vitesse compact, indicateurs de défilement latéraux et **Mode Immersion** (`H`) pour masquer totalement l'interface.
- **PWA Standalone, Mises à jour & Hors Ligne (`vite-plugin-pwa`) :** Manifeste installable, App Shell précaché, gestionnaire de mise à jour non intrusif (`PwaUpdateManager` en mode `prompt` avec snooze 24 h, notice de version et indicateur hors-ligne) et stratégie `CacheFirst` prête pour les textures WebP/KTX2 et modèles GLB.
- **Pédagogie & Repères Relatifs :** Comparaisons « vs Terre », distances en **UA** et **temps-lumière**, et **glossaire astronomique** intégré.

### ☁️ Architecture Cloud & CDN d'Assets (Supabase)
- **Bucket Public `solar-assets` :** Distribution des textures planétaires optimisées en WebP (1K/2K) et des modèles 3D légers compressés en GLB (Draco/Meshopt).
- **Table PostgreSQL `missions` :** Ajout de nouvelles missions et mise à jour des coordonnées télémétriques sans avoir à rebuilder l'application.

---

## 🚀 Stack Technique Officielle

| Composant | Technologie | Rôle architectural |
|---|---|---|
| **Socle Applicatif** | **Vite + React 19 (TS)** | Compilation instantanée, typage strict des données orbitales et UI réactive |
| **Moteur 3D WebGL** | **Three.js + R3F + Drei** | Rendu déclaratif synchronisé avec le DOM, utilitaires graphiques haut niveau |
| **Gestion d'État** | **Zustand** | Store ultra-léger sans boilerplate pour synchroniser l'UI 2D et la scène 3D |
| **Contrôles Caméra** | **Drei CameraControls** | Interpolations cinématiques fluides pour les transitions entre astres |
| **Design System & UI** | **Tailwind CSS v4 + Lucide** | Composants tactiles mobile-first, Side Inspector desktop, icônes vectorielles légères |
| **PWA & Cache Offline** | **vite-plugin-pwa (Workbox)** | Mode standalone mobile, App Shell précaché et stratégie `CacheFirst` pour assets 3D |
| **Stockage & Données** | **Supabase (Storage & DB)** *(Sprint 4)* | Bucket S3 public pour textures WebP/KTX2/GLB et PostgreSQL pour les missions |
| **Plateforme Web** | **Vercel (Edge CDN)** | Déploiement continu Git, distribution CDN mondiale, bundle < 350 Ko (gzip) |

---

## 🛠️ Démarrage Local

### 1. Prérequis
- [Node.js](https://nodejs.org/) v20+ ou v24+
- `npm` ou `pnpm`

### 2. Installation
```bash
git clone https://github.com/knowarkh/solar-system-3d.git
cd solar-system-3d
npm install
```

### 3. Variables d'Environnement (Optionnel)
Créez un fichier `.env.local` à la racine (voir `.env.example`) pour activer le formulaire privé Web3Forms et/ou connecter votre instance Supabase :
```env
VITE_WEB3FORMS_ACCESS_KEY=votre-cle-publique-web3forms
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre-cle-anon-publique
```
*(Si non configuré, l'application utilise automatiquement le jeu de données orbitales et de textures embarqué en fallback).*

### 4. Lancement du Serveur de Développement
```bash
npm run dev
```
Ouvrez [http://localhost:5173](http://localhost:5173) dans votre navigateur.

> [!TIP]
> **Cas particulier : Chromebook / Googlebook (Crostini) & Tests sur smartphone en Wi-Fi**  
> Si vous développez sur un **Chromebook / Googlebook** (environnement Linux conteneurisé Crostini) ou si vous souhaitez prévisualiser le rendu 3D directement sur un **smartphone** connecté au même réseau Wi-Fi, le serveur Vite doit être exposé sur toutes les interfaces réseau (`0.0.0.0`) :
> ```bash
> npm run dev:host
> # ou directement :
> npm run dev -- --host
> ```
> Vite fournira alors l'adresse locale (`localhost`) et l'adresse IP réseau (ex. `http://10.x.x.x:5173/` ou `http://192.168.x.x:5173/`) permettant au navigateur ChromeOS ou à votre smartphone d'accéder immédiatement à l'atlas 3D.

---

## 📋 Scripts Disponibles

- `npm run dev` : Lance le serveur de développement local (`localhost`).
- `npm run dev:host` : Lance le serveur avec exposition réseau (`--host`), recommandé sur Chromebook/Crostini et pour tester sur smartphone via le Wi-Fi.
- `npm run build` : Vérifie le typage TypeScript et compile le bundle optimisé pour Vercel.
- `npm run lint` : Contrôle la conformité du code avec ESLint.
- `npm run preview` : Prévisualise le build de production localement.

---

## 📚 Base de Connaissances & Hub « Culture Tech »

Le projet intègre un espace documentaire technique exhaustif dans le dossier [`docs/`](./docs/README.md). Chaque fiche détaille l'anatomie technique, les compromis de conception (*trade-offs*) et les pièges évités.

| N° | Fiche Technique | Thématique | Statut |
| :---: | :--- | :--- | :---: |
| **01** | [Socle Applicatif Vite, React 19 & TypeScript Strict](./docs/tech/01-vite-react-typescript-socle-ultra-leger.md) | Frontend & Socle | ✅ Terminé |
| **02** | [Three.js, React Three Fiber (R3F) & Utilitaires Drei](./docs/tech/02-threejs-react-three-fiber-r3f-drei.md) | Moteur 3D Déclaratif | ✅ Terminé |
| **03** | [Optimisations WebGL & Framerate 60 FPS Mobile](./docs/tech/03-rendu-webgl-optimisations-mobile-60fps.md) | Performance GPU & Mobile | ✅ Terminé |
| **04** | [State Management avec Zustand & Synchronisation 2D/3D](./docs/tech/04-state-management-zustand-sync-ui-3d.md) | Gestion d'État Réactive | ✅ Terminé |
| **05** | [Caméra Cinématique, CameraControls & Mode Carousel](./docs/tech/05-camera-cinematique-camera-controls-transitions.md) | Caméra & Transitions 3D | ✅ Terminé |
| **06** | [Double Système d'Échelles (Logarithmique vs Proportions Réelles)](./docs/tech/06-double-systeme-echelles-logarithmique-vs-reel.md) | Cartographie & Échelles | ✅ Terminé |
| **07** | [Gestion des Gestes Mobiles, Touch-Action & Pointer-Events](./docs/tech/07-gestion-gestes-tactiles-touch-action-pointer-events.md) | Ergonomie Tactile Mobile | ✅ Terminé |
| **08** | [Trajectoires Vectorielles, Splines Catmull-Rom & Line2](./docs/tech/08-trajectoires-vectorielles-splines-catmullrom-line2.md) | Rendu Vectoriel & Orbites | ✅ Terminé |
| **09** | [Module de Suivi des Missions Spatiales (Passé, Présent, Futur)](./docs/tech/09-module-missions-spatiales-historiques-presentes-futures.md) | Exploration Spatiale & 3D | ✅ Terminé |
| **10** | [Fiches d'Identité Bottom-Sheet & Satellites Naturels](./docs/tech/10-fiches-identite-bottom-sheet-et-satellites.md) | UI Mobile-First & Lunes | ✅ Terminé |
| **11** | [Supabase Storage (CDN Assets) & Table PostgreSQL Missions](./docs/tech/11-supabase-storage-cdn-et-postgresql-missions.md) | Backend & CDN d'Assets | ⏳ Sprint 4 |
| **12** | [Déploiement Vercel Edge, Budget de Performance & Chunks Rollup](./docs/tech/12-deploiement-vercel-edge-et-budget-performance.md) | Déploiement & Web Vitals | ✅ Terminé |
| **13** | [Passe UI/UX Mobile & Desktop, Bottom-Sheet / Side Inspector, Hitboxes & PWA](./docs/tech/13-passe-ui-ux-mobile-pwa-hitboxes-bottom-sheet.md) | Ergonomie Mobile/Desktop & PWA | ✅ Terminé |

---

## 🗺️ Roadmap de Développement (Sprints)

- ✅ **Sprint 1 :** Scène 3D de base, orbites filaires `Line2`, double échelle et boucle de révolution (`useFrame` + Zustand).
- ✅ **Sprint 2 :** Contrôleur caméra cinématique (`FocusController`), carousel tactile, 11 satellites naturels majeurs, temps-lumière et glossaire.
- ✅ **Sprint 3 :** Module de suivi des missions spatiales (splines `CatmullRomCurve3`, modèles 3D procéduraux, filtres passé/présent/futur).
- ✅ **Passe UI/UX Mobile & Desktop + PWA :** `100dvh`, hitboxes élargies, labels dynamiques, Bottom-Sheet 3 crans / Side Inspector desktop + `setFocalOffset`, Mode Immersion (`H`), dock `Planètes | Missions`, `vite-plugin-pwa` (`CacheFirst`).
- ⏳ **Sprint 4 :** Intégration Supabase (textures planétaires WebP/KTX2 via CDN Storage `solar-assets` et table PostgreSQL `missions`).

---

## 📄 Licence
**Pas de licence libre (Tous droits réservés) — © 2026 ArkhWorks.**  
Ce dépôt est rendu public à des fins de transparence technique et de suivi des retours (GitHub Issues). Toute réutilisation, redistribution ou exploitation commerciale sans autorisation préalable est interdite.
