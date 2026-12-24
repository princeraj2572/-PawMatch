import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const api = 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],
  // Spring Boot serves the built app, so everything ships as one jar.
  build: { outDir: '../backend/src/main/resources/static', emptyOutDir: true },
  server: {
    proxy: {
      '/api': api,
      '/ws': { target: api, ws: true },
    },
  },
})
