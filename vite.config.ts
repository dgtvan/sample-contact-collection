import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from https://<user>.github.io/sample-contact-collection/
export default defineConfig({
  plugins: [react()],
  base: '/sample-contact-collection/',
})
