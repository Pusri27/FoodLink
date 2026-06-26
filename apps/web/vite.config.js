import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  envDir: '../../',
  server: {
    port: 5173,
    proxy: {
      '/api-mailtrap': {
        target: 'https://sandbox.api.mailtrap.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-mailtrap/, ''),
        headers: {
          'origin': 'https://sandbox.api.mailtrap.io',
          'referer': 'https://sandbox.api.mailtrap.io'
        }
      }
    }
  },
})
