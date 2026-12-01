import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/',
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'favicon-16x16.png',
        'favicon-32x32.png',
        'apple-touch-icon.png',
        'data/menu.json',
        'data/qris.json',
        'images/logo/cemal-cemil-logo.png',
        'images/logo/cemal-cemil-logo-192.png',
        'images/logo/cemal-cemil-logo-128.png',
        'images/qris/qris-cemal-cemil.png',
        'images/menu/*.svg',
      ],
      manifest: {
        name: 'Cemal Cemil',
        short_name: 'Cemal Cemil',
        description:
          'Daftar menu snack ringan, minuman saset, dan mie seduh Cemal Cemil dengan keranjang dan QRIS dinamis.',
        theme_color: '#3B7D2A',
        background_color: '#FFFDF7',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        lang: 'id',
        icons: [
          {
            src: '/images/logo/cemal-cemil-logo-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/images/logo/cemal-cemil-logo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,webp,jpg,jpeg}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        runtimeCaching: [
          {
            urlPattern: /\/data\/.*\.json$/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'cemal-cemil-data-cache',
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cemal-cemil-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
})
