import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    // allow access via localhost, 127.0.0.1, LAN IP or machine name —
    // otherwise Vite (>=5.4.12) answers 403 "Blocked request. This host
    // is not allowed." for every page (including /login)
    allowedHosts: true,
    proxy: {
      '/api': 'http://localhost:8000'
    }
  }
})
