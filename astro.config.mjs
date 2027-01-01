// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
// Las páginas siguen siendo estáticas; el dashboard /ab y las rutas /api/* se ejecutan en Vercel (prerender = false).
// `site` es la dirección pública: la usan la canónica, el mapa del sitio y los enlaces de los correos.
export default defineConfig({
  site: process.env.SITE_URL || 'https://hackdental.com',
  adapter: vercel(),
  integrations: [
    sitemap({
      // Ni el panel, ni las versiones que se comparan, ni la página de gracias
      filter: (page) => !/\/(ab|api|alternativa|comparar|anterior|gracias)(\/|$)/.test(page),
      // Mismas direcciones que la canónica: sin barra final (salvo la portada)
      serialize: (item) => ({ ...item, url: item.url.replace(/^(https?:\/\/[^/]+)\/(.+?)\/+$/, '$1/$2') }),
    }),
  ],
});
