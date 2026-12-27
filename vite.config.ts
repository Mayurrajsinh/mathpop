import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // A new version starts after the app is closed, so a question is never lost mid-practice
      registerType: 'prompt',
      injectRegister: 'auto',
      manifest: {
        name: 'MathPop',
        short_name: 'MathPop',
        description: 'Easy math practice for children and everyone.',
        display: 'standalone',
        start_url: '/',
        theme_color: '#4F46E5',
        background_color: '#FFF9F0',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
    }),
  ],
})
