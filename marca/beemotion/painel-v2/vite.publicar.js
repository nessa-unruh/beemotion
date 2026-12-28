import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';
export default defineConfig({base:'./',plugins:[react()],build:{outDir:'publicar',assetsInlineLimit:1e9,cssCodeSplit:false,modulePreload:false,chunkSizeWarningLimit:9e4,rolldownOptions:{output:{codeSplitting:false,entryFileNames:'app.js',assetFileNames:'app[extname]'}}}});
