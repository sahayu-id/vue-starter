import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  // The devtools overlay injects its own focusable controls. Keep it out of
  // browser tests so keyboard order and accessibility audits match the app.
  plugins: [vue(), ...(process.env.E2E === 'true' ? [] : [vueDevTools()]), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
