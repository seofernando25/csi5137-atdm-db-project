import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [viteSingleFile()] : [],
  build: {
    assetsInlineLimit: mode === 'single' ? 100_000_000 : 4096,
    target: 'es2022',
  },
  server: { port: 5173, strictPort: false },
}));
