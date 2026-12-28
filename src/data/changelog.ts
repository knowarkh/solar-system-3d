// src/data/changelog.ts
export type ReleaseChannel = 'alpha' | 'beta' | 'rc' | 'stable';
export type ChangelogChangeType = 'feat' | 'fix' | 'perf' | 'docs';

export interface ChangelogItem {
  type: ChangelogChangeType;
  text: string;
}

export interface ChangelogEntry {
  version: string;
  date: string;
  channel: ReleaseChannel;
  title: string;
  changes: ChangelogItem[];
}

export const APP_VERSION = '1.0.0-beta.4';

/**
 * Déduit automatiquement le canal de publication à partir du numéro SemVer.
 */
export function getReleaseChannel(version: string): ReleaseChannel {
  const normalized = version.toLowerCase();
  if (normalized.includes('-alpha')) return 'alpha';
  if (normalized.includes('-beta')) return 'beta';
  if (normalized.includes('-rc')) return 'rc';
  return 'stable';
}

/**
 * Journal des versions embarqué (100 % disponible hors ligne dans la modale d'aide).
 * Classé de la version la plus récente à la plus ancienne.
 */
export const APP_CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.0.0-beta.4',
    date: '2026-12-28',
    channel: 'beta',
    title: 'Bêta 4 — Déplacement latéral (Pan), Recentrage & Inclinaisons orbitales réelles',
    changes: [
      {
        type: 'feat',
        text: 'Déplacement latéral libre (pan) en vue globale : clic droit + glisser, Maj + clic gauche (trackpad), glisser à 2 doigts sur mobile et touches ZQSD / WASD (AZERTY/QWERTY), accompagné d’un bouton flottant « Recentrer » (et raccourci Échap).',
      },
      {
        type: 'feat',
        text: 'Inclinaisons orbitales réelles (NASA) activées en mode Échelle Réelle : chaque planète et son tracé orbital respectent leur angle réel par rapport au plan de l’écliptique (ex. Mercure 7,0°, Vénus 3,4°, Saturne 2,5°), avec amplitude polaire étendue sous l’écliptique.',
      },
      {
        type: 'docs',
        text: 'Mise à jour du Guide des Commandes (gestes tactiles à 2 doigts, raccourcis souris/clavier de pan et description du mode Échelle Réelle).',
      },
    ],
  },
  {
    version: '1.0.0-beta.3',
    date: '2026-12-08',
    channel: 'beta',
    title: 'Bêta 3 — Audit scientifique 2026, Physique 3D & Aperçu de partage',
    changes: [
      {
        type: 'fix',
        text: 'Physique orbitale et rotation 3D : révolution antihoraire cohérente vue du pôle Nord écliptique (planètes, lunes, trajectoires et ceinture d’astéroïdes synchronisées) et correction de la double inversion sur la rotation rétrograde de Vénus et d’Uranus.',
      },
      {
        type: 'fix',
        text: 'Mise à jour scientifique (décembre 2026) : BepiColombo en orbite autour de Mercure, Artemis IV (2028) pour l’alunissage au pôle Sud, distances actualisées de Voyager 1 (> 1 jour-lumière) & Voyager 2, jour solaire de Mercure (176 j), Déimos, Encelade et glossaire astronomique.',
      },
      {
        type: 'fix',
        text: 'Aperçu de partage OpenGraph compact sans bordure blanche : suppression de l’icône arrondie transparente (icon-512.png) au profit de la vignette plein cadre apple-touch-icon.png et ajout de og:site_name.',
      },
    ],
  },
  {
    version: '1.0.0-beta.2',
    date: '2026-12-04',
    channel: 'beta',
    title: 'Bêta 2 — Mises à jour PWA fluides, SEO complet & Socle ArkhWorks',
    changes: [
      {
        type: 'feat',
        text: 'Cycle de vie PWA non intrusif (PwaUpdateManager en mode prompt) : notification de nouvelle version avec bouton Actualiser / Plus tard (snooze 24 h), notice post-mise à jour vers les Notes de Version et indicateur hors-ligne.',
      },
      {
        type: 'feat',
        text: 'SEO & partage social complets : robots.txt, sitemap.xml, URL canonique, balises OpenGraph/Twitter absolues et données structurées JSON-LD (WebApplication).',
      },
      {
        type: 'feat',
        text: 'Socle produit unifié : drapeaux fonctionnels centralisés (FEATURE_FLAGS pour GitHub Issues & Ko-fi), respect de prefers-reduced-motion et observabilité Vercel Speed Insights.',
      },
    ],
  },
  {
    version: '1.0.0-beta.1',
    date: '2026-12-03',
    channel: 'beta',
    title: 'Bêta 1 — Atlas 3D complet, Missions Spatiales, Ergonomie Mobile/Desktop & PWA',
    changes: [
      {
        type: 'feat',
        text: 'Exploration 3D temps réel du Soleil, des 8 planètes, de 11 satellites naturels majeurs et de la ceinture d’astéroïdes (360 rochers instanciés en 1 seul draw call GPU).',
      },
      {
        type: 'feat',
        text: 'Module Missions Spatiales (Passées, En cours, À venir) : trajectoires splines Catmull-Rom, modèles 3D procéduraux (Voyager 1 & 2, Cassini, JWST au point L2, BepiColombo, Perseverance, Artemis III, Dragonfly).',
      },
      {
        type: 'feat',
        text: 'Interface adaptative Mobile & Desktop : Bottom-Sheet tactile 3 crans sur smartphone, Side Inspector droit sur desktop avec décalage caméra automatique (setFocalOffset), Mode Immersion (H) et dock unifié Planètes | Missions.',
      },
      {
        type: 'feat',
        text: 'Double système d’échelles (Ergonomique vs Réelle), repères en UA & temps-lumière, glossaire astronomique interactif et 2 Easter Eggs cachés.',
      },
      {
        type: 'perf',
        text: 'Optimisations WebGL mobile 60 FPS (DPR capé [1, 1.5], sphères ≤ 32×32, hitboxes élargies, labels dynamiques) et mode PWA hors ligne avec cache CacheFirst.',
      },
      {
        type: 'docs',
        text: 'Onglets Notes de version et Contact (GitHub Issues + formulaire privé Web3Forms anti-spam) intégrés dans le guide.',
      },
    ],
  },
  {
    version: '0.3.0-alpha.1',
    date: '2026-11-28',
    channel: 'alpha',
    title: 'Alpha — Socle WebGL R3F, Caméra Cinématique & Satellites Naturels',
    changes: [
      {
        type: 'feat',
        text: 'Socle Vite + React 19 + TypeScript strict, scène Three.js / React Three Fiber avec orbites vectorielles Line2 et révolution képlérienne temps réel.',
      },
      {
        type: 'feat',
        text: 'Contrôleur caméra cinématique FocusController (Drei CameraControls) avec poursuite fluide des astres en mouvement et carousel tactile.',
      },
    ],
  },
];
