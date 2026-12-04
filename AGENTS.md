# Directives & Guide des Agents IA (AGENTS.md) 🪐

Ce fichier fournit le contexte opérationnel, les contraintes d'architecture et les règles de développement pour tout agent d'assistance IA (Antigravity, Gemini CLI, Claude Code, Cursor) intervenant sur le projet **Système Solaire 3D**.

> **Classification du dépôt (§2.6 Playbook ArkhWorks) : PROJET PUBLIC**
> - **Domaine de production :** `https://solarsystem.arkhworks.com` (dépôt GitHub **Public** `knowarkh/solar-system-3d`, licence propriétaire tous droits réservés).
> - **Visibilité & SEO :** SEO ouvert (`robots.txt`, `sitemap.xml`, `canonical`, JSON-LD `WebApplication`), référencé sur `arkhworks-hub` et `status.arkhworks.com` (Better Stack). Branches Preview (`dev`) protégées par **Vercel Authentication** (*Standard Protection*).
> - **Contact & Confidentialité :** Formulaire privé Web3Forms (destinataire configuré uniquement dans le dashboard Web3Forms, **jamais** d'adresse e-mail personnelle ni de chemin local `/home/...` dans le code ou les docs) + GitHub Issues piloté par `src/lib/featureFlags.ts`.

---

## 🎯 Vision & Objectif Critique
Développer un **atlas spatial 3D temps réel interactif, mobile-first et pédagogique**, capable d'un **framerate constant de 60 FPS sur GPU smartphone** sans surchauffe ni saccade, tout en offrant une expérience plein écran immersive sur grand écran.

---

## 🛠️ Commandes Clés du Projet

```bash
# Lancement de l'environnement de développement local standard
npm run dev

# Lancement avec exposition réseau (Chromebook/Googlebook/Crostini & tests smartphone sur LAN)
npm run dev:host
# ou : npm run dev -- --host

# Vérification du typage statique et build de production (Vite)
npm run build

# Contrôle de conformité et linting (ESLint)
npm run lint

# Prévisualisation du build de production local
npm run preview
```

---

## 📐 Règles Architecturales Strictes

### 1. Performance WebGL & Rendu Mobile First (Non négociable)
- **Pixel Ratio Capé :** Toujours configurer le canvas R3F avec `dpr={[1, 1.5]}` pour neutraliser le surcoût de rasterisation des écrans Retina/haute densité.
- **Budget Polygonal :** Plafonner impérativement les géométries sphériques à **32 segments** longitudinaux et latitudinaux (`<sphereGeometry args={[radius, 32, 32]} />`).
- **Boucle `useFrame` zéro allocation & zéro ré-évaluation React :**
  - Ne **jamais** modifier de `useState` dans un hook `useFrame`.
  - Mutater directement les références Three.js (`meshRef.current.rotation.y += delta * speed`).
  - Réutiliser les vecteurs Three.js (`THREE.Vector3`) existants plutôt que d'allouer de nouvelles instances à chaque frame (évitement du Garbage Collector).
- **Tracés Vectoriels :** Utiliser `CatmullRomCurve3` et `Line2` (via `@react-three/drei` ou `three/addons`) pour maintenir une épaisseur de trait constante en pixels, quelle que soit la distance de la caméra.
- **Cycle de Vie & Mémoire GPU :** Disposer systématiquement des textures, géométries et matériaux lors du démontage de composants 3D dynamiques.

### 2. Gestion des Gestes Mobiles & Conflits Touch
- **Conteneur 3D Canvas :** Doit impérativement porter la propriété CSS `touch-action: none` afin d'intercepter les gestes de zoom (pinch) et de rotation sans déclencher le défilement natif de la page.
- **Surcouche UI 2D :** Le conteneur parent racine de l'UI superposée doit porter `pointer-events: none`, et chaque élément interactif (fiches, boutons, tiroirs, carousel) doit porter explicitement `pointer-events: auto`.

### 3. Gestion d'État (Zustand)
- Le store Zustand est l'unique source de vérité pour synchroniser la scène 3D et les composants UI 2D.
- Ne pas dupliquer l'état orbital dans des contextes React distincts.
- Utiliser des sélecteurs granulaires (`useSolarStore(state => state.selectedPlanet)`) pour éviter les re-renders intempestifs de l'arbre UI.

### 4. Rigueur Typologique & Qualité de Code
- **Zéro `any` :** Typage TypeScript strict pour toutes les constantes orbitales, coordonnées vectorielles, fiches d'astres et missions spatiales.
- **Respect du Cahier des Charges :** Se référer obligatoirement à [docs/cahier-des-charges.md](./docs/cahier-des-charges.md) et aux fiches techniques dans [docs/tech/](./docs/tech/).

---

## 📚 Hub Documentaire Obligatoire
Avant d'écrire ou modifier du code :
1. Consulter [GEMINI.md](./GEMINI.md) pour les directives de mentorat, la roadmap et la Définition de Terminé.
2. Consulter [docs/cahier-des-charges.md](./docs/cahier-des-charges.md) pour les spécifications fonctionnelles détaillées.
3. Compléter la fiche technique correspondante dans `docs/tech/` à chaque implémentation majeure.

