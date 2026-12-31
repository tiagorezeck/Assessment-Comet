import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const ICON_VERSION = '3';
const BUILD_VERSION =
  process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ||
  new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 12);

function cometVersionManifestPlugin(version: string, iconVersion: string): Plugin {
  const payload = JSON.stringify(
    {
      version,
      iconVersion,
      builtAt: new Date().toISOString(),
    },
    null,
    2
  );

  return {
    name: 'comet-version-manifest',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: payload,
      });
    },
    configureServer(server) {
      server.middlewares.use('/version.json', (_req, res) => {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.end(payload);
      });
    },
  };
}

export default defineConfig(() => {
  return {
    define: {
      __COMET_APP_VERSION__: JSON.stringify(BUILD_VERSION),
      __COMET_ICON_VERSION__: JSON.stringify(ICON_VERSION),
    },
    plugins: [
      react(),
      tailwindcss(),
      cometVersionManifestPlugin(BUILD_VERSION, ICON_VERSION),
      VitePWA({
        registerType: 'prompt',
        includeAssets: [
          'logo.png',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'favicons/favicon.png',
          'favicons/favicon-32x32.png',
        ],
        manifest: {
          id: '/',
          name: 'Assessment COMET',
          short_name: 'COMET',
          description:
            'Plataforma multiempresa de avaliações comportamentais, inteligência emocional, liderança e relatórios completos.',
          theme_color: '#0B1120',
          background_color: '#FFFFFF',
          display: 'standalone',
          orientation: 'any',
          lang: 'pt-BR',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: `/pwa-192x192.png?v=${ICON_VERSION}`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `/pwa-512x512.png?v=${ICON_VERSION}`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `/pwa-maskable-512x512.png?v=${ICON_VERSION}`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: false,
          clientsClaim: true,
          globPatterns: [
            '**/*.{css,html,ico,woff,woff2}',
            'pwa-*.png',
            'apple-touch-icon.png',
            'logo.png',
            'favicons/favicon*.png',
          ],
          globIgnores: ['**/assets/aistudio/**', '**/*.pdf', '**/version.json'],
          maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/version\.json/],
          runtimeCaching: [
            {
              urlPattern: /^\/api\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/version\.json/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/manifest\.webmanifest/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'comet-manifest-cache',
                networkTimeoutSeconds: 4,
              },
            },
            {
              urlPattern: /\/assets\/.*\.js$/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'comet-app-scripts',
                networkTimeoutSeconds: 4,
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 14,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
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
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(process.cwd(), '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
