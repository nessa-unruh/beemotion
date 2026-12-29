// Compila a versão pública. Erro técnico (campo vazio, domínio, back-end) sempre recusa. Item de venda por comprovar recusa aqui e só avisa com --imagem, no Dockerfile.
import { execSync } from 'node:child_process'; import { readFileSync, readdirSync } from 'node:fs';
const S = 'dist-publico'; execSync('npx astro build', { stdio: 'inherit', env: { ...process.env, MODO: 'publicar', SAIDA: S } });
const f = [], av = [], cfg = readFileSync('src/config.ts', 'utf8');
for (const p of readdirSync(S).filter((x) => x.endsWith('.html') && x !== 'admin.html')) { const t = readFileSync(`${S}/${p}`, 'utf8'), txt = t.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  for (const m of new Set(txt.match(/\[[^\]]+\]/g) ?? [])) f.push(`${p}: falta preencher ${m}`); if (!t.includes('rel="canonical"')) f.push(`${p}: falta o domínio em src/config.ts`);
  if (/data-api=""|data-api(?=[\s>])(?!=)/.test(t)) f.push(`${p}: falta PUBLIC_API, o endereço do back-end`); if (/href="#preco"/.test(t) && !/id="preco"/.test(t)) f.push(`${p}: botão de comprar sem destino; falta liberar o preço ou definir linkComprar`); }
if (/fase: 'venda'/.test(cfg)) { const prontos = /comprovado: \[(.*?)\]/.exec(cfg)[1]; for (const k of ['exemplos', 'video', 'imagens', 'windows', 'pagamento', 'juridico']) if (!prontos.includes(`'${k}'`)) av.push(`venda: falta comprovar "${k}", em src/config.ts`); }
if (!/contato: '/.test(cfg)) av.push('privacidade: falta o e-mail de contato, em src/config.ts');
if (av.length) { if (process.argv.includes('--imagem')) console.warn('\nAinda por comprovar:\n- ' + av.join('\n- ')); else f.push(...av); }
if (f.length) { console.error('\nNÃO PUBLICAR:\n- ' + [...new Set(f)].join('\n- ')); process.exit(1); } console.log(`\nPronto para publicar: pasta ${S}/`);
