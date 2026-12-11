import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// BASE_PATH lets the same build work at a domain root (Vercel/Netlify/Cloudflare: "/")
// or under a subpath (GitHub Pages project site: "/gym-routine/").
const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        // Precache the exercise photos too, so they work offline at the gym from day one (~2.5 MB).
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}', 'exercises/*.jpg'],
      },
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Gym Routine',
        short_name: 'Gym',
        description: 'Personal gym routine and workout tracker',
        theme_color: '#e4572e',
        background_color: '#0f0f12',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
