// Peças que os estilos repartem: produto em camadas, personagem, cenário e efeitos de cartoon. Qualquer cena pode somar as de outro estilo.
import type { Contexto } from './tipos';
const mola = (tipo: string, duracao = 0.55, extra: Record<string, unknown> = {}) => ({ tipo, duracao, curva: 'back.out', intensidade: 1, ...extra });
/** Alterna de uma cena para a outra. Listas de tamanhos diferentes (3, 4, 5, 7) fazem a combinação de entrada, câmera, corte e composição não se repetir em vídeo de 30 s. */
export const roda = <T>(x: Contexto, l: readonly T[], salto = 0): T => l[(x.i + salto) % l.length];
export const legivelEm = (x: Contexto, fundo: string) => (x.contraste(x.cor('papel'), fundo) >= x.contraste(x.cor('tinta'), fundo) ? 'papel' : 'tinta');

export type ComoProduto = { cx: number; base: number; larg: number; /** quanto a pilha cresce quando abre */ abre: number; mov: string; etiqueta: string; lado: 1 | -1; quantas: number; foco: boolean; sombra?: string; em?: number; /** a peça de baixo não sai do chão: o produto abre só para cima */ noChao?: boolean; /** cai: chega inteiro, de cima. pronto: já estava na cena */ entra?: 'cai' | 'pronto'; fechaEm?: number; tamanhoDaEtiqueta?: number };
/** Largura e abertura da pilha para ela caber entre o título e a base, aberta ou fechada. */
export function caber(x: Contexto, quantas: number, larg: number, topo: number, pe: number, minimo = 0.3) {
  if (x.fatias) { const W = Math.min(larg, (pe - topo) * 0.72), abre = Math.min(pe - topo - W, W * 0.6); return { larg: W, abre, base: pe - abre / 2 }; }
  const n = Math.min(x.camadas.length, quantas), k = 0.44 + 0.136 * (n - 1), W = Math.min(larg, ((pe - topo) * (1 - minimo)) / k), abre = pe - topo - W * k; return { larg: Math.round(W), abre: Math.round(Math.min(abre, W * 1.3)), base: Math.round(pe - Math.min(abre, W * 1.3) / 2) };
}
/** Produto que monta e abre. As peças se apoiam pela altura real de cada imagem; etiqueta e fio andam presos à peça. */
export function porProduto(x: Contexto, p: ComoProduto) {
  x.limpar('cam'); x.limpar('eti'); x.limpar('fio'); const todas = x.camadas, n = Math.min(todas.length, x.fatias ? todas.length : p.quantas); if (!n) return;
  const cs = Array.from({ length: n }, (_, k) => todas[n === 1 ? 0 : Math.round((k * (todas.length - 1)) / (n - 1))]), W = p.larg, D = x.duracao, t0 = p.em ?? 0.45, voz = cs.map((c) => (c.nome ? x.dito(c.nome) : null)), abreEm = p.mov === 'montar' || p.mov === 'cair-em-camadas' ? (p.mov === 'montar' ? 0.55 : 0.55 + n * 0.13) : t0 + 0.75, passo = Math.max(0.28, (D - abreEm - 0.55) / n);
  const quando = cs.map((_, k) => voz[k] ?? +(abreEm + (n - 1 - k) * passo).toFixed(2)); // de cima para baixo, ou quando a fala cita a peça
  const fecha = p.mov === 'montar' ? p.fechaEm ?? Math.max(0.5, D - 1.15) : null;
  cs.forEach((c, k) => {
    const y = x.fatias ? p.base - W / 2 : p.base - W * 0.18 - k * W * 0.36 * 0.4, dy = n > 1 ? p.abre * ((p.noChao ? 0 : 0.5) - k / (n - 1)) : 0, meio = k - (n - 1) / 2, cai = p.mov === 'cair-em-camadas', aberto = cai && p.etiqueta !== 'sem-etiqueta', gira = p.mov === 'girar', caminho = cai ? { tipo: aberto ? 'aberto' : 'nenhum', dy } : gira && p.etiqueta !== 'sem-etiqueta' ? { tipo: 'girar-abrir', dx: 0, dy, inicio: t0, duracao: 1.2, curva: 'cubic.out' } : { tipo: { desmontar: 'abrir', montar: 'fechar', girar: 'girar', 'abrir-fechar': 'abrir-fechar', parado: 'nenhum' }[p.mov] ?? 'abrir', dx: p.mov === 'girar' ? (k % 2 ? 420 : -420) : 0, dy: p.mov === 'girar' ? dy * 1.25 : dy, rotacao: p.mov === 'girar' ? 0 : meio * (k % 2 ? 0.9 : -0.9), inicio: fecha ?? t0 + (p.mov === 'girar' ? 0 : Math.abs(meio) * 0.03), duracao: p.mov === 'girar' ? 1.5 : 0.75, curva: p.mov === 'girar' ? 'cubic.out' : 'back.out' };
    x.item('cam', { tipo: 'imagem', nome: c.nome || `Camada ${k + 1}`, arquivo: c.arquivo, recorte: c.recorte, x: p.cx, y, escala: +((W * c.largura) / 940).toFixed(3), profundidade: +(0.94 + k * 0.03).toFixed(2), pilha: x.fatias ? 0 : 0.6, sombra: k ? 'solta' : p.sombra ?? 'chao', som: k % 2 ? 'nenhum' : 'auto', inicio: p.entra === 'cai' ? 0.15 : cai ? +(0.08 + k * 0.13).toFixed(2) : 0,
      entrada: p.entra === 'pronto' ? { tipo: 'nenhuma' } : p.entra === 'cai' ? { tipo: 'deslizar', direcao: 'cima', duracao: 0.5, curva: 'back.out', intensidade: 1 } : cai ? mola('deslizar', 0.5, { direcao: 'cima' }) : p.mov === 'montar' ? mola('crescer', 0.45) : { tipo: 'subir-desfoque', duracao: 0.5, intensidade: 0.5 }, caminho, enfase: n > 1 ? { tipo: 'flutuar', intensidade: 0.12 + 0.02 * k, velocidade: 0.8 } : {}, ...(p.foco && p.etiqueta !== 'sem-etiqueta' ? { foco: { de: quando[k], ate: +(quando[k] + (voz[k] !== null ? 0.7 : passo)).toFixed(2) } } : {}) });
    const txt = p.etiqueta === 'sem-etiqueta' ? '' : p.etiqueta === 'numero' ? c.numero || String(n - k) : p.etiqueta === 'preco' ? c.preco || c.numero || c.nome : p.etiqueta === 'beneficio' ? c.beneficio || c.nome : c.nome; if (!txt) return;
    const id = x.ids('cam')[k], bx = p.cx + p.lado * (W / 2 + 46), fim = p.lado > 0 ? 1022 : 58, LW = Math.max(180, Math.abs(fim - bx)), fundo = x.cor(x.c.fundo), curto = txt.length <= 6 && /\d/.test(txt), sai = fecha !== null ? { fim: +(fecha + 0.05).toFixed(2), saida: { tipo: 'sumir', duracao: 0.2 } } : {};
    x.item('eti', { tipo: 'texto', nome: `Etiqueta ${txt}`, texto: txt, x: (bx + fim) / 2, y, largura: LW, alinhar: p.lado > 0 ? 'esquerda' : 'direita', tamanho: p.tamanhoDaEtiqueta ?? (curto ? 92 : txt.length > 15 ? 40 : 52), papel: curto ? 'titulo' : 'texto', modo: 'bloco', fundo: 'nenhum', cor: legivelEm(x, fundo), prende: id, inicio: quando[k], som: 'nenhum', profundidade: 1, entrada: { tipo: 'deslizar', direcao: p.lado > 0 ? 'direita' : 'esquerda', duracao: 0.35, intensidade: 0.12, curva: 'expo.out' }, ...sai });
    const a = p.cx + p.lado * W * 0.36, b = bx - p.lado * 14; x.item('fio', { tipo: 'forma', nome: 'Fio da etiqueta', forma: 'linha', x: (a + b) / 2, y, largura: Math.abs(b - a), altura: 6, cor: x.contraste(x.cor('destaque'), fundo) >= 1.8 ? 'destaque' : legivelEm(x, fundo), prende: id, inicio: Math.max(0, +(quando[k] - 0.12).toFixed(2)), som: 'nenhum', profundidade: 1, entrada: { tipo: 'crescer', duracao: 0.25, curva: 'expo.out' }, ...sai });
  });
}

