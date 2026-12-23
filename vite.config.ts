
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/Av/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'AV — Personal Life OS',
        short_name: 'AV',
        description: 'Личная операционная система жизни',
        theme_color: '#09090d',
        background_color: '#09090d',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: '/Av/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/Av/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
})
