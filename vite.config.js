import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build also works on GitHub Pages / any static host.
export default defineConfig({
  plugins: [react()],
  base: './',
});
