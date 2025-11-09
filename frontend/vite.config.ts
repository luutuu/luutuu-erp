import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    }
  },
  server: {
    proxy: {
      "/ace-apis": {
        target: 'http://localhost:3070',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ace-apis/, '')
      }
    }
  }
})
