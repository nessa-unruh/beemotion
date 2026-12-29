// Deixa pronta a versão brotli dos textos do site.
import { brotliCompressSync, constants } from 'node:zlib'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
for (const f of readdirSync(process.argv[2], { recursive: true })) if (/\.(html|css|js|svg|xml|txt)$/.test(f)) { const b = readFileSync(join(process.argv[2], f)); if (b.length > 1000) writeFileSync(join(process.argv[2], `${f}.br`), brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } })); }
