// @ts-check
import { defineConfig } from 'astro/config';

/**
 * Development-only lab for the fx kit and the hero scenes (src/lab/lab.astro).
 * Registered only for `astro dev`; `astro build` never sees it.
 * @returns {import('astro').AstroIntegration}
 */
const lab = () => ({
  name: 'lab',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev') injectRoute({ pattern: '/lab/[...scene]', entrypoint: './src/lab/lab.astro' });
    },
  },
});

// https://astro.build/config
export default defineConfig({
  // SITE_URL comes from SITE_HOST (see scripts/deploy.mjs); unset keeps the default.
  site: process.env.SITE_URL || 'https://ralvarez.dev',
  integrations: [lab()],
});
