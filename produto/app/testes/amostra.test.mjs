// A amostra só libera o vídeo com imagem do ChatGPT e desenho comparado com o modelo.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { conferir, ITENS_DA_AMOSTRA } from '../ferramentas/formatos.mjs';
const itens = (muda = {}) => Object.fromEntries(ITENS_DA_AMOSTRA.map((k) => [k, { situacao: 'passou', visto: 'De 1,0 a 2,6 s nada saiu do lugar.', ...muda[k] }]));
const erros = (tentativa, desenho = 'cartoon') => conferir({ id: 'v', erros: [], roteiro: { versao: 1, motor: 'cenas', revisao: 1, titulo: 'T', cenas: [{ id: 'c1', fala: '', quem: 'narrador', linha: '', destaque: '', movimento: 'x', duracaoPrevista: 3 }] }, pedido: { desenho, voz: { modo: 'sem' } }, imagens: [], vozes: {}, codigoCenas: 'cena("c1", () => {})', amostra: { versao: 1, tentativas: [{ caminho: 'imagem', trechos: [{ de: 1, ate: 2.6 }], itens: itens(), ...tentativa }] } }).erros.filter((e) => /amostra/.test(e));
test('amostra por imagem e bem avaliada passa', () => assert.deepEqual(erros({}), []));
test('amostra por código só passa em texto e formas ou a pedido da pessoa', () => {
  assert.match(erros({ caminho: 'codigo' })[0], /ChatGPT/); assert.deepEqual(erros({ caminho: 'codigo' }, 'texto-formas'), []); assert.deepEqual(erros({ caminho: 'codigo', semImagens: 'A pessoa pediu um vídeo sem imagens' }), []);
});
test('desenho feio reprova, e desenho não pode ficar sem avaliação', () => {
  assert.match(erros({ itens: itens({ desenho: { situacao: 'reprovou' } }) })[0], /reprovada em desenho/); assert.match(erros({ itens: itens({ desenho: { situacao: 'nao-se-aplica' } }) })[0], /sempre se aplica/);
  const { desenho: _, ...antigos } = itens(); assert.match(erros({ itens: antigos })[0], /desenho/);
});
test('o modelo vai inteiro no estúdio e as instruções apontam para arquivos que existem', () => {
  const M = path.resolve(import.meta.dirname, '../estudio/modelos/cartoon-anos-40'), E = fs.readFileSync(path.join(M, 'ESTUDO.md'), 'utf8');
  for (const m of E.matchAll(/`([\w-]+\.(?:jpg|txt|json|js|md))`/g)) if (!['cenas.md', 'imagens.md'].includes(m[1])) assert.ok(fs.existsSync(path.join(M, m[1])), m[1]);
  const nomes = new Set(fs.readdirSync(path.join(M, 'imagens')).map((f) => f.replace(/\.\w+$/, ''))); for (const m of fs.readFileSync(path.join(M, 'cenas.js'), 'utf8').matchAll(/(?:img|figura|boneco|cenario|desfocada|dobra|heroi)\('([^'+]+)'/g)) assert.ok(m[1] === 'fumaca-' || nomes.has(m[1]), m[1]);
  const L = path.resolve(M, '..'); for (const m of fs.readFileSync(path.join(L, 'LEIA.md'), 'utf8').matchAll(/\]\(([\w-]+\/ESTUDO\.md)\)/g)) assert.ok(fs.existsSync(path.join(L, m[1])), m[1]);
});
