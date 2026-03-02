import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  server: {
    port: 5173,
    proxy: {
      '/produtos': { target: 'http://localhost:3000', changeOrigin: true },
      '/clientes': { target: 'http://localhost:3000', changeOrigin: true },
      '/pedidos':  { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
})
