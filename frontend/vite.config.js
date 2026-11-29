import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/auth': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/bookings': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/vehicles': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/records': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/billing': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
