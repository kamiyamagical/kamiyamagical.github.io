import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://kamiyamagical.github.io',
  output: 'static',
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1' },
});