export type ComoAtor = { /** linha dos pés */ chao: number; altura: number; quantos: number; exagero: number; traco?: number; acoes?: string[]; xs?: number[]; entra?: string; /** quem anda atravessa o quadro devagar, em vez de chegar e parar */ passeia?: boolean; profundidade?: number };
/** Personagens apoiados no chão, com sombra. A ação vem do roteiro; sem ela, o estilo escolhe. */
export function porAtores(x: Contexto, p: ComoAtor) {
  x.limpar('ator'); const lista = x.atores, n = Math.min(4, p.quantos); if (!lista.length) return; const xs = p.xs ?? [[540], [330, 760], [540, 205, 875], [330, 750, 130, 950]][n - 1];
  for (let k = 0; k < n; k++) {
    const a = lista[k % lista.length], copia = k >= lista.length, atras = n > 2 && k > 0, h = p.altura * (n === 1 ? 1 : atras ? 0.74 : n === 2 ? 0.86 : 0.95), acao = (x.ditos && !copia ? a.acao : p.acoes?.[(x.i + k) % p.acoes.length]) ?? a.acao, anda = acao === 'andar' || acao === 'correr', dir = -1, chega = acao === 'correr' ? 0.85 : 1.5;
    x.item('ator', { tipo: 'imagem', nome: x.r.personagens.find((q) => q.id === a.id)?.nome || 'Personagem', arquivo: x.r.personagens.find((q) => q.id === a.id)!.arquivo, personagem: a.id, pose: a.pose, x: xs[k], y: p.chao - (atras ? 46 : 0), apoio: 'base', escala: +(h / 940).toFixed(3), espelhar: copia ? k % 2 === 1 : n > 1 && k === 1 && !x.ditos, profundidade: atras ? 0.8 : p.profundidade ?? 1, sombra: 'chao', acao, exagero: p.exagero, traco: p.traco ?? 0, inicio: +(k * 0.12).toFixed(2), som: k ? 'nenhum' : 'auto',
      entrada: anda ? { tipo: 'nenhuma' } : mola(p.entra ?? 'subir-desfoque', 0.6, { intensidade: 0.7 }), depois: a.depois ?? (anda && !p.passeia ? { em: chega, pose: a.pose, acao: 'falar' } : { em: null }), ...(anda && p.passeia ? { caminho: { tipo: 'passar', dx: acao === 'correr' ? 520 : 230, curva: 'linear' } } : anda ? { caminho: { tipo: 'fechar', dx: dir * 900, inicio: 0, duracao: chega, curva: 'linear' } } : {}) }); // as imagens de personagem olham para a direita, então ele chega pela esquerda
  }
}

/** Fundo da cena: a imagem de cenário, quando existe. Fica longe da câmera e aparece mais devagar. */
export function porCenario(x: Contexto, d: { desfoque?: number; profundidade?: number } = {}): boolean {
  x.limpar('cen'); if (!x.c.cenario) return false; x.item('cen', { tipo: 'imagem', nome: 'Cenário', arquivo: x.c.cenario, cobrir: true, x: 540, y: 960, profundidade: d.profundidade ?? 0.34, desfoque: d.desfoque ?? 0, sombra: 'nenhuma', som: 'nenhum', inicio: 0, entrada: { tipo: 'nenhuma' } }); return true;
}
/** Cenário desenhado pelo motor, em três distâncias, quando não há imagem de fundo. */
export function paisagem(x: Contexto, lugar: string, chao: number) {
  x.limpar('cen'); const S = x.sorte, mistura = (a: string, b: string, k: number) => { const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), p = h(x.cor(a)), q = h(x.cor(b)); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const f = (forma: string, px: number, py: number, w: number, h: number, cor: string, prof: number, d: Record<string, unknown> = {}) => x.item('cen', { tipo: 'forma', nome: 'Cenário', forma, x: px, y: py, largura: w, altura: h, cor, profundidade: prof, som: 'nenhum', inicio: 0, entrada: { tipo: 'nenhuma' }, ...d }), longe = mistura('extra1', 'papel', 0.45), perto = mistura('extra1', 'tinta', 0.12), l = x.i % 2 ? 1 : -1;
  if (lugar === 'escuro') return; f('sol', 540 + l * 330, 760, 250, 250, 'destaque', 0.25); [0, 1, 2].forEach((k) => f('nuvem', 150 + k * 380 + S(k) * 90, 720 + S(k + 4) * 260, 300 + S(k + 7) * 90, 130, mistura('papel', 'papel', 0) === x.cor(x.c.fundo) ? '#ffffff' : mistura('papel', 'extra1', 0.12), 0.3, { enfase: { tipo: 'flutuar', intensidade: 0.6, velocidade: 0.5 } }));
  if (lugar === 'cidade' || lugar === 'escola') for (let k = 0; k < 6; k++) { const h = 420 + S(k + 20) * 380; f('predio', 60 + k * 200, chao - h / 2 + 20, 178, h, k % 2 ? longe : mistura('extra2', 'papel', 0.35), 0.45); }
  else { f('morro', 220, chao - 150, 1100, 440, longe, 0.4); f('morro', 900, chao - 120, 980, 360, mistura('extra1', 'papel', 0.25), 0.5); }
  if (lugar === 'casa' || lugar === 'escola') f('casa', 540 + l * 300, chao - 190, 460, 470, lugar === 'escola' ? 'destaque' : mistura('extra2', 'papel', 0.3), 0.65); if (lugar !== 'cidade') [[-1, 0], [1, 1], [-1, 2]].slice(0, lugar === 'casa' ? 2 : 3).forEach(([s, k]) => f('arvore', 540 + s * l * (400 + k * 60), chao - 210 + k * 12, 270 + S(k + 30) * 70, 470, k % 2 ? perto : mistura('extra1', 'tinta', 0.02), 0.72));
  if (lugar === 'fantasia') [0, 1, 2, 3].forEach((k) => f('estrela', 120 + k * 270, 640 + S(k + 40) * 340, 64, 64, k % 2 ? 'destaque' : 'extra2', 0.35, { enfase: { tipo: 'pulsar', intensidade: 1.4 } }));
  f('quadrado', 540, chao + 380, 1700, 800, perto, 0.9);
}
/** Chão simples de cartoon: uma faixa de cor com a linha do horizonte. */
export function chaoLiso(x: Contexto, chao: number, cor: string) { x.limpar('cen'); x.item('cen', { tipo: 'forma', nome: 'Chão', forma: 'quadrado', x: 540, y: chao + 400, largura: 1700, altura: 860, cor, profundidade: 0.8, som: 'nenhum', inicio: 0, entrada: { tipo: 'nenhuma' } }); }

/** Põe tudo na ordem certa: fundo, personagens e produto, texto, efeitos. */
export function arrumar(x: Contexto, d: { textoAtras?: boolean } = {}) {
  const g = x.ids, frente = x.c.itens.filter((i) => /^e-(pap|per)-/.test(i.id)).map((i) => i.id), atores = g('ator'); x.c.ordem = [...g('cen'), ...g('fun'), 'forma', ...(d.textoAtras ? ['texto', 'etiqueta'] : []), ...g('voa'), ...g('mol'), ...g('vel'), 'imagem', ...atores.slice(1).reverse(), ...atores.slice(0, 1), ...g('fio'), ...g('cam'), ...g('eti'), ...frente, ...(d.textoAtras ? [] : ['texto']), ...g('efe')];
}

/** Soma um recurso de outro estilo por cima da cena pronta. */
export function juntar(x: Contexto, o: string) {
  const { c } = x, temAtor = x.ids('ator').length > 0, temProduto = x.ids('cam').length > 0;
  if (o === 'cenario' ? x.ids('cen').length : o === 'personagem' ? temAtor || !x.atores.length : o === 'produto' ? temProduto || !x.camadas.length : false) return;
  if (o === 'cenario') { if (!porCenario(x)) paisagem(x, 'natureza', 1560); c.camera = { ...c.camera, tipo: c.camera.tipo === 'nenhuma' ? 'aproximar' : c.camera.tipo, vida: 0.8, espalhar: 1.5 }; }
  if (o === 'personagem' && !temAtor && x.atores.length) { // o produto vai para um lado e o personagem para o outro
    if (temProduto) { for (const i of c.itens) if (/^e-(cam|eti|fio)-/.test(i.id)) i.x = Math.min(1480, i.x + 0); mudarProduto(x, 330, 460); } else if (c.imagem) Object.assign(c.imagem, { x: 330, escala: c.imagem.escala * 0.72 });
    porAtores(x, { chao: 1660, altura: temProduto || c.imagem ? 820 : 960, quantos: 1, exagero: 1, xs: [temProduto || c.imagem ? 800 : 540], acoes: ['apontar', 'comemorar', 'falar'] });
  }
  if (o === 'produto' && !temProduto && x.camadas.length) {
    const ats = c.itens.filter((i) => i.id.startsWith('e-ator')); ats.slice(1).forEach((i) => { c.itens = c.itens.filter((y) => y !== i); }); if (ats[0]) { ats[0].x = 290; ats[0].y = Math.min(1700, ats[0].y); ats[0].escala = Math.min(0.8, ats[0].escala); } if (c.imagem && !ats.length) c.partes.imagem.oculto = true;
    porProduto(x, { cx: ats.length ? 770 : 540, ...caber(x, 8, ats.length ? 440 : 560, 830, 1680), mov: 'desmontar', etiqueta: 'sem-etiqueta', lado: 1, quantas: 8, foco: false, em: 0.7 });
  }
  if (o === 'quadro-a-quadro') { c.cadencia = 'tres'; for (const i of c.itens) if (i.id.startsWith('e-ator')) i.traco = 1.2; }
  arrumar(x);
}
function mudarProduto(x: Contexto, cx: number, larg: number) { const n = x.ids('cam').length, op = x.opcoes; porProduto(x, { cx, ...caber(x, n || 8, larg, 830, 1680), mov: op.movimento && op.movimento !== 'variado' ? op.movimento : 'desmontar', etiqueta: 'sem-etiqueta', lado: 1, quantas: n || 8, foco: false }); }
