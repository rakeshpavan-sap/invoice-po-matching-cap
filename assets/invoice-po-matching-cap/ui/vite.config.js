import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    // allow resolution from parent node_modules (npm workspaces hoisting)
    modules: [
      resolve(__dirname, 'node_modules'),
      resolve(__dirname, '../node_modules'),
      'node_modules'
    ]
  },
  optimizeDeps: {
    include: [
      '@ui5/webcomponents-react',
      '@ui5/webcomponents-react-base',
      '@ui5/webcomponents',
      '@ui5/webcomponents-fiori',
    ]
  },
  build: {
    outDir: '../app',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
  },
  server: {
    proxy: {
      '/matching': 'http://localhost:4004'
    }
  }
})
