// Texto dos itens livres e da legenda. Coordenadas locais: 0,0 é o centro da caixa.
import { Container, Graphics } from 'pixi.js';
import { contraste, type Fonte } from '../nucleo/catalogo'; import { curvaDe, limitar, sorteio, type AgendaItem } from '../nucleo/tempo';
import { css } from './fontes'; import { movimentar, type Mov } from './movimento'; import type { Motor, Peca } from './motor'; import type { Item } from '../nucleo/receita';
export type Cfg = { modo: Item['modo']; texto: string; fonte: Fonte; tamanho: number; largura: number; alinhar: Item['alinhar']; cor: string; forte: string; fundo: string | null; colagem: boolean; sem: number; corPapel: string | null; corNoPapel: string; atraso: number };
type Linha = { texto: string; tam: number; w: number };

export function montarTexto(motor: Motor, no: Container, o: Cfg, ag: AgendaItem, mov: Mov) {
  const g = document.createElement('canvas').getContext('2d')!, maius = (t: string) => (o.fonte.caixaAlta ? t.toLocaleUpperCase('pt-BR') : t), F = (t: number) => css(o.fonte, t), larg = (t: string, tam: number) => { g.font = F(100); return (g.measureText(t).width * tam) / 100; };
  const papel = o.fundo ?? o.corPapel, corTexto = o.corPapel && !o.fundo ? o.corNoPapel : o.cor, tira = !!papel && o.colagem, folga = tira ? 1.42 : Math.max(1.04, o.fonte.altura * 1.12);
  const quebrar = (t: string): Linha[] => { // quebra na largura; palavra maior que a caixa encolhe o texto
    const partes = t.split('\n').map((l) => l.trim().split(/\s+/).filter(Boolean)).filter((l) => l.length); if (!partes.length) return []; const util = o.largura - (papel ? o.tamanho * 0.5 : 0), maior = Math.max(...partes.flat().map((w) => larg(w, o.tamanho))), tam = Math.max(8, Math.floor(o.tamanho * Math.min(1, util / maior))), ls: string[] = [];
    if (o.modo === 'gigante') return partes.flatMap((ws) => motor.emLinhas(ws)).map((texto) => { const k = Math.floor(Math.min(o.tamanho * 3, util / (larg(texto, 100) / 100))); return { texto, tam: k, w: larg(texto, k) }; });
    for (const ws of partes) { let a = ''; for (const w of ws) { const b = a ? a + ' ' + w : w; if (a && larg(b, tam) > util) { ls.push(a); a = w; } else a = b; } ls.push(a); } return ls.map((texto) => ({ texto, tam, w: larg(texto, tam) }));
  };
  const curta = (t: string): Linha[] => { let ls = quebrar(t); for (let k = 0.92; ls.length > 2 && k > 0.45; k -= 0.08) { const cheia = o.tamanho; o.tamanho = Math.round(cheia * k); ls = quebrar(t); o.tamanho = cheia; } return ls; }; // legenda fica em até duas linhas
  const pecas: Peca[] = [], x0 = (w: number) => (o.alinhar === 'centro' ? -w / 2 : o.alinhar === 'esquerda' ? -o.largura / 2 + (papel ? o.tamanho * 0.25 : 0) : o.largura / 2 - w - (papel ? o.tamanho * 0.25 : 0));
  const area = (ls: Linha[]) => { const h = ls.reduce((a, l) => a + l.tam * folga, 0), w = Math.max(0, ...ls.map((l) => l.w)); return { h, w, cx: x0(w) + w / 2 }; };
  const placa = (w: number, h: number, cx: number, cy: number, tam: number, fase: number) => { // fundo do texto
    if (tira) return motor.papel('tira', w, h, papel!, o.sem + fase); const c = new Container(); c.addChild(new Graphics().roundRect(-w / 2, -h / 2, w, h, Math.min(h / 2, tam * 0.28)).fill(papel!)); return c;
  };
  if (o.modo === 'legenda') {
    const grupos = ag.grupos.map((gr) => { const t = gr.palavras.map((p) => maius(p.texto)), ls = curta(t.join(' ')), a = area(ls), c = new Container(); no.addChild(c); c.visible = false; let y = -a.h / 2, n = 0; if (papel) { const P = placa(a.w + o.tamanho * 0.7, a.h + o.tamanho * 0.3, 0, 0, o.tamanho, ag.grupos.indexOf(gr)); P.position.set(a.cx, 0); c.addChild(P); }
      const ps = ls.flatMap((l) => { const base = y + l.tam * (folga / 2 + 0.34); y += l.tam * folga; let x = x0(l.w); return l.texto.split(' ').map((w) => { const pc = motor.peca(w, F(l.tam), l.tam, x, base, corTexto, gr.palavras[n]?.t ?? gr.de, n); n++; x += larg(w + ' ', l.tam); pc.no.position.set(pc.x, pc.y); if (!papel) { pc.camadas[1].tint = contraste(corTexto, '#000000') > 6 ? 0x000000 : 0xffffff; pc.camadas[1].alpha = 0.75; pc.no.setChildIndex(pc.camadas[1], 0); } else pc.camadas[1].visible = false; pc.camadas[2].visible = false; c.addChild(pc.no); return pc; }); });
      return { gr, c, ps, a }; });
    const w = Math.max(100, ...grupos.map((x) => x.a.w)), h = Math.max(o.tamanho, ...grupos.map((x) => x.a.h)), curva = curvaDe(mov);
    return { cx: x0(w) + w / 2, cy: 0, w, h, atualizar: (tl: number) => { for (const x of grupos) { x.c.visible = tl >= x.gr.de - 1e-6 && tl < x.gr.ate - 1e-6; if (!x.c.visible) continue; const e = mov.tipo === 'nenhuma' ? 1 : curva(limitar((tl - x.gr.de) / Math.min(0.22, mov.duracao))); x.c.scale.set(0.8 + 0.2 * e); x.c.alpha = limitar((tl - x.gr.de) * 14 + 0.3); let atual = 0; x.ps.forEach((p, i) => { if (tl >= p.t - 1e-6) atual = i; }); x.ps.forEach((p, i) => { p.camadas[0].tint = i === atual ? o.forte : corTexto; p.no.scale.set(i === atual ? 1.06 : 1); }); } } };
  }
  const ls = quebrar(maius(o.texto)), a = area(ls); let y = -a.h / 2, wi = 0, n = 0; const bloco = o.modo === 'bloco', t = (i: number) => ag.t[i] ?? ag.t0;
  if (papel && !tira && ls.length) { const P = placa(a.w + o.tamanho * 0.9, a.h + o.tamanho * 0.36, 0, 0, o.tamanho, 0); no.addChild(P); pecas.push({ no: P, camadas: [], x: a.cx, y: 0, t: ag.t0, fase: 0 }); }
  ls.forEach((l, j) => {
    const base = y + l.tam * (folga / 2 + 0.34), meio = y + (l.tam * folga) / 2, ini = x0(l.w); y += l.tam * folga; let x = ini; const letras: { no: Container; t: number }[] = [], ps: Peca[] = [], t1 = t(wi);
    for (const w of l.texto.split(' ')) { const tw = t(wi++); if ((o.modo === 'letra' || o.modo === 'gigante') && !tira) [...w].forEach((ch, k) => ps.push(motor.peca(ch, F(l.tam), l.tam, x + larg(w.slice(0, k) + ch, l.tam) - larg(ch, l.tam), base, corTexto, tw + Math.min(k * ag.passoLetra, 0.4), n++))); else ps.push(motor.peca(w, F(l.tam), l.tam, x, base, corTexto, tw, bloco ? 0 : n++)); x += larg(w + ' ', l.tam); }
    if (tira) { const P = placa(l.w + l.tam * 0.5, l.tam * 1.36, 0, 0, l.tam, 20 + j), cx = ini + l.w / 2; for (const p of ps) { p.no.position.set(p.x - cx, p.y - meio); p.camadas.slice(1).forEach((s) => (s.visible = false)); P.addChild(p.no); letras.push({ no: p.no, t: p === ps[0] ? -9 : p.t }); } (P as any).letras = letras; no.addChild(P); pecas.push({ no: P, camadas: [], x: cx, y: meio, t: t1, fase: bloco ? 0 : j, giro: (sorteio(o.sem * 7 + j * 31)() - 0.5) * Math.min(0.07, 30 / l.w) }); }
    else for (const p of ps) { no.addChild(p.no); pecas.push(p); }
  });
  if (bloco) pecas.forEach((p) => (p.centro = [a.cx, 0])); const curva = curvaDe(mov), esc = Math.min(1.4, Math.max(0.5, o.tamanho / 160));
  return { cx: a.cx, cy: 0, w: Math.max(40, a.w), h: Math.max(40, a.h), atualizar: (tl: number) => pecas.forEach((p) => movimentar(p, tl, esc, mov, curva, o.sem)) };
}
