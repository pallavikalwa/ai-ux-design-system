import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Avoid dev reloads during browser tests without changing normal development.
    ...(process.env.QUICKAI_E2E === '1' ? { hmr: false, watch: null } : {}),
  },
})
