import { defineConfig } from 'vite'; import { viteSingleFile } from 'vite-plugin-singlefile';
// Gera um único HTML com tudo dentro: abre com dois cliques, sem servidor e sem instalação.
export default defineConfig({ plugins: [viteSingleFile()], build: { outDir: 'dist', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 1e5 } });
