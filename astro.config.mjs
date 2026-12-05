// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// Las páginas siguen siendo estáticas; solo el dashboard /ab y las rutas /api/ab/* se ejecutan en Vercel (prerender = false).
export default defineConfig({
  adapter: vercel(),
  vite: {
    plugins: [tailwindcss()]
  }
});
