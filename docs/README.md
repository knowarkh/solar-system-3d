# Documentation Technique & Base de Connaissances — Système Solaire 3D 📚🪐

Bienvenue dans la base de documentation d'architecture, d'optimisation WebGL et de montée en compétences techniques de **Système Solaire 3D**.

L'objectif de cet espace est de consigner de manière vivante et pédagogique les choix d'architecture, les spécifications physiques et le fonctionnement intime de chaque brique du visualisateur 3D mobile-first.

---

## 🗂️ Table des Matières

### 1. Spécifications & Conception Métier
- 📄 [Cahier des Charges Fonctionnel & Technique](./cahier-des-charges.md) : Spécifications officielles v1.0, navigation orbitale, mode carousel, suivi des missions spatiales, double échelle et roadmap.
- 🛡️ [Grille d'Audit Sécurité & Performance WebGL](./security-performance-checklist.md) : Checklist systématique appliquée avant chaque commit et déploiement Vercel (framerate ≥ 50-60 FPS mobile, budget bundle < 350 Ko gzip, gestion des conflits touch).

---

### 2. Fiches « Culture Tech » & Architecture
Ces fiches détaillent les concepts clés de notre stack, les compromis techniques (*trade-offs*) et les pièges évités.

| N° | Fiche Technique | Thématique | Statut |
| :---: | :--- | :--- | :---: |
| **01** | [Socle Applicatif Vite, React 19 & TypeScript Strict](./tech/01-vite-react-typescript-socle-ultra-leger.md) | Frontend & Socle | ✅ Implémenté (Sprint 1) |
| **02** | [Three.js, React Three Fiber (R3F) & Utilitaires Drei](./tech/02-threejs-react-three-fiber-r3f-drei.md) | Moteur 3D Déclaratif | ✅ Implémenté (Sprint 1) |
| **03** | [Optimisations WebGL & Framerate 60 FPS Mobile](./tech/03-rendu-webgl-optimisations-mobile-60fps.md) | Performance GPU & Mobile | ✅ Implémenté (Sprint 1) |
| **04** | [State Management avec Zustand & Synchronisation 2D/3D](./tech/04-state-management-zustand-sync-ui-3d.md) | Gestion d'État Réactive | ✅ Implémenté (Sprint 1) |
| **05** | [Caméra Cinématique, CameraControls & Mode Carousel](./tech/05-camera-cinematique-camera-controls-transitions.md) | Caméra & Transitions 3D | ✅ Implémenté (Sprint 2) |
| **06** | [Double Système d'Échelles (Logarithmique vs Proportions Réelles)](./tech/06-double-systeme-echelles-logarithmique-vs-reel.md) | Cartographie & Échelles | ✅ Implémenté (Sprint 1) |
| **07** | [Gestion des Gestes Mobiles, Touch-Action & Pointer-Events](./tech/07-gestion-gestes-tactiles-touch-action-pointer-events.md) | Ergonomie Tactile Mobile | ✅ Implémenté (Sprint 1) |
| **08** | [Trajectoires Vectorielles, Splines Catmull-Rom & Line2](./tech/08-trajectoires-vectorielles-splines-catmullrom-line2.md) | Rendu Vectoriel & Orbites | ✅ Implémenté (Sprint 1) |
| **09** | [Module de Suivi des Missions Spatiales (Passé, Présent, Futur)](./tech/09-module-missions-spatiales-historiques-presentes-futures.md) | Exploration Spatiale & 3D | ✅ Implémenté (Sprint 3) |
| **10** | [Fiches d'Identité Bottom-Sheet, Échelles Relatives & Immersion UX](./tech/10-fiches-identite-bottom-sheet-et-satellites.md) | UI Mobile-First, Échelles & UX | ✅ Implémenté (Sprint 2+) |
| **11** | [Supabase Storage (CDN Assets) & Table PostgreSQL Missions](./tech/11-supabase-storage-cdn-et-postgresql-missions.md) | Backend & CDN d'Assets | ⏳ Sprint 4 |
| **12** | [Déploiement Vercel Edge, Budget de Performance & Chunks Rollup](./tech/12-deploiement-vercel-edge-et-budget-performance.md) | Déploiement & Web Vitals | ✅ Implémenté (Sprint 1) |
| **13** | [Passe UI/UX Mobile & Desktop, Bottom-Sheet / Side Inspector, Hitboxes & PWA](./tech/13-passe-ui-ux-mobile-pwa-hitboxes-bottom-sheet.md) | Ergonomie Mobile/Desktop & PWA | ✅ Implémenté (Sprint 3+) |

---

## 💡 Philosophie de Développement
Chaque nouvelle brique technique développée dans le projet doit respecter les deux rituels définis dans [GEMINI.md](../GEMINI.md) :
1. **Audit de Performance & Sécurité :** Validation du framerate mobile (≥ 50 FPS), budget bundle (< 350 Ko gzip), absence de fuite mémoire GPU (`dispose()`), typage strict sans `any`.
2. **Capitalisation :** Création ou mise à jour de la fiche technique correspondante pour enrichir ce hub documentaire.

