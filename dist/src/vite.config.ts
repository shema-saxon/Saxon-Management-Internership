import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { inspectAttr } from 'kimi-plugin-inspect-react'

export default defineConfig({
  plugins: [
    react(),
    inspectAttr() // Reba niba ubu buryo bwo kuyihamagara ari bwo bukoreshwa muri doc yabo
  ],
})