import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const api = 'http://localhost:4000'
// Also older phones: without this the phone layout rules are written in a way that iPhones before iOS 16.4 skip
const target = ['es2020', 'ios15.4', 'safari15.4', 'chrome100', 'edge100', 'firefox100']

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  build: { target },
  server: {
    port: 5180,
    strictPort: true,
    fs: { allow: ['..'] }, // shared/seed.json lives one folder up
    proxy: { '/api': api, '/uploads': api },
  },
  // `npm run demo` packs everything into one HTML file that can be sent to the client.
  ...(mode === 'demo' && { build: { target, outDir: 'dist-demo', assetsInlineLimit: 1e8, cssCodeSplit: false } }),
  // `npm run preview-site` builds the online preview (sample content, no server) for Vercel.
  ...(mode === 'preview' && { build: { target, outDir: 'dist-preview' } }),
}))
