import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const api = 'http://localhost:4000'

// The admin lives at /admin, both here and when the Node server serves the built files.
export default defineConfig({
  base: '/admin/',
  plugins: [react()],
  build: { target: ['es2020', 'ios15.4', 'safari15.4', 'chrome100', 'edge100', 'firefox100'] }, // also older phones, as on the website
  server: { port: 5181, strictPort: true, fs: { allow: ['..'] }, proxy: { '/api': api, '/uploads': api, '/builtin': api } },
})
