import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// '@motor' aponta para a cópia local de produto/motor/dist (ver ferramentas/sincronizar.sh).
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@motor': fileURLToPath(new URL('./vendor/motor/motor.js', import.meta.url)) } },
  server: { proxy: { '/api': 'http://127.0.0.1:4860' } },
  build: { outDir: 'dist', chunkSizeWarningLimit: 4000 },
});
