import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ command, mode }) => {
  // Garde-fou : une version de production sans Supabase partirait en mode démo sans prévenir.
  const env = loadEnv(mode, process.cwd(), '')
  if (command === 'build' && mode === 'production' && !(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY) && env.VITE_DEMO !== 'true') {
    throw new Error('VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY sont vides. Renseignez-les dans .env, ou lancez une version de démo avec VITE_DEMO=true.')
  }
  // Sous-chemin de publication : '/' par défaut, '/caveV1.1/' sur GitHub Pages (BASE_PATH dans le workflow).
  const base = env.BASE_PATH || '/'
  return {
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icons/*.png', 'icons/*.svg'],
      manifest: {
        name: 'Ma cave, par Benjamin Peterkenne',
        short_name: 'Ma cave',
        description: 'Votre cave à vin, toujours à portée de main, avec les conseils de votre sommelier.',
        lang: 'fr-BE',
        start_url: `${base}ma-cave`,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#E8EAE6',
        theme_color: '#5A1627',
        icons: [
          { src: `${base}icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
          { src: `${base}icons/icon-512.png`, sizes: '512x512', type: 'image/png' },
          { src: `${base}icons/maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: `${base}index.html`,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'photos/vin-*.webp', 'photos/cave-bouteilles-700.webp'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/photos/'),
            handler: 'CacheFirst',
            options: { cacheName: 'photos', expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 180 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.includes('/storage/v1/object/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'etiquettes', expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 90 } },
          },
        ],
      },
    }),
  ],
}
})
