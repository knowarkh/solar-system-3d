# Fiche Tech 01 : Socle Applicatif Vite, React 19 & TypeScript Strict ⚛️⚡

## 1. Le Concept Fondamental & Choix Architectural
Pour un visualisateur 3D interactif nécessitant un framerate de **60 FPS constants sur smartphone**, le choix du socle applicatif est déterminant. 

Contrairement aux applications classiques de gestion (qui privilégient le Server-Side Rendering avec Next.js pour le SEO), un atlas WebGL 3D est par essence une **application client-side lourde en calculs graphiques temps réel**. Vite a été sélectionné pour :
- **Un temps de démarrage instantané** en développement grâce aux modules ES natifs (`ESM`).
- **Un bundler Rollup ultra-performant** pour la production, permettant un contrôle chirurgical du découpage de code (*code-splitting*).
- **Une empreinte mémoire minimale** sans surcharge de runtime serveur.

```
[Navigateur Mobile]
        │
        ├── 1. Télécharge index.html + bundle Vite (< 350 Ko gzip) ──┐
        │                                                           │
        ├── 2. Initialise React 19 & le Canvas WebGL (R3F) ─────────┤
        │                                                           │
        └── 3. Boucle de rendu GPU locale autonome (useFrame 60FPS) ─┘
```

---

## 2. Alternatives & Compromis Techniques (Trade-offs)

| Critère | Vite + React SPA (Choix Retenu) | Next.js App Router | Three.js Vanilla (sans React) |
| :--- | :--- | :--- | :--- |
| **Temps de compilation local** | Instantané (< 100 ms via HMR) | Moyen (compilation RSC) | Instantané (Vite) |
| **Poids du runtime initial** | Ultra-léger (~45 Ko pour React+Vite) | Plus lourd (~100-150 Ko runtime RSC) | Minimal (0 Ko framework) |
| **Gestion de l'UI 2D complexe** | Écosystème réactif React complet | Écosystème React complet | Complexe (manipulation manuelle DOM) |
| **Synchronisation UI 2D / 3D** | Naturelle via Zustand + R3F | Soumise aux frontières client/serveur | Manuelle via callbacks/événements |
| **Adéquation au projet** | **Optimale (98%)** | Trop lourd pour un canvas 3D exclusif | Ergonomie UI trop fastidieuse |

---

## 3. Typage Statique Strict & Architecture du Projet

Le projet applique une politique stricte de **zéro `any`**. Toutes les grandeurs physiques et astronomiques sont typées :

```typescript
// src/types/solar.ts
export interface CelestialBody {
  id: string;
  name: string;
  englishName: string;
  type: 'star' | 'planet' | 'dwarf' | 'moon';
  radiusKm: number;            // Rayon réel en kilomètres
  orbitDistanceKm: number;     // Demi-grand axe en kilomètres
  orbitalPeriodDays: number;   // Période de révolution en jours terrestres
  rotationPeriodHours: number; // Période de rotation propre en heures
  axialTiltDeg: number;        // Inclinaison de l'axe de rotation en degrés
  textureUrl: string;          // URL CDN Supabase
  color: string;               // Couleur de repli
  moons?: CelestialBody[];     // Satellites naturels
}
```

---

## 4. Pièges Fréquents & Bonnes Pratiques
1. **Éviter les re-renders de l'arbre 3D :** React ne doit jamais re-rendre l'intégralité du composant `<Canvas>` lorsque l'utilisateur interagit avec l'UI 2D.
2. **Arborescence découplée :** Séparer hermétiquement la logique de la scène 3D (`src/components/canvas/`) de la surcouche UI 2D (`src/components/ui/`).
3. **Développement sur Chromebook (Crostini) & Tests sur smartphone en Wi-Fi :** Par défaut, Vite écoute sur l'adresse de bouclage locale `localhost` (`127.0.0.1`). Dans l'environnement conteneurisé de ChromeOS (Crostini) ou pour tester le framerate 60 FPS directement sur un smartphone connecté au même réseau local, il est nécessaire d'exposer le serveur sur toutes les interfaces (`0.0.0.0`) via `npm run dev:host` (ou `npm run dev -- --host`). Cela permet d'accéder à l'application via l'IP du conteneur/réseau local (ex. interface virtuelle `enp0s13`).

