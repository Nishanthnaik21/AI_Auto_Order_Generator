import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(), 
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'AI Auto Order Generator',
        short_name: 'AI Auto Order',
        description: 'Intelligent inventory automation system',
        theme_color: '#ffffff',
        icons: [
          {
            src: 'https://vitejs.dev/logo.svg', // using placeholder for now
            sizes: '192x192',
            type: 'image/svg+xml'
          }
        ]
      }
    })
  ],
})
