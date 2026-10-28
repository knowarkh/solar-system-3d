import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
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
