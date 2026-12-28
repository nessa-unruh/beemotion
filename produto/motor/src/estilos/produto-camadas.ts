import { opcao, type Contexto, type EstiloPronto } from './tipos'; import { arrumar, caber, roda, porCenario, porProduto } from './pecas';

const FUNDOS = ['tinta', 'destaque', 'papel', 'tinta', 'destaque', 'papel'] as const;
/** Papel de cada cena: abertura, etiquetas, uma peça em close ou fecho. */
const papelDa = (x: Contexto) => (x.ultima ? 'fecho' : x.primeira ? 'abertura' : x.fatias ? 'etiquetas' : roda(x, ['mesa', 'etiquetas', 'close', 'etiquetas', 'mesa', 'close', 'etiquetas'] as const));
/** O movimento escolhido abre e fecha o vídeo; no meio, o produto também gira, cai em partes e se monta. */
const movDa = (x: Contexto, v: string) => (v !== 'variado' ? v : x.i < 2 || x.ultima ? 'desmontar' : roda(x, ['desmontar', 'girar', 'cair-em-camadas', 'abrir-fechar', 'montar']));
const forte = (x: Contexto) => (['destaque', 'papel', 'tinta'] as const).find((k) => k !== x.c.fundo && x.contraste(x.cor(k), x.cor(x.c.fundo)) >= 1.5) ?? 'papel';

