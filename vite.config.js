import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('three')) return 'vendor-three'
          if (id.includes('matter-js')) return 'vendor-matter'
          if (id.includes('gsap')) return 'vendor-gsap'
          if (id.includes('marked') || id.includes('qrcode')) return 'vendor-utils'
          if (
            id.includes('vue') ||
            id.includes('axios') ||
            id.includes('@vueuse')
          ) {
            return 'vendor-vue'
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
