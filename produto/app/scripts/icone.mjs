// Gera marca/icone.ico a partir de marca/icone.svg.
import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const M = path.resolve(import.meta.dirname, '../marca'), T = [16, 24, 32, 48, 64, 128, 256], b = await chromium.launch({ channel: 'chrome' }), svg = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(M, 'icone.svg')).toString('base64'), pngs = [];
for (const n of T) { const p = await b.newPage({ viewport: { width: n, height: n } }); await p.setContent(`<body style="margin:0"><img src="${svg}" style="display:block;width:${n}px;height:${n}px">`); await p.waitForFunction('document.images[0].complete'); pngs.push(await p.screenshot({ omitBackground: true })); await p.close(); } await b.close();
const cab = Buffer.alloc(6 + 16 * T.length); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(T.length, 4); let o = cab.length;
T.forEach((n, i) => { const k = 6 + 16 * i; cab[k] = cab[k + 1] = n % 256; cab.writeUInt16LE(1, k + 4); cab.writeUInt16LE(32, k + 6); cab.writeUInt32LE(pngs[i].length, k + 8); cab.writeUInt32LE(o, k + 12); o += pngs[i].length; }); fs.writeFileSync(path.join(M, 'icone.ico'), Buffer.concat([cab, ...pngs]));
