# Fiche Tech 11 : Supabase Storage (CDN Assets) & Table PostgreSQL Missions 📦🐘

## 1. Pourquoi Déléguer les Fichiers Lourds à Supabase ?
Dans les projets 3D WebGL, l'erreur classique consiste à stocker les textures haute définition (fichiers PNG ou JPEG de plusieurs mégaoctets) et les fichiers 3D (GLTF/GLB) directement dans le dossier `public/` ou `src/assets/` du dépôt Git :
- **Le dépôt Git explose :** Git gère mal les fichiers binaires volumineux et conserve l'historique complet de chaque version.
- **Les temps de build Vercel s'envolent :** Télécharger 150 Mo d'actifs à chaque commit ralentit le pipeline CI/CD.
- **Le cache CDN est sous-optimal :** Déployer les assets sur un bucket dédié offre un contrôle précis sur les entêtes de mise en cache HTTP (`Cache-Control: public, max-age=31536000, immutable`).

---

## 2. Architecture Globale Supabase

```
┌────────────────────────────────────────────────────────┐
│                   INFRASTRUCTURE SUPABASE               │
├──────────────────────────┬─────────────────────────────┤
│ 1. STORAGE (S3 Public)   │ 2. DATABASE (PostgreSQL 15) │
│ Bucket: solar-assets     │ Table: missions             │
│ - Textures WebP (1K/2K)  │ - id, name, status          │
│ - Modèles GLB compressés │ - trajectory_points (JSONB) │
│ - Distribution CDN       │ - launch_year, metadata     │
└──────────────────────────┴─────────────────────────────┘
```

---

## 3. Schéma SQL de la Table `missions`

La table `missions` permet d'ajouter dynamiquement de nouvelles sondes ou de corriger des trajectoires orbitales sans reconstruire ni redéployer le bundle JavaScript de l'application :

```sql
-- Migration PostgreSQL Supabase
CREATE TABLE IF NOT EXISTS public.missions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  agency TEXT NOT NULL DEFAULT 'NASA',
  launch_year INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('past', 'present', 'future')),
  type TEXT NOT NULL CHECK (type IN ('probe', 'telescope', 'rover', 'crewed')),
  primary_target TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#38bdf8',
  trajectory_points JSONB NOT NULL, -- Tableau [[x, y, z], ...]
  current_progress_t NUMERIC(4, 3) NOT NULL DEFAULT 1.0,
  summary TEXT NOT NULL,
  key_discovery TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS en lecture publique (accessible sans authentification pour l'atlas)
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access on missions" 
ON public.missions FOR SELECT 
USING (true);
```

---

## 4. Organisation du Bucket Public `solar-assets`

```
solar-assets/
├── textures/
│   ├── 1k/                  # Résolution par défaut pour smartphones
│   │   ├── sun_1k.webp
│   │   ├── earth_1k.webp
│   │   ├── mars_1k.webp
│   │   └── jupiter_1k.webp
│   └── 2k/                  # Résolution haute pour tablettes & desktop
│       ├── earth_2k.webp
│       └── saturn_rings.webp
└── models/
    ├── voyager.glb          # Compressé avec Draco / Meshopt (< 150 Ko)
    ├── jwst.glb
    └── perseverance.glb
```

---

## 5. Client Supabase Léger

```typescript
// src/services/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export function getPublicAssetUrl(path: string): string {
  if (!supabaseUrl) return `/fallback-assets/${path}`; // Repli local de développement
  return `${supabaseUrl}/storage/v1/object/public/solar-assets/${path}`;
}
```

---

## 6. Pièges Fréquents (Gotchas)
1. **Format WebP vs PNG :** Utiliser exclusivement le format **WebP** pour les textures planétaires. Une texture diffuse de la Terre pèse environ 4 Mo en PNG, mais seulement 280 Ko en WebP qualité 85% sans dégradation visuelle perceptible sur mobile.
2. **Gestion du mode hors-ligne :** Toujours prévoir un jeu de données de repli statique en local (`src/data/fallbackMissions.ts`) afin que l'application s'exécute parfaitement même en cas de coupure réseau ou avant la configuration des clés Supabase.

