// Gera dist/nucleo.js (Node e navegador) e dist/motor.js (navegador), com tipos.
import { build } from 'vite'; import { execFileSync } from 'child_process'; import fs from 'fs';
fs.rmSync('dist', { recursive: true, force: true });
const so = process.argv[2]; const alvos = [['nucleo', 'src/nucleo/index.ts'], ['motor', 'src/motor/index.ts']].filter(([n]) => !so || n === so);
for (const [n, entrada] of alvos) {
  await build({ configFile: false, logLevel: 'warn', build: { outDir: 'dist', emptyOutDir: false, target: 'es2023', assetsInlineLimit: 1e9, cssCodeSplit: false, chunkSizeWarningLimit: 1e5, lib: { entry: entrada, formats: ['es'], fileName: () => `${n}.js`, cssFileName: n }, rollupOptions: { output: { inlineDynamicImports: true } } } });
}
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json', '--noEmit', 'false', '--declaration', '--emitDeclarationOnly', '--outDir', 'dist/tipos', '--rootDir', 'src'], { stdio: 'inherit' });
for (const [n] of alvos) fs.writeFileSync(`dist/${n}.d.ts`, `export * from './tipos/${n}/index';\n`);
