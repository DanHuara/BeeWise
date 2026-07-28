import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import mkcert from 'vite-plugin-mkcert'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    mkcert(),
    // Añadimos el plugin VitePWA con su configuración.
    VitePWA({
      // Se actualiza automáticamente el service worker cuando hay cambios.
      registerType: 'autoUpdate',
      // Incluimos esta configuración para que el plugin funcione correctamente.
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}']
      },
      // Definimos el "manifiesto" de la aplicación.
      // Esto le da a la app un icono, nombre y comportamiento de app nativa.
      manifest: {
        name: 'BeeWise AI - Gestor Apícola',
        short_name: 'BeeWise AI',
        description: 'Gestor apícola con IA para notas, ventas y gastos. Funciona offline.',
        theme_color: '#f59e0b', // Un color ámbar para la barra de título.
        background_color: '#fef3c7', // Color de fondo de la pantalla de carga.
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            // Creamos un icono SVG personalizado y lo codificamos como Data URI
            // para no tener que añadir un archivo de imagen.
            src: `data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='192' height='192'%3e%3cg transform='rotate(-10 50 50)'%3e%3cellipse cx='50' cy='55' rx='35' ry='25' fill='%23FBBF24'/%3e%3cpath d='M 30 46 Q 50 40, 70 46 L 70 64 Q 50 70, 30 64 Z' fill='black'/%3e%3cpath d='M 50 36 Q 65 34, 80 38 L 80 72 Q 65 76, 50 74 Z' fill='black'/%3e%3cellipse cx='45' cy='30' rx='12' ry='20' fill='%23E3F2FD' fill-opacity='0.8'/%3e%3ccircle cx='25' cy='52' r='4' fill='white'/%3e%3ccircle cx='25' cy='52' r='2' fill='black'/%3e%3c/g%3e%3c/svg%3e`,
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: `data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='512' height='512'%3e%3cg transform='rotate(-10 50 50)'%3e%3cellipse cx='50' cy='55' rx='35' ry='25' fill='%23FBBF24'/%3e%3cpath d='M 30 46 Q 50 40, 70 46 L 70 64 Q 50 70, 30 64 Z' fill='black'/%3e%3cpath d='M 50 36 Q 65 34, 80 38 L 80 72 Q 65 76, 50 74 Z' fill='black'/%3e%3cellipse cx='45' cy='30' rx='12' ry='20' fill='%23E3F2FD' fill-opacity='0.8'/%3e%3ccircle cx='25' cy='52' r='4' fill='white'/%3e%3ccircle cx='25' cy='52' r='2' fill='black'/%3e%3c/g%3e%3c/svg%3e`,
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: `data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='512' height='512'%3e%3cg transform='rotate(-10 50 50)'%3e%3cellipse cx='50' cy='55' rx='35' ry='25' fill='%23FBBF24'/%3e%3cpath d='M 30 46 Q 50 40, 70 46 L 70 64 Q 50 70, 30 64 Z' fill='black'/%3e%3cpath d='M 50 36 Q 65 34, 80 38 L 80 72 Q 65 76, 50 74 Z' fill='black'/%3e%3cellipse cx='45' cy='30' rx='12' ry='20' fill='%23E3F2FD' fill-opacity='0.8'/%3e%3ccircle cx='25' cy='52' r='4' fill='white'/%3e%3ccircle cx='25' cy='52' r='2' fill='black'/%3e%3c/g%3e%3c/svg%3e`,
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  define: {
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
  },
  server: {
    host: true,
  },
})