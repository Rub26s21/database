import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.png', 'logo-3d.png', 'favicon.ico'],
      manifest: {
        name: 'CampusConnect – Educational Intelligence OS',
        short_name: 'CampusConnect',
        description: 'The Digital Brain of Modern Campuses. Manage students, faculty, courses, attendance, and grades.',
        theme_color: '#4F8CFF',
        background_color: '#090D16',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: '/',
        start_url: '/',
        lang: 'en',
        categories: ['education', 'productivity'],
        icons: [
          {
            src: '/logo.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: '/logo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
        shortcuts: [
          {
            name: 'Admin Dashboard',
            short_name: 'Admin',
            url: '/admin',
            icons: [{ src: '/logo.png', sizes: '192x192' }],
          },
          {
            name: 'Student Portal',
            short_name: 'Student',
            url: '/student',
            icons: [{ src: '/logo.png', sizes: '192x192' }],
          },
          {
            name: 'Faculty Console',
            short_name: 'Faculty',
            url: '/faculty',
            icons: [{ src: '/logo.png', sizes: '192x192' }],
          },
        ],
      },
      workbox: {
        // Precache only small assets (JS, CSS, HTML, small icons)
        globPatterns: ['**/*.{js,css,html,woff2}'],
        // Exclude large files from precaching
        globIgnores: ['**/logo.png', '**/logo-3d.png', '**/bg-*.mp4', '**/background.png'],
        // Raise the size limit slightly for safety
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024, // 3 MiB
        // Runtime caching for API calls (network-first)
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 5 },
              networkTimeoutSeconds: 10,
            },
          },
        ],
      },
      devOptions: {
        enabled: true, // Enable PWA in dev mode for testing
        type: 'module',
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: process.env.NETLIFY || process.env.VERCEL || process.env.STANDALONE
      ? 'dist'
      : '../backend/CampusConnect.Api/wwwroot',
    emptyOutDir: true,
  },
});
