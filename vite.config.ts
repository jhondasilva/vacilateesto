import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";
import { staticPagesPlugin } from "./scripts/seo/staticPagesPlugin";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "apple-touch-icon.png", "pwa-192x192.png", "pwa-512x512.png"],
      manifest: {
        name: "Vacílate Esto | Entretenimiento y cultura desde Venezuela",
        short_name: "Vacílate Esto",
        description: "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela desde 2020. Juan y Jhon cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías.",
        theme_color: "#FF4B1F",
        background_color: "#0D0D0D",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        lang: "es-VE",
        categories: ["entertainment", "podcasts"],
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable"
          }
        ],
        shortcuts: [
          {
            name: "Escuchar en Spotify",
            url: "https://open.spotify.com/show/2b2AeZVRxEFkNy1KKYkQG1",
            description: "Escucha los episodios largos en Spotify"
          },
          {
            name: "Ver en YouTube",
            url: "https://www.youtube.com/@Vacilateestopodcast",
            description: "Ve los episodios largos en YouTube"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,avif,jpg,jpeg,woff,woff2}"],
        // Las páginas estáticas por episodio/invitado no se precargan en el dispositivo.
        globIgnores: ["episodios/**", "invitados/**", "temas/**", "venezolanidad/**", "blog/**", "biblioteca/**"],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Recursos no-app (robots, sitemaps, llms.txt, verificaciones, descargas,
        // cualquier archivo con extensión) siempre van a la red, nunca al index.html.
        navigateFallbackDenylist: [
          /^\/~oauth/,
          /^\/(downloads|functions|api)\//,
          /^\/[^?#]*\.[a-z0-9]{2,5}(?:[?#].*)?$/i,
        ],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "gstatic-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/i\.ytimg\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "youtube-thumbnails-cache",
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7 // 1 week
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    }),
    staticPagesPlugin(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
