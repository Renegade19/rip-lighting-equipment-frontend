import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Оба вида AJAX идут на origin React; браузеру не нужны исключения CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1', port: 5173, strictPort: true,
    proxy: {
      '/api': { target: 'http://127.0.0.1:3000', changeOrigin: true },
      '/s3': { target: 'http://127.0.0.1:9000', changeOrigin: true, rewrite: (url) => url.replace(/^\/s3/, '') },
    },
  },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
})