function compor(x: Contexto) {
  const { c } = x, o = x.opcoes, p = papelDa(x), etq = ['beneficio', 'numero', 'preco'].includes(o.etiquetas) && !x.camadas.some((q) => q[o.etiquetas as 'preco']) ? 'nome' : o.etiquetas, propria = !!c.imagem && !x.fatias, mov = movDa(x, o.movimento); x.limpar('cam'); x.limpar('eti'); x.limpar('fio'); x.limpar('voa'); if (c.imagem) { c.partes.imagem.oculto = !propria; Object.assign(c.imagem, { x: 540, y: 1200, escala: 0.98, sombra: 'chao', rotacao: 0 }); } // a imagem própria da cena vence
  const longo = x.letras > 10; Object.assign(c.texto, { x: 60, y: 350, largura: 960, alturaMax: longo ? 380 : 330, modo: 'padrao', tamanho: 1 }); if (propria) { arrumar(x); return; }
  const topo = longo ? 860 : 800, lado = x.i % 2 ? 1 : -1, quantas = +o['quantidade-de-camadas'], comum = { quantas, lado: lado as 1 | -1, mov };
  if (p === 'abertura') porProduto(x, { ...comum, cx: 540, ...caber(x, quantas, 700, topo, 1700, 0.26), etiqueta: 'sem-etiqueta', foco: false, em: 0.35 });
  else if (p === 'fecho') porProduto(x, { ...comum, cx: 540, ...caber(x, quantas, 760, topo, 1700, 0.2), etiqueta: 'sem-etiqueta', foco: false, mov: mov === 'desmontar' ? 'montar' : mov, em: 0.3 });
  else if (p === 'mesa') { // as peças lado a lado, vistas de cima, uma entrando depois da outra
    const l = Array.from({ length: Math.min(6, quantas, x.camadas.length) }, (_, k, n = Math.min(6, quantas, x.camadas.length)) => x.camadas[n === 1 ? 0 : Math.round((k * (x.camadas.length - 1)) / (n - 1))]), filas = Math.ceil(l.length / 2), alto = (1700 - topo) / filas, e = Math.min(0.46, alto / 1000);
    l.forEach((q, k) => { const so = l.length % 2 === 1 && k === l.length - 1, px = so ? 540 : k % 2 ? 790 : 290, py = topo + alto * (Math.floor(k / 2) + 0.42); x.item('cam', { tipo: 'imagem', nome: q.nome, arquivo: q.arquivo, x: px, y: py, escala: e, rotacao: (k % 2 ? 1 : -1) * (4 + (k % 3) * 3), sombra: 'solta', profundidade: 0.85 + (k % 3) * 0.12, som: k % 2 ? 'nenhum' : 'auto', inicio: +(0.15 + k * 0.12).toFixed(2), entrada: { tipo: k % 2 ? 'girar-queda' : 'crescer', duracao: 0.5, curva: 'back.out' }, enfase: { tipo: 'flutuar', intensidade: 0.5, velocidade: 0.7 } });
      const t = etq === 'sem-etiqueta' ? '' : q[etq as 'nome'] || q.nome; if (t) x.item('eti', { tipo: 'texto', nome: `Etiqueta ${t}`, texto: t, x: px, y: py + alto * 0.4, largura: 440, tamanho: t.length > 15 ? 36 : 44, papel: 'texto', modo: 'bloco', fundo: 'nenhum', cor: x.contraste(x.cor('papel'), x.cor(c.fundo)) > x.contraste(x.cor('tinta'), x.cor(c.fundo)) ? 'papel' : 'tinta', profundidade: 1, inicio: +(0.4 + k * 0.12).toFixed(2), som: 'nenhum', entrada: { tipo: 'surgir', duracao: 0.3 } }); }); if (c.forma.tipo !== 'nenhuma') c.forma.tipo = 'nenhuma';
  } else if (p === 'close') { // uma peça enorme, as outras desfocadas atrás
    const k = Math.min(x.camadas.length - 1, Math.max(0, Math.round((x.camadas.length - 1) * x.sorte(3)))), a = x.camadas[k], pedida = x.camadas.findIndex((q) => (q as any).id === c.camada || (!!q.nome && (c.texto.destaque + ' ' + c.texto.linha + ' ' + c.fala).toLowerCase().includes(q.nome.toLowerCase()))), q = pedida >= 0 ? x.camadas[pedida] : a, resto = x.camadas.filter((z) => z !== q);
    [[210, 1580, 0.42, 24], [900, 860, 0.36, 30], [930, 1640, 0.5, 34]].forEach(([px, py, e, d], j) => { const r = resto[(j * 2) % Math.max(1, resto.length)]; if (r) x.item('voa', { tipo: 'imagem', nome: r.nome, arquivo: r.arquivo, x: px, y: py, escala: e, desfoque: d, profundidade: j === 2 ? 1.4 : 0.5, sombra: 'nenhuma', som: 'nenhum', rotacao: (j - 1) * 14, inicio: 0, entrada: { tipo: 'surgir', duracao: 0.4 }, enfase: { tipo: 'flutuar', intensidade: 0.9, velocidade: 0.7 } }); });
    x.item('cam', { tipo: 'imagem', nome: q.nome, arquivo: q.arquivo, x: 540, y: 1270, escala: 1.0, sombra: 'solta', profundidade: 1.1, inicio: 0.05, entrada: { tipo: mov === 'girar' ? 'girar-queda' : 'subir-desfoque', duracao: 0.6, curva: 'back.out' }, enfase: { tipo: 'flutuar', intensidade: 0.7, velocidade: 0.8 }, caminho: { tipo: 'abrir', rotacao: -7, escala: 1.08, inicio: 0.6, duracao: 2.6, curva: 'cubic.out' } });
    const t = { nome: q.nome, beneficio: q.beneficio || q.nome, numero: q.numero || q.nome, preco: q.preco || q.nome, 'sem-etiqueta': '' }[etq] ?? ''; if (t && t.toLowerCase() !== c.texto.destaque.replace(/[.!?,]/g, '').toLowerCase()) x.item('eti', { tipo: 'texto', nome: 'Etiqueta', texto: t, x: 540, y: 1545, largura: 860, tamanho: t.length > 14 ? 62 : 84, papel: 'texto', modo: 'bloco', fundo: forte(x), profundidade: 1, inicio: 0.7, som: 'nenhum', entrada: { tipo: 'crescer', duracao: 0.4, curva: 'back.out' } });
  } else { if (c.forma.tipo !== 'nenhuma') Object.assign(c.forma, { dx: etq === 'sem-etiqueta' ? 0 : -lado * 220, tamanho: etq === 'sem-etiqueta' ? 860 : 540, dy: 80 }); const sem = etq === 'sem-etiqueta', W = sem ? 640 : 520; porProduto(x, { ...comum, cx: sem ? 540 : 540 - lado * 190, ...caber(x, quantas, W, topo, 1690, 0.42), etiqueta: etq, foco: true }); }
  arrumar(x);
}
function fundo(x: Contexto, v: string) {
  const { c } = x; x.limpar('fun'); const escuro = v === 'circulo-atras' || v === 'raios'; c.fundo = v === 'cor-unica' ? 'papel' : FUNDOS[x.i % FUNDOS.length]; c.textura = v === 'raios' ? 'raios' : 'nenhuma'; const f = forte(x); porCenario(x, { desfoque: 14 });
  c.forma = { tipo: v === 'circulo-atras' ? 'circulo' : 'nenhuma', cor: f, tamanho: 900, dx: 0, dy: 90 }; if (v === 'duas-cores') x.item('fun', { tipo: 'forma', nome: 'Faixa', forma: 'quadrado', x: 540, y: 1650, largura: 1500, altura: 900, cor: f, rotacao: x.i % 2 ? -7 : 7, profundidade: 0.4, som: 'nenhum', inicio: 0, entrada: { tipo: 'deslizar', direcao: 'baixo', duracao: 0.5 } });
  c.iluminacao = { ...c.iluminacao, tipo: 'estudio', x: 540, y: 1150, forca: escuro ? 0.75 : 0.5 }; if (!c.imagem || c.partes.imagem.oculto) { /* a forma acompanha o produto */ }
}
function detalhes(x: Contexto, v: string) {
  const { c } = x; x.limpar('sol'); const p = papelDa(x); c.particulas = v === 'respingos' ? 'respingos' : v === 'fumaca' ? 'vapor' : v === 'brilho' ? 'brilhos' : 'nenhuma'; if (v !== 'ingredientes-voando' || !x.camadas.length || x.fatias || p === 'etiquetas') return;
  [[140, 1000, 0.17, 9, 0.6, -24], [945, 1190, 0.2, 0, 1.2, 18], [130, 1660, 0.26, 16, 1.4, 12], [960, 1700, 0.19, 10, 1.3, -30], [900, 800, 0.14, 12, 0.5, 40]].forEach(([px, py, e, d, prof, r], k) => { const q = x.camadas[(k * 2 + 1 + x.i) % x.camadas.length]; x.item('sol', { tipo: 'imagem', nome: q.nome, arquivo: q.arquivo, x: px, y: py, escala: e, desfoque: d, rotacao: r, profundidade: prof, sombra: d ? 'nenhuma' : 'solta', som: 'nenhum', inicio: 0.2 + k * 0.05, entrada: { tipo: 'nenhuma' }, caminho: { tipo: 'fechar', dx: (540 - px) * 0.9, dy: (1180 - py) * 0.9, rotacao: 160, escala: 0.4, inicio: 0.2, duracao: 0.9, curva: 'expo.out' }, enfase: { tipo: 'flutuar', intensidade: 1.1, velocidade: 0.6 } }); });
  c.ordem = [...x.ids('cen'), ...x.ids('fun'), 'forma', ...x.ids('sol').filter((_, k) => k !== 2 && k !== 3), ...c.ordem.filter((q) => !/^e-(cen|fun|sol)|^forma$/.test(q)), ...x.ids('sol').filter((_, k) => k === 2 || k === 3)];
}
const tudo = (x: Contexto) => { fundo(x, x.opcoes.fundo); compor(x); detalhes(x, x.opcoes.detalhes); };

export default {
  id: 'produto-camadas', nome: 'Produto em camadas', como: 'O produto se desmonta e remonta, com etiqueta em cada parte', bom: 'Comida, cosméticos, eletrônicos, roupas, móveis', grupo: 'Vender', pronto: true, clipe: true,
  fontes: 'league-gothic+literata', trilha: 'suingue', desenhoPadrao: 'foto-realista', desenhosRecomendados: ['foto-realista', '3d-cinema', '3d-fofo', 'massinha', 'cor-chapada'],
  opcoes: [
    opcao('movimento', 'Movimento', 'variado=Variado, desmontar=Desmontar, montar=Montar, cair-em-camadas=Cair em camadas, girar=Girar', { noEditor: true }),
    opcao('quantidade-de-camadas', 'Quantidade de camadas', '6=6, 3=3, 4=4, 5=5, 7=7, 8=8'),
    opcao('etiquetas', 'Etiquetas', 'nome=Nome, beneficio=Benefício, numero=Número, preco=Preço, sem-etiqueta=Sem etiqueta'),
    opcao('fundo', 'Fundo', 'circulo-atras=Círculo atrás, cor-unica=Cor única, duas-cores=Duas cores, raios=Raios'),
    opcao('detalhes', 'Detalhes', 'ingredientes-voando=Peças voando, respingos=Respingos, fumaca=Fumaça, brilho=Brilho'),
  ],
  base: (x) => { const { c } = x; c.luz = 0; c.texto.realce = 'cor'; x.acabamento({ grao: 0.12, sombra: 1 }); c.movimento = { ...c.movimento, entrada: roda(x, ['subir-desfoque', 'impacto', 'deslizar', 'crescer', 'subir-desfoque'] as const), curva: 'expo.out', intensidade: 0.9, velocidade: 1.3, atraso: 70, direcao: 'auto' }; c.camera = { tipo: roda(x, ['aproximar', 'orbita', 'deslocar', 'afastar'] as const), intensidade: 0.7, vida: 0.7, espalhar: 1.3 }; c.transicao = x.primeira ? { tipo: 'corte', duracao: 0.4 } : { tipo: (['chicote', 'varrer-cima', 'zoom-desfoque'] as const)[x.i % 3], duracao: 0.38 }; if (c.imagem) c.imagem.contorno = 0; tudo(x); },
  regras: { movimento: tudo, 'quantidade-de-camadas': tudo, etiquetas: tudo, fundo: tudo, detalhes: tudo },
} satisfies EstiloPronto;
