// O que o pedido deixa com o Claude precisa voltar no roteiro, e só o revisor libera o vídeo.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { conferir, conferirParecer, ITENS_DO_PARECER } from '../ferramentas/formatos.mjs'; import { cenasTeimosas, liberado } from '../servidor/laudo.mjs';
const M = path.resolve(import.meta.dirname, '../estudio/modelos'), FONTES = { 'chango+familjen-grotesk': {} };
const cena = (id, quem, fala) => ({ id, fala, quem, linha: '', destaque: '', movimento: `Close: ${quem} age na cena ${id} do começo ao fim`, duracaoPrevista: 3 });
const erros = (roteiro, pedido) => conferir({ id: 'v', erros: [], imagens: [], vozes: {}, saidas: [], roteiro: { versao: 1, motor: 'cenas', revisao: 1, titulo: 'T', cenas: [cena('c1', 'bia', 'Oi.'), cena('c2', 'leo', 'Olá.')], ...roteiro }, pedido: { voz: { modo: 'elevenlabs', escolha: 'claude', quem: [] }, ...pedido } }, { FONTES }).erros;
const elenco = (a, b) => [{ id: 'bia', nome: 'Bia', voz: a }, { id: 'leo', nome: 'Léo', voz: b }];
test('voz com o Claude pede elenco, com uma voz para cada um', () => {
  assert.match(erros({}).join(), /elenco/); assert.deepEqual(erros({ elenco: elenco('voz-1', 'voz-2') }), []); assert.match(erros({ elenco: elenco('voz-1', 'voz-1') }).join(), /mesma voz/); assert.match(erros({ elenco: [elenco('voz-1')[0]] }).join(), /não está no elenco/);
});
test('cores e letras livres voltam no roteiro', () => {
  const r = { elenco: elenco('voz-1', 'voz-2') }, p = { paletaLivre: true, fontesLivres: true }; assert.equal(erros(r, p).length, 2);
  assert.deepEqual(erros({ ...r, cores: { papel: '#ffffff', tinta: '#000000', destaque: '#ff0000', parede: '#112233' }, fontes: 'chango+familjen-grotesk' }, p), []); assert.match(erros({ ...r, cores: { papel: 'branco', tinta: '#000000', destaque: '#ff0000' }, fontes: 'chango+familjen-grotesk' }, p).join(), /rrggbb/);
});
test('todo estilo com exemplo tem estudo, leitura e folhas', () => {
  for (const e of ['cartoon-articulado', 'retro-anos-30', 'explicativo-bonequinhos', 'flat-motion', 'massinha', 'cartoon-anos-40', 'desenho-tv-anos-60', 'ilustracao-vintage', 'mascote-apresentador', 'narrativa-cinematografica', 'apresentacao-software', 'vitrine-editorial', 'explicativo-editorial', 'documentario-25d', 'tipografia-animada', 'poster-editorial', 'editorial-minimalista', 'produto-camadas', 'colagem-grafica', 'animacao-classica']) for (const f of ['ESTUDO.md', 'leitura.json', 'folha.jpg', 'grandes.jpg']) assert.ok(fs.existsSync(path.join(M, e, f)), `${e}/${f}`);
});
test('reprovado não libera, e cena que falha duas vezes é apontada', () => {
  assert.equal(liberado({ estado: 'reprovado' }), false); assert.equal(liberado({ estado: 'mudou' }), false); assert.equal(liberado({ estado: 'aprovado' }), true);
  const r = (c) => ({ aprovado: false, defeitos: [{ cena: c, gravidade: 'reprova' }] }); assert.deepEqual(cenasTeimosas([r('c1'), r('c1')]), ['c1']); assert.deepEqual(cenasTeimosas([r('c1'), r('c2')]), []);
  assert.equal(ITENS_DO_PARECER.length, 12); assert.equal(typeof conferirParecer, 'function');
});
