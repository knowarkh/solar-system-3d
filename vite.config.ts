import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      // On conserve public/manifest.webmanifest (déjà lié dans index.html) comme source unique de vérité
      manifest: false,
      workbox: {
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallbackDenylist: [/^\/_vercel\//],
        runtimeCaching: [
          {
            // Stratégie CacheFirst pour les textures WebP/KTX2 et modèles GLB (locaux ou CDN Supabase)
            urlPattern: /\.(?:webp|ktx2|glb|gltf|png|jpe?g)(?:\?.*)?$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'solar-textures-3d-cache',
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 jours
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('/three/') || id.includes('/three-stdlib/')) {
            return 'three-core'
          }
          if (id.includes('/@react-three/')) {
            return 'r3f-drei'
          }
          if (id.includes('/react/') || id.includes('/react-dom/')) {
            return 'react-vendor'
          }
          if (id.includes('/lucide-react/') || id.includes('/zustand/')) {
            return 'ui-vendor'
          }
        },
      },
    },
  },
})
