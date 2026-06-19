import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: "autoUpdate",
            includeAssets: ["favicon.svg"],
            manifest: {
                name: "Aestra",
                short_name: "Aestra",
                description: "Upravljanje zalihama",
                theme_color: "#4f7df0",
                background_color: "#f6f7fb",
                display: "standalone",
                start_url: "/",
                icons: [
                    {
                        src: "aestra-icon-192.png",
                        sizes: "192x192",
                        type: "image/png",
                    },
                    {
                        src: "aestra-icon-512.png",
                        sizes: "512x512",
                        type: "image/png",
                    },
                    {
                        src: "aestra-icon-512.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "maskable",
                    },
                ],
            },
            workbox: {
                globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
                navigateFallback: "index.html",
                runtimeCaching: [
                    {
                        urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
                        handler: "CacheFirst",
                        options: {
                            cacheName: "google-fonts-cache",
                            expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
                        },
                    },
                ],
            },
        }),
    ],
});