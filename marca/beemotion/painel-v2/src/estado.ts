import { create } from 'zustand';
import { CURVAS } from './dados'; import { ANIMACOES, desenho, padroes } from './estilos';
const ent = (tipo: string, atraso: number, dur = .55, curva = 'Suave') => ({ entra: tipo, atraso, dur, curva: [...CURVAS[curva]], intens: 1, enfase: 'Nenhuma', sai: 'Nenhuma' });
let n = 0; export const novoId = () => 'i' + (++n);
const T = (nome: string, txt: string, papel: 'd' | 'a' | 'e', x: number, y: number, w: number, tam: number, cor: string, a: any) => ({ id: novoId(), tipo: 'texto', nome, txt, papel, x, y, w, tam, cor, rot: 0, op: 1, ini: 0, fim: null as any, aparece: 'palavra', ...a });
const I = (img: string, nome: string, x: number, y: number, w: number, a: any) => ({ id: novoId(), tipo: 'imagem', nome, img, x, y, w, rot: 0, op: 1, trat: null as any, ini: 0, fim: null as any, ...a });
const F = (forma: string, nome: string, x: number, y: number, w: number, h: number, cor: string, a: any) => ({ id: novoId(), tipo: 'forma', nome, forma, x, y, w, h, cor, rot: 0, op: 1, ini: 0, fim: null as any, ...a });
export type Item = any; export type Cena = any;
const C = (id: string, nome: string, ini: number, dur: number, fundo: string, fala: string, trans: string, itens: Item[], camera = 'Aproximar') => ({ id, nome, ini, dur, fundo, fala, trans, itens, camera, forca: .4, grao: .5 });
export const cenas0: Cena[] = [
  C('c1', 'A cidade dorme', 0, 3.6, 'tinta', 'São quatro da manhã. A cidade dorme.', 'Rasgo', [
    F('circulo', 'Círculo', 540, 1330, 890, 890, 'destaque', ent('Crescer', .1, .7)), I('relogio', 'Despertador', 540, 1310, 720, { ...ent('Subir', .3, .7, 'Impulso'), enfase: 'Balançar' }),
    T('Etiqueta', '4h da manhã', 'e', 540, 330, 960, 36, 'papel', ent('Da esquerda', .1)), T('Frase', 'São quatro. A cidade', 'a', 540, 432, 960, 84, 'papel', ent('Subir', .25)), T('Destaque', 'dorme.', 'd', 540, 625, 960, 400, 'destaque', ent('Subir', .7, .6))]),
  C('c2', 'O padeiro, não', 3.6, 2.1, 'papel', 'O padeiro, não.', 'Deslizar', [
    F('quadrado', 'Quadrado', 600, 1330, 800, 760, 'destaque', ent('Crescer', .05)), I('rolo', 'Rolo de massa', 540, 1320, 980, ent('Da direita', .15, .6, 'Impulso')),
    T('Etiqueta', 'Padaria', 'e', 540, 330, 960, 36, 'tinta', ent('Da esquerda', .1)), T('Frase', 'O padeiro,', 'a', 540, 432, 960, 84, 'tinta', ent('Subir', .1)), T('Destaque', 'não.', 'd', 540, 700, 960, 420, 'destaque', ent('Cair', .35, .5, 'Impulso'))], 'Tremor'),
  C('c3', 'Farinha, água e tempo', 5.7, 2.9, 'destaque', 'Basta farinha, água e tempo.', 'Deslizar', [
    F('arco', 'Arco', 540, 1600, 780, 1000, 'tinta', ent('Subir', .05, .6)), I('trigo', 'Trigo', 560, 1560, 330, { ...ent('Subir', .25, .7), enfase: 'Balançar' }),
    T('Frase', 'Basta', 'a', 540, 432, 960, 84, 'tinta', ent('Subir', .1)), T('Destaque', 'farinha, água e tempo.', 'd', 540, 785, 960, 222, 'tinta', ent('Subir', .3, .5))]),
  C('c4', 'O forno já ruge', 8.6, 2.5, 'tinta', 'O forno já ruge.', 'Rasgo', [
    F('raios', 'Raios', 540, 1300, 1020, 1020, 'destaque', { ...ent('Girar', .15, .8), enfase: 'Pulsar' }), I('forno', 'Forno a lenha', 540, 1310, 820, ent('Subir', .1, .6, 'Impulso')),
    T('Frase', 'O forno já', 'a', 540, 432, 960, 84, 'papel', ent('Subir', .1)), T('Destaque', 'ruge.', 'd', 540, 655, 960, 420, 'destaque', ent('Crescer', .4, .5, 'Impulso'))]),
  C('c5', 'O pão sai quente', 11.1, 2.5, 'papel', 'E o pão sai quente.', 'Zoom', [
    F('arco', 'Arco', 540, 1380, 820, 900, 'destaque', ent('Subir', .05, .6)), I('pao', 'Pão', 540, 1340, 930, { ...ent('Subir', .2, .7, 'Impulso'), enfase: 'Respirar' }),
    T('Frase', 'E o pão sai', 'a', 540, 432, 960, 84, 'tinta', ent('Subir', .1)), T('Destaque', 'quente.', 'd', 540, 630, 960, 400, 'destaque', ent('Desfocar', .35, .6))], 'Afastar'),
  C('c6', 'A padaria das quatro', 13.6, 2.9, 'destaque', 'A padaria das quatro.', 'Corte', [
    F('raios', 'Raios', 540, 1370, 1000, 1000, 'papel', { ...ent('Girar', .1, .8), enfase: 'Pulsar' }), I('croissant', 'Croissant', 540, 1390, 860, ent('Crescer', .15, .7, 'Impulso')),
    T('Etiqueta', '@padariadasquatro', 'e', 540, 330, 960, 36, 'tinta', ent('Da esquerda', .1)), T('Frase', 'A padaria', 'a', 540, 432, 960, 84, 'tinta', ent('Subir', .1)), T('Destaque', 'das quatro', 'd', 540, 720, 960, 280, 'tinta', ent('Subir', .3))])];
export const total = (cs: Cena[]) => cs.reduce((a, c) => a + c.dur, 0);
const recalc = (cs: Cena[]) => { let t = 0; return cs.map(c => { const r = { ...c, ini: t }; t += c.dur; return r; }); };
export const useE = create<any>((set, get) => ({
  tela: 'criacao', busca: false, exportar: false,
  // criação
  projeto: 'novo', modoIdeia: 'ideia', ideia: '', objetivo: 'Ensinar', anim: 'explicativo-editorial', des: 'recorte-editorial', base: 'recorte-editorial', opc: padroes(ANIMACOES[0]), opd: {}, prontas: 0, pergunta: null,
  estilo: 'poster', trat: '', paleta: 'estilo', cores: ['#F2E6CF', '#17120E', '#E8481C', '#F4B860', '#7A2A14'], par: 'estilo', modo: 'palavra', legenda: false, formato: '9:16', dur: 30, mascote: 'nenhum', masDes: '', imagens: 'chatgpt', vozModo: 'biblioteca', voz: 'helena', favoritas: ['helena', 'renato'],
  falantes: [{ nome: 'Narração', voz: 'helena', cor: '#FFC61A' }], arroba: '', cta: 'Siga para ver o próximo', refs: [], refSel: null, logo: true,
  // estúdio
  cenas: cenas0, sel: cenas0[3].itens[3].id, t: 10.3, tocando: false, aba: 'item', bib: 'imagens', passado: [], futuro: [], segura: false, grade: false, zoom: 1, replay: 0,
  volumes: { voz: 1, trilha: .45, efeitos: .7 }, notas: [{ t: 7.2, x: .62, y: .8, txt: 'O trigo pode entrar um pouco antes da palavra "tempo".' }, { t: 12.4, x: .5, y: .33, txt: 'Deixar "quente" com vapor subindo atrás.' }], notar: false,
  set: (p: any) => set(p),
  marcar: () => set((s: any) => ({ passado: [...s.passado.slice(-40), s.cenas], futuro: [] })),
  desfazer: () => { const s = get(); if (!s.passado.length) return; set({ cenas: s.passado.at(-1), passado: s.passado.slice(0, -1), futuro: [s.cenas, ...s.futuro] }); },
  refazer: () => { const s = get(); if (!s.futuro.length) return; set({ cenas: s.futuro[0], futuro: s.futuro.slice(1), passado: [...s.passado, s.cenas] }); },
  item: (id: string, p: any) => set((s: any) => ({ cenas: s.cenas.map((c: Cena) => c.itens.some((i: Item) => i.id === id) ? { ...c, itens: c.itens.map((i: Item) => i.id === id ? { ...i, ...p } : i) } : c) })),
  cena: (id: string, p: any) => set((s: any) => ({ cenas: recalc(s.cenas.map((c: Cena) => c.id === id ? { ...c, ...p } : c)) })),
  todas: (p: any) => set((s: any) => ({ cenas: s.cenas.map((c: Cena) => ({ ...c, ...p })) })),
  todosItens: (tipo: string, p: any) => set((s: any) => ({ cenas: s.cenas.map((c: Cena) => ({ ...c, itens: c.itens.map((i: Item) => i.tipo === tipo ? { ...i, ...p } : i) })) })),
  por: (it: any) => { const s = get(); s.marcar(); const c = atual(get()); const novo = { id: novoId(), rot: 0, op: 1, ini: 0, fim: null, ...ent('Crescer', .1, .5, 'Impulso'), ...it }; set((s: any) => ({ sel: novo.id, aba: 'item', cenas: s.cenas.map((k: Cena) => k.id === c.id ? { ...k, itens: [...k.itens, novo] } : k) })); },
  tirar: (id: string) => { get().marcar(); set((s: any) => ({ sel: null, cenas: s.cenas.map((c: Cena) => ({ ...c, itens: c.itens.filter((i: Item) => i.id !== id) })) })); },
  dupItem: (id: string) => { const c = atual(get()), i = c.itens.find((x: Item) => x.id === id); if (i) get().por({ ...i, id: novoId(), x: i.x + 40, y: i.y + 40, nome: i.nome + ' 2' }); },
  dupCena: (id: string) => { get().marcar(); set((s: any) => { const k = s.cenas.findIndex((c: Cena) => c.id === id), c = s.cenas[k]; const d = { ...c, id: novoId(), itens: c.itens.map((i: Item) => ({ ...i, id: novoId() })) }; return { cenas: recalc([...s.cenas.slice(0, k + 1), d, ...s.cenas.slice(k + 1)]) }; }); },
  delCena: (id: string) => { if (get().cenas.length < 2) return; get().marcar(); set((s: any) => ({ sel: null, t: 0, cenas: recalc(s.cenas.filter((c: Cena) => c.id !== id)) })); },
}));
export const noTempo = (cs: Cena[], t: number) => cs.find(c => t >= c.ini && t < c.ini + c.dur) ?? cs[cs.length - 1];
export const atual = (s: any) => noTempo(s.cenas, s.t);
export const visual = (s: any) => ({ cores: s.cores, par: s.par, trat: s.trat, estilo: s.estilo, modo: s.modo, formato: s.formato });

/** Projetos da amostra: um começando do zero e outro com imagens já geradas, para ver o aviso de troca. */
export const PROJETOS: any = {
  novo: { nome: 'Vídeo novo', d: 'Nenhuma imagem gerada', p: { ideia: '', prontas: 0, dur: 30, arroba: '', objetivo: 'Ensinar' } },
  juros: { nome: 'Por que os juros sobem?', d: '8 imagens prontas', p: { ideia: 'Explicar em trinta segundos por que os juros sobem e o que isso muda para quem parcela no cartão. Tom de conversa, sem termo técnico.', prontas: 8, dur: 30, arroba: '@contaaberta', objetivo: 'Ensinar', anim: 'explicativo-editorial', des: 'recorte-editorial', base: 'recorte-editorial', opc: padroes(ANIMACOES[0]), opd: {}, mascote: 'nenhum' } } };
/** Quantas imagens prontas uma troca de desenho refaz. Tratamentos do motor não refazem nenhuma. */
export const refaz = (s: any, d: string) => desenho(d).motor || d === s.base ? 0 : s.prontas;
const poe = (d: string, s: any) => ({ des: d, base: desenho(d).motor ? s.base : d, opd: {} });
export function trocaDesenho(d: string) {
  const s = useE.getState(); if (d === s.des) return; const n = refaz(s, d);
  if (!n) return s.set(poe(d, s));
  s.set({ pergunta: { titulo: `Refazer ${n} imagens?`, txt: `Este vídeo já tem ${n} imagens em ${desenho(s.des).nome}. Trocar para ${desenho(d).nome} refaz as ${n} no seu ChatGPT. Movimento, texto e voz continuam iguais.`, de: s.des, para: d, ops: [[`Trocar e refazer ${n} imagens`, () => s.set({ ...poe(d, s), pergunta: null })]] } });
}
export function trocaAnimacao(id: string, extra: any = {}) {
  const s = useE.getState(), a = ANIMACOES.find(x => x.id === id); if (id === s.anim && !extra.des) return;
  const d = extra.des ?? a.desenhoPadrao, m = id === 'mascote-apresentador' ? { mascote: 'casquinha', masDes: '3d-fofo' } : s.anim === 'mascote-apresentador' && id !== s.anim ? { mascote: 'nenhum' } : {}, base = { anim: id, opc: { ...padroes(a), ...extra.opc }, ...m, pergunta: null }, n = refaz(s, d);
  if (!n) return s.set({ ...base, ...poe(d, s) });
  s.set({ pergunta: { titulo: `Trocar para ${a.nome}`, txt: `O movimento muda na hora. O desenho indicado para este estilo é ${desenho(d).nome}, e usar esse desenho refaz ${n} imagens prontas.`, de: s.des, para: d, ops: [[`Trocar e refazer ${n} imagens`, () => s.set({ ...base, ...poe(d, s) })], [`Trocar e manter ${desenho(s.des).nome}`, () => s.set({ ...base, des: s.des })]] } });
}
export function trocaOpcao(o: any, v: any) {
  const s = useE.getState(); if (s.opc[o.id] === v) return; const f = () => s.set({ opc: { ...s.opc, [o.id]: v }, pergunta: null });
  if (o.efeito === 'imediato' || !s.prontas) return f();
  s.set({ pergunta: o.efeito === 'novas-imagens' ? { titulo: `Refazer ${s.prontas} imagens?`, txt: `Mudar ${o.rotulo} para ${v} refaz as ${s.prontas} imagens prontas no seu ChatGPT.`, ops: [[`Mudar e refazer ${s.prontas} imagens`, f]] } : { titulo: 'Reescrever o roteiro?', txt: `Mudar ${o.rotulo} para ${v} pede um roteiro novo ao Claude. As imagens que não servirem ao texto novo são refeitas depois que você aprovar.`, ops: [['Mudar e reescrever', f]] } });
}
export function trocaAjuste(o: any, v: string) {
  const s = useE.getState(), f = () => s.set({ opd: { ...s.opd, [o.rotulo]: v }, pergunta: null }); if ((s.opd[o.rotulo] ?? o.valores[0]) === v) return;
  if (o.efeito === 'imediato' || !s.prontas) return f();
  s.set({ pergunta: { titulo: `Refazer ${s.prontas} imagens?`, txt: `Mudar ${o.rotulo} para ${v} refaz as ${s.prontas} imagens prontas no seu ChatGPT.`, ops: [[`Mudar e refazer ${s.prontas} imagens`, f]] } });
}
