import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ command }) => ({
  // Local dev serves from root; the GitHub Pages build serves under /freezentory/.
  base: command === 'build' ? '/freezentory/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Freezentory',
        short_name: 'Freezentory',
        description: 'Keep track of what is in your freezers',
        theme_color: '#0ea5e9',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait',
        // Project Pages site lives under /freezentory/. Both must be absolute
        // and match the deploy path — otherwise the installed PWA opens at "/"
        // and hits GitHub's "no site here" 404.
        id: '/freezentory/',
        start_url: '/freezentory/',
        scope: '/freezentory/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
}))
