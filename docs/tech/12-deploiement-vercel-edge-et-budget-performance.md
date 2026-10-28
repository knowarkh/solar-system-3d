# Fiche Tech 12 : Déploiement Vercel Edge, Budget de Performance & Chunks Rollup 🚀🌐

## 1. Pourquoi le Budget de Performance est Vital en WebGL
Dans une application classique, un dépassement de quelques dizaines de kilo-octets passe souvent inaperçu. En WebGL mobile, la situation est différente :
- Le runtime Three.js pèse à lui seul environ 140-160 Ko (minifié/gzip).
- R3F et Drei ajoutent environ 40-60 Ko.
- Si le bundle initial dépasse 400 ou 500 Ko, le temps de parsing et de compilation JavaScript sur un smartphone d'entrée de gamme retarde l'affichage de la scène de plusieurs secondes, entraînant un taux de rebond utilisateur important.

Le cahier des charges impose donc un **budget de bundle initial JS < 350 Ko (gzip)** avec un **Cumulative Layout Shift (CLS) = 0**.

---

## 2. Configuration du Découpage en Chunks (Rollup & Vite)

Pour éviter un unique fichier monolithique `index.js`, nous configurons `manualChunks` dans `vite.config.ts` pour isoler Three.js et les bibliothèques lourdes :

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'three-core': ['three'],
          'r3f-drei': ['@react-three/fiber', '@react-three/drei'],
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['zustand', 'lucide-react'],
        },
      },
    },
  },
});
```

Cette segmentation permet au navigateur de paralléliser le téléchargement et de mettre en cache immuable les bibliothèques qui ne changent pas d'une version à l'autre.

---

## 3. Respect des Core Web Vitals

| Métrique | Cible Vercel | Stratégie mise en œuvre |
| :--- | :--- | :--- |
| **LCP (Largest Contentful Paint)** | < 2.0s | Écran de pré-chargement SVG minimaliste sans attendre le chargement de toutes les textures distantes. |
| **CLS (Cumulative Layout Shift)** | **0.0 (Zéro saut)** | Scène 3D en conteneur `position: absolute; inset: 0` ; les panneaux UI flottent par-dessus sans reflow du DOM. |
| **INP (Interaction to Next Paint)** | < 100ms | Découplage de l'UI 2D via Zustand ; absence totale d'opérations bloquantes dans le thread principal. |

---

## 4. Configuration Vercel (`vercel.json`)
Pour garantir des performances Edge maximales et une sécurité rigoureuse :

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "cleanUrls": true,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    },
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

---

## 5. Pièges Fréquents (Gotchas)
1. **L'arbre de Three.js n'est pas entièrement tree-shakeable :** Même si vous n'utilisez pas tous les types de lumières ou de géométries, le cœur de Three.js reste importé. Éviter d'importer des dépendances volumineuses superflues comme `cannon-es` (moteur physique) si les mouvements sont purement cinématiques et trigonométriques.
2. **Éviter le re-téléchargement du bundle :** S'assurer que le build génère des hashs d'actifs uniques (`[name]-[hash].js`) pour bénéficier du cache Edge CDN mondial de Vercel.

