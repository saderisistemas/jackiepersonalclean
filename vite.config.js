import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        // @ts-expect-error Tailwind plugin type mismatch with Vite 6
        tailwindcss(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.png', 'logo.png', 'logo sem fundo-copia.png'],
            manifest: {
                name: 'Jackie Clean',
                short_name: 'Jackie',
                description: 'Dashboard para Jackie Clean',
                theme_color: '#00a8e8',
                background_color: '#f0f7f9',
                display: 'standalone',
                icons: [
                    {
                        src: '/favicon.png',
                        sizes: '192x192',
                        type: 'image/png'
                    },
                    {
                        src: '/favicon.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any maskable'
                    }
                ]
            }
        }),
    ],
});
