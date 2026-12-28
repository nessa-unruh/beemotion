// Compila o aplicativo Electron. Rode compilar.mjs antes.
// uso: node scripts/compilar-app.mjs [--licenca --api=URL --chaves=URL|arquivo.json [--publicacao=CHAVE]] [--empacotar]
// Sem --licenca, o aplicativo abre direto, sem login (seção 7, "Quando construir").
import fs from 'node:fs'; import path from 'node:path'; import { build } from 'esbuild';
const R = path.resolve(import.meta.dirname, '..'), D = path.join(R, 'dist'), op = (n) => process.argv.find((x) => x.startsWith(`--${n}=`))?.slice(n.length + 3), tem = (n) => process.argv.includes('--' + n), { version } = JSON.parse(fs.readFileSync(path.join(R, 'package.json')));
const licenca = tem('licenca'), api = op('api') ?? ''; let chaves = [];
if (licenca) {
  if (!/^https:\/\/|^http:\/\/127\.0\.0\.1/.test(api)) throw Error('Com --licenca, informe --api com https.'); const de = op('chaves'); if (!de) throw Error('Com --licenca, informe --chaves.');
  const j = /^http/.test(de) ? await (await fetch(de)).json() : JSON.parse(fs.readFileSync(de, 'utf8')); chaves = (j.keys ?? [j]).map(({ kid, x }) => ({ kid, x })); if (!chaves[0]?.x) throw Error('Nenhuma chave pública de licença encontrada.');
}
for (const d of ['electron', 'entrada']) fs.rmSync(path.join(D, d), { recursive: true, force: true });
await build({ entryPoints: [path.join(R, 'electron/principal.mjs')], outfile: path.join(D, 'electron/principal.cjs'), bundle: true, platform: 'node', format: 'cjs', target: 'node24', external: ['electron'], minify: tem('empacotar'), legalComments: 'none', logLevel: 'warning', define: { __VERSAO__: JSON.stringify(version), __EXIGIR_LICENCA__: String(licenca), __API__: JSON.stringify(api.replace(/\/$/, '')), __CHAVE_LICENCA__: JSON.stringify(chaves), __CHAVE_PUBLICACAO__: JSON.stringify(op('publicacao') ?? '') } });
fs.cpSync(path.join(R, 'electron/entrada'), path.join(D, 'entrada'), { recursive: true }); fs.cpSync(path.join(R, 'marca'), path.join(D, 'entrada/marca'), { recursive: true });
fs.writeFileSync(path.join(D, 'package.json'), JSON.stringify({ name: 'beemotion', productName: 'Beemotion', version, description: 'Beemotion', author: 'Beemotion', main: 'electron/principal.cjs' }));
if (tem('empacotar')) {
  // Fora do Windows, o desinstalador é extraído do instalador pelo próprio electron-builder, sem depender do Wine.
  if (process.platform !== 'win32') { const { createRequire } = await import('node:module'); createRequire(import.meta.url)(path.join(R, 'node_modules/app-builder-lib/out/util/macosVersion.js')).isMacOsCatalina = () => true; }
  const { build: empacotar, Platform } = await import('electron-builder');
  const electronVersion = JSON.parse(fs.readFileSync(path.join(R, 'node_modules/electron/package.json'))).version;
  console.log(await empacotar({ targets: Platform.WINDOWS.createTarget(tem('pasta') ? 'dir' : 'nsis'), projectDir: D, publish: 'never', config: {
    appId: 'studio.beemotion.app', productName: 'Beemotion', electronVersion, publish: null, npmRebuild: false, nodeGypRebuild: false, directories: { output: path.join(R, 'saida'), buildResources: path.join(R, 'marca') }, files: ['electron/**', 'package.json'], asar: true, compression: 'normal',
    extraResources: ['sistema', 'modelo', 'entrada'].map((x) => ({ from: x, to: x, filter: ['**/*'] })), electronLanguages: ['pt-BR', 'en-US'],
    protocols: [{ name: 'Beemotion', schemes: ['beemotion'] }], win: { icon: path.join(R, 'marca/icone.ico'), artifactName: `Beemotion-\${version}-${licenca ? 'com-login' : 'sem-login'}-instalador.\${ext}` },
    nsis: { oneClick: true, perMachine: false, createDesktopShortcut: true, language: '1046', installerLanguages: ['pt_BR'], deleteAppDataOnUninstall: false, differentialPackage: false, preCompressedFileExtensions: [] },
  } }));
}
