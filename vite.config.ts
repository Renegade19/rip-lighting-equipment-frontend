import { readFileSync } from 'node:fs'
import { defineConfig, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'

const proxy: Record<string, ProxyOptions> = {
  '^/api(?:/|$)': { target: 'http://127.0.0.1:3000', changeOrigin: true },
  '^/s3/': {
    target: 'http://127.0.0.1:9000',
    changeOrigin: true,
    rewrite: url => url.replace(/^\/s3/, ''),
  },
}

export default defineConfig(({ mode }) => {
  const localHttps = mode === 'lan'
  const pages = mode === 'pages'
  return {
    base: pages ? '/rip-lighting-equipment-frontend/' : '/',
    plugins: [react()],
    server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy },
    preview: {
      host: localHttps ? '0.0.0.0' : '127.0.0.1',
      port: 4173,
      strictPort: true,
      proxy: pages ? {} : proxy,
      https: localHttps ? {
        cert: readFileSync('.certs/lan.crt'),
        key: readFileSync('.certs/lan.key'),
      } : undefined,
    },
  }
})
