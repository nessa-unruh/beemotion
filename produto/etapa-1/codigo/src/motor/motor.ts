// Motor: desenhar(t) monta o quadro inteiro só a partir da receita e do tempo. Não existe relógio aqui dentro.
import { autoDetectRenderer, Container, Sprite, Texture, Graphics, Mesh, MeshGeometry, Shader, GlProgram, RenderTexture, ImageSource, Matrix, type WebGLRenderer } from 'pixi.js';
import type { Cena, Receita } from './receita';
import { agenda, CURVAS, limitar, linhaDoTempo, sorteio, suave } from './tempo';
import { composicao, nv12, tratamento } from './shaders';
import { css, PARES } from './fontes';

const L = 1080, A = 1920, LADO = 1000, MARGEM = 60, LARG_TEXTO = L - MARGEM * 2;
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return new Float32Array([(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]); };
export const luminancia = (h: string) => { const [r, g, b] = [...rgb(h)].map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contraste = (a: string, b: string) => { const x = luminancia(a), y = luminancia(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

type Glifo = { nitido: Texture; medio: Texture; forte: Texture; larg: number };
type Peca = { no: Container; camadas: Sprite[]; x: number; y: number; t: number; fase: number };
type Montada = {
  chave: string; cena: Cena; raiz: Container; planos: { no: Container; k: number }[]; linha: Peca[]; titulo: Peca[];
  forma?: Container; raios?: Container; imagem?: { no: Container; tex: RenderTexture }; fio: Graphics; etiqueta: Sprite; fantasma?: Sprite;
  particulas: { s: Sprite; a: number; b: number; c: number; d: number }[]; atualizar: (tl: number) => void;
};

export class Motor {
  render!: WebGLRenderer; receita!: Receita; tl!: ReturnType<typeof linhaDoTempo>;
  private cenas = new Map<string, Montada>(); private glifos = new Map<string, Glifo>(); private imagens: Record<string, Texture> = {};
  private quad = new MeshGeometry({ positions: new Float32Array([0, 0, L, 0, L, A, 0, A]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
  private quadImg = new MeshGeometry({ positions: new Float32Array([0, 0, LADO, 0, LADO, LADO, 0, LADO]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
  private rtA!: RenderTexture; private rtB!: RenderTexture; private final!: Mesh<any, any>; private u: any; private bolha!: Texture;

  /** escala 1 = 1080x1920. A prévia usa escala menor, com a mesma geometria. */
  static async criar(canvas: HTMLCanvasElement, escala: number, imagens: Record<string, HTMLImageElement | ImageBitmap>) {
    const m = new Motor();
    m.render = (await autoDetectRenderer({ preference: 'webgl', canvas, width: L, height: A, resolution: escala, antialias: false, preserveDrawingBuffer: true, backgroundAlpha: 1, clearBeforeRender: true } as any)) as WebGLRenderer;
    const alvo = () => RenderTexture.create({ width: L, height: A, resolution: escala, antialias: true });
    m.rtA = alvo(); m.rtB = alvo();
    for (const [n, img] of Object.entries(imagens)) m.imagens[n] = new Texture({ source: new ImageSource({ resource: img as any, autoGenerateMipmaps: false }) });
    m.final = new Mesh({ geometry: m.quad, shader: new Shader({ glProgram: GlProgram.from({ vertex: composicao.vert, fragment: composicao.frag }), resources: {
      uA: m.rtA.source, uB: m.rtB.source,
      u: { uTipo: { value: 0, type: 'i32' }, uQuadro: { value: 0, type: 'i32' }, uSem: { value: 1, type: 'i32' }, uP: { value: 0, type: 'f32' }, uVel: { value: 0, type: 'f32' }, uGrao: { value: 0, type: 'f32' }, uCentro: { value: new Float32Array([540, 1100]), type: 'vec2<f32>' }, uBorda: { value: new Float32Array(3), type: 'vec3<f32>' } },
    } }) as any });
    m.u = m.final.shader!.resources.u.uniforms;
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.4, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); m.bolha = Texture.from(c, true);
    return m;
  }

  definirReceita(r: Receita) {
    this.receita = r; this.tl = linhaDoTempo(r);
    const vivas = new Set<string>();
    for (const { cena } of this.tl.itens) vivas.add(cena.id);
    for (const [id, m] of this.cenas) if (!vivas.has(id)) { this.soltar(m); this.cenas.delete(id); }
  }
  /** Monta a cena só quando ela vai aparecer: mexer em algo do vídeo inteiro refaz primeiro a cena que está na tela. */
  private obter(i: number): Montada {
    const { cena } = this.tl.itens[i], r = this.receita, chave = JSON.stringify([cena, r.paleta, r.fontes, r.semente, i]), velha = this.cenas.get(cena.id);
    if (velha?.chave === chave) return velha;
    const nova = this.montar(cena, i, chave, velha); this.cenas.set(cena.id, nova); if (velha) this.soltar(velha, nova); return nova;
  }
  preparar() { this.tl.itens.forEach((_, i) => this.obter(i)); }
  private soltar(m: Montada, nova?: Montada) { if (m.imagem && m.imagem.tex !== nova?.imagem?.tex) m.imagem.tex.destroy(true); m.raiz.destroy({ children: true }); }

  // ---------- texto ----------
  private glifo(txt: string, fonte: string, tam: number): Glifo {
    const k = `${fonte}|${tam}|${txt}`; const pronto = this.glifos.get(k); if (pronto) return pronto;
    const pad = Math.ceil(tam * 0.4), c = document.createElement('canvas'), g = c.getContext('2d')!;
    g.font = fonte; const larg = g.measureText(txt).width;
    c.width = Math.ceil(larg + pad * 2); c.height = Math.ceil(tam * 1.5 + pad * 2);
    g.font = fonte; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(txt, pad, pad + tam * 1.05);
    const borrar = (sigma: number) => { // gaussiana própria: igual em qualquer navegador
      const f = Math.max(1, Math.round(sigma / 3)), w = Math.ceil(c.width / f), h = Math.ceil(c.height / f), d = document.createElement('canvas'); d.width = w; d.height = h; const q = d.getContext('2d', { willReadFrequently: true })!;
      q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, c.width / f, c.height / f); const im = q.getImageData(0, 0, w, h), s = sigma / f, R = Math.ceil(s * 2.6), kz = Array.from({ length: R * 2 + 1 }, (_, i) => Math.exp(-((i - R) ** 2) / (2 * s * s))), soma = kz.reduce((a, b) => a + b);
      let a = new Float32Array(w * h), b = new Float32Array(w * h); for (let i = 0; i < w * h; i++) a[i] = im.data[i * 4 + 3];
      for (const [dx, dy] of [[1, 0], [0, 1]]) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -R; i <= R; i++) { const X = x + i * dx, Y = y + i * dy; if (X >= 0 && Y >= 0 && X < w && Y < h) v += a[Y * w + X] * kz[i + R]; } b[y * w + x] = v / soma; } [a, b] = [b, a]; }
      for (let i = 0; i < w * h; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = a[i]; } q.putImageData(im, 0, 0);
      return Texture.from(d, true);
    };
    const nit = new Texture({ source: new ImageSource({ resource: c, autoGenerateMipmaps: true }) });
    const gl = { nitido: nit, medio: borrar(Math.max(3, tam * 0.035)), forte: borrar(Math.max(6, tam * 0.1)), larg }; this.glifos.set(k, gl); return gl;
  }
  private peca(txt: string, fonte: string, tam: number, x: number, base: number, cor: string, t: number, fase: number): Peca {
    const g = this.glifo(txt, fonte, tam), pad = Math.ceil(tam * 0.4), W = Math.ceil(g.larg + pad * 2), H = Math.ceil(tam * 1.5 + pad * 2), no = new Container();
    const px = pad + g.larg / 2, py = pad + tam * 0.7; // gira e cresce em torno do centro da letra
    const camadas = [g.nitido, g.medio, g.forte].map((tex) => { const s = new Sprite(tex); s.setSize(W, H); s.position.set(-px, -py); s.tint = cor; no.addChild(s); return s; });
    return { no, camadas, x: x + g.larg / 2, y: base - tam * 0.35, t, fase };
  }
  /** Quebra em até 3 linhas e escolhe a que permite a letra maior dentro da largura e da altura. */
  private ajustar(txt: string, familia: (t: number) => string, altLinha: number, maxAlt: number, maxTam: number) {
    const g = document.createElement('canvas').getContext('2d')!; g.font = familia(100); const w = (s: string) => g.measureText(s).width / 100; const ps = txt.split(/\s+/);
    let melhor = { tam: 0, linhas: [txt] };
    const tentar = (linhas: string[]) => { const tam = Math.min(maxTam, LARG_TEXTO / Math.max(...linhas.map(w)), maxAlt / (linhas.length * altLinha)); if (tam > melhor.tam * 1.02) melhor = { tam, linhas }; };
    tentar([txt]);
    for (let i = 1; i < ps.length; i++) { tentar([ps.slice(0, i).join(' '), ps.slice(i).join(' ')]); for (let j = i + 1; j < ps.length; j++) tentar([ps.slice(0, i).join(' '), ps.slice(i, j).join(' '), ps.slice(j).join(' ')]); }
    return { tam: Math.floor(melhor.tam), linhas: melhor.linhas };
  }

  // ---------- imagem ----------
  private tratar(c: Cena): RenderTexture {
    const im = c.imagem!, p = this.receita.paleta, tex = this.imagens[im.arquivo]; if (!tex) throw new Error(`Imagem ausente: ${im.arquivo}`);
    const rt = RenderTexture.create({ width: LADO, height: LADO, resolution: 1, autoGenerateMipmaps: true } as any);
    const sh = new Shader({ glProgram: GlProgram.from({ vertex: tratamento.vert, fragment: tratamento.frag }), resources: { uImg: tex.source, u: {
      uModo: { value: ['foto-grao', 'halftone', 'cor-chapada'].indexOf(im.tratamento), type: 'i32' }, uSem: { value: this.receita.semente, type: 'i32' }, uPonto: { value: im.ponto, type: 'f32' }, uContorno: { value: im.contorno, type: 'f32' }, uChave: { value: im.fundoVerde, type: 'f32' }, uLado: { value: LADO, type: 'f32' },
      uTinta: { value: rgb(p.tinta), type: 'vec3<f32>' }, uPapel: { value: rgb(p.papel), type: 'vec3<f32>' }, uDest: { value: rgb(p.destaque), type: 'vec3<f32>' } } } });
    const m = new Mesh({ geometry: this.quadImg, shader: sh as any }); this.render.render({ container: m, target: rt, clear: true, clearColor: [0, 0, 0, 0] }); rt.source.updateMipmaps(); m.destroy(); return rt;
  }

  // ---------- montagem da cena ----------
  private montar(c: Cena, indice: number, chave: string, velha?: Montada): Montada {
    const { paleta: p, fontes } = this.receita, par = PARES[fontes], ag = agenda(c), rnd = sorteio(this.receita.semente * 101 + indice * 977);
    const corFundo = p[c.fundo], legivel = [p.papel, p.tinta].sort((a, b) => contraste(b, corFundo) - contraste(a, corFundo))[0];
    const corTitulo = c.fundo !== 'destaque' && contraste(p.destaque, corFundo) >= 3 ? p.destaque : legivel;
    const raiz = new Container(); raiz.addChild(new Graphics().rect(0, 0, L, A).fill(corFundo));
    const plano = (k: number) => { const no = new Container(); no.pivot.set(L / 2, A / 2); no.position.set(L / 2, A / 2); raiz.addChild(no); return { no, k }; };
    const pf = plano(0.35), pForma = plano(0.65), pImg = plano(1), pPart = plano(1.25), pTxt = plano(0.12);
    const M: Montada = { chave, cena: c, raiz, planos: [pf, pForma, pImg, pPart, pTxt], linha: [], titulo: [], fio: new Graphics(), etiqueta: new Sprite(), particulas: [], atualizar: () => {} };
    const ix = c.imagem?.x ?? 540, iy = c.imagem?.y ?? 1150;

    if (c.fantasma.trim()) { // palavra gigante ao fundo
      const f = (t: number) => css(par.titulo, t), g = document.createElement('canvas').getContext('2d')!; g.font = f(100); const txt = par.titulo.caixaAlta ? c.fantasma.toLocaleUpperCase('pt-BR') : c.fantasma;
      const tam = Math.min(1100, Math.floor(1180 / (g.measureText(txt).width / 100))); const gl = this.glifo(txt, f(tam), tam), pad = Math.ceil(tam * 0.4);
      const s = new Sprite(gl.nitido); s.setSize(Math.ceil(gl.larg + pad * 2), Math.ceil(tam * 1.5 + pad * 2)); s.anchor.set(0.5, (pad + tam * 1.05) / (tam * 1.5 + pad * 2)); s.position.set(L / 2, 1860); s.tint = legivel; s.alpha = 0.1; pf.no.addChild(s); M.fantasma = s;
    }
    if (c.forma.tipo !== 'nenhuma') {
      const f = new Container(), R = c.forma.tamanho / 2, cor = p[c.forma.cor], g = new Graphics();
      if (c.forma.tipo === 'circulo') g.circle(0, 0, R); else if (c.forma.tipo === 'quadrado') g.rect(-R, -R, R * 2, R * 2); else if (c.forma.tipo === 'arco') g.moveTo(-R, R * 1.15).lineTo(-R, 0).arc(0, 0, R, Math.PI, 0).lineTo(R, R * 1.15).closePath(); else g.circle(0, 0, R * 0.68);
      g.fill(cor); f.addChild(g);
      if (c.forma.tipo === 'raios') { const r = new Graphics(); for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, w = 0.055, r1 = R * 0.76, r2 = R * (i % 2 ? 1 : 1.16); r.poly([Math.cos(a - w) * r1, Math.sin(a - w) * r1, Math.cos(a - w * 0.8) * r2, Math.sin(a - w * 0.8) * r2, Math.cos(a + w * 0.8) * r2, Math.sin(a + w * 0.8) * r2, Math.cos(a + w) * r1, Math.sin(a + w) * r1]); } r.fill(cor); f.addChild(r); M.raios = r; }
      f.position.set(ix + c.forma.dx, iy + c.forma.dy); pForma.no.addChild(f); M.forma = f;
    }
    if (c.imagem) {
      const base = (x: Cena, pal: any) => JSON.stringify([x.imagem!.arquivo, x.imagem!.tratamento, x.imagem!.ponto, x.imagem!.contorno, x.imagem!.fundoVerde, pal]);
      const igual = velha?.imagem && base(velha.cena, JSON.parse(velha.chave)[1]) === base(c, p); const tex = igual ? velha!.imagem!.tex : this.tratar(c);
      const no = new Container(); const som = new Sprite(tex); som.anchor.set(0.5); som.tint = 0; som.alpha = 0.26; som.position.set(20, 26); const s = new Sprite(tex); s.anchor.set(0.5); no.addChild(som, s); pImg.no.addChild(no); M.imagem = { no, tex };
    }
    // texto
    const fl = (t: number) => css(par.texto, t), ft = (t: number) => css(par.titulo, t); let y = c.texto.y;
    const medir = document.createElement('canvas').getContext('2d')!;
    if (ag.palavras.length) {
      const frase = ag.palavras.join(' '); medir.font = fl(100); const tam = Math.floor(Math.min(92 * c.texto.tamanho, LARG_TEXTO / (medir.measureText(frase).width / 100))); medir.font = fl(tam); y += tam; let antes = '';
      ag.palavras.forEach((w, i) => { const pc = this.peca(w, fl(tam), tam, MARGEM + medir.measureText(antes).width, y, legivel, ag.tPalavras[i], i); pTxt.no.addChild(pc.no); M.linha.push(pc); antes += w + ' '; }); y += tam * 0.24;
    }
    if (c.texto.destaque.trim()) {
      const bruto = c.texto.destaque.trim(), txt = par.titulo.caixaAlta ? bruto.toLocaleUpperCase('pt-BR') : bruto; const { tam, linhas } = this.ajustar(txt, ft, par.titulo.altura, c.texto.alturaMax * c.texto.tamanho, 430 * c.texto.tamanho); medir.font = ft(tam); let n = 0, base = y;
      const subida = (l: string) => medir.measureText(l).actualBoundingBoxAscent; // acento não encosta na linha de cima
      linhas.forEach((ln, j) => { base = j ? base + Math.max(tam * par.titulo.altura, subida(ln) + tam * 0.05) : y + Math.max(tam * 0.8, subida(ln) + tam * 0.03); let antes = ''; for (const ch of ln) { if (ch !== ' ') { const x = MARGEM + medir.measureText(antes + ch).width - medir.measureText(ch).width; const pc = this.peca(ch, ft(tam), tam, x, base, corTitulo, ag.tDestaque + n * ag.passoLetra, n); pTxt.no.addChild(pc.no); M.titulo.push(pc); n++; } antes += ch; } });
    }
    // etiqueta e fio, sempre na área segura do topo
    if (c.etiqueta.trim()) { const g = this.glifo(c.etiqueta, css(par.texto, 44), 44), pad = 14; const s = new Sprite(g.nitido); s.setSize(Math.ceil(g.larg + pad * 2), Math.ceil(44 * 1.5 + pad * 2)); s.position.set(MARGEM - pad, 342 - 44 * 1.05 - pad + 10); s.tint = legivel; pTxt.no.addChild(s); M.etiqueta = s; const x0 = MARGEM + g.larg + 24; M.fio.rect(0, 0, L - MARGEM - x0, 3).fill(legivel); M.fio.position.set(x0, 337); } else { M.fio.rect(0, 0, LARG_TEXTO, 3).fill(legivel); M.fio.position.set(MARGEM, 337); }
    pTxt.no.addChild(M.fio);
    // partículas com semente
    const qtd = { nenhuma: 0, vapor: 26, brasas: 46, farinha: 70 }[c.particulas];
    for (let i = 0; i < qtd; i++) { const s = new Sprite(this.bolha); s.anchor.set(0.5); s.tint = c.particulas === 'brasas' ? p.destaque : c.fundo === 'papel' && c.particulas === 'vapor' ? '#ffffff' : c.fundo === 'papel' ? p.tinta : '#ffffff'; pPart.no.addChild(s); M.particulas.push({ s, a: rnd(), b: rnd(), c: rnd(), d: rnd() }); }

    const curva = CURVAS[c.movimento.curva], I = c.movimento.intensidade, semC = this.receita.semente;
    const entrar = (pc: Peca, tl: number, escala: number) => {
      const bruto = limitar((tl - pc.t) / ag.entrada), e = curva(bruto), f = 1 - e; pc.no.visible = bruto > 0; if (!pc.no.visible) return;
      let dx = 0, dy = 0, s = 1, r = 0, borrao = 0; const lado = pc.fase % 2 ? 1 : -1;
      switch (c.movimento.entrada) {
        case 'subir-desfoque': dy = 150 * f * I * escala; borrao = f * Math.min(1, I * 1.2); break;
        case 'impacto': s = 1 + 1.1 * f * I; borrao = f * 0.6 * Math.min(1, I); break;
        case 'girar-queda': dy = -190 * f * I * escala; r = lado * 0.6 * f * I; break;
        case 'deslizar': dx = -380 * f * I * escala; borrao = f * 0.35 * Math.min(1, I); break;
      }
      pc.no.position.set(pc.x + dx, pc.y + dy); pc.no.scale.set(Math.max(0, s)); pc.no.rotation = r;
      const b = limitar(borrao) * 2, vis = limitar(bruto * 5); pc.camadas[0].alpha = vis * limitar(1 - b); pc.camadas[1].alpha = vis * (1 - Math.min(1, Math.abs(b - 1))); pc.camadas[2].alpha = vis * limitar(b - 1);
    };
    const tremor = (x: number, s: number) => { const i = Math.floor(x), f = suave(x - i), v = (k: number) => sorteio(semC * 31 + k * 7919 + s * 104729)() * 2 - 1; return v(i) + (v(i + 1) - v(i)) * f; };

    M.atualizar = (tl) => {
      const q = limitar(tl / c.duracao, 0, 1.3); let z = 1, cx = 0, cy = 0, cr = 0; const ci = c.camera.intensidade;
      if (c.camera.tipo === 'aproximar') z = 1 + 0.14 * ci * q; else if (c.camera.tipo === 'afastar') z = 1 + 0.14 * ci * (1 - q); else if (c.camera.tipo === 'deslocar') { cx = (0.5 - q) * 150 * ci; z = 1 + 0.03 * ci; } else if (c.camera.tipo === 'tremor') { cx = tremor(tl * 9, 1) * 13 * ci; cy = tremor(tl * 9, 2) * 13 * ci; cr = tremor(tl * 7, 3) * 0.011 * ci; z = 1 + 0.02 * ci; }
      for (const { no, k } of M.planos) { no.scale.set(1 + (z - 1) * k); no.position.set(L / 2 + cx * k, A / 2 + cy * k); no.rotation = cr * k; }
      M.linha.forEach((x) => entrar(x, tl, 0.6)); M.titulo.forEach((x) => entrar(x, tl, 1));
      const eF = curva(limitar((tl - ag.tForma) / (ag.entrada * 1.1))); if (M.forma) { M.forma.scale.set(Math.max(0, 1 - (1 - eF) * Math.min(1, 0.4 + I * 0.6))); M.forma.alpha = limitar((tl - ag.tForma) * 12); } if (M.raios) M.raios.rotation = tl * 0.22;
      if (M.imagem && c.imagem) {
        const b = limitar((tl - ag.tImagem) / (ag.entrada * 1.2)), e = curva(b), f = 1 - e, n = M.imagem.no; n.visible = b > 0; let dx = 0, dy = 0, s = 1, r = 0;
        switch (c.movimento.entrada) { case 'subir-desfoque': dy = 900 * f * I; r = 0.12 * f * I; break; case 'impacto': s = 1 + 0.9 * f * I; r = -0.1 * f * I; break; case 'girar-queda': dy = -1300 * f * I; r = -0.9 * f * I; break; case 'deslizar': dx = 1000 * f * I; break; }
        n.alpha = limitar(b * 7); n.position.set(c.imagem.x + dx, c.imagem.y + dy); n.scale.set(Math.max(0, c.imagem.escala * 0.95 * s)); n.rotation = (c.imagem.rotacao * Math.PI) / 180 + r + Math.sin(tl * 1.5 + indice) * 0.012;
      }
      if (M.fantasma) M.fantasma.x = L / 2 + (0.5 - q) * 90;
      const ef = CURVAS['expo.out'](limitar((tl - ag.tForma) / 0.7)); M.fio.scale.x = ef; M.etiqueta.alpha = ef;
      for (const k of M.particulas) {
        if (c.particulas === 'vapor') { const vida = (tl * (0.3 + k.a * 0.15) + k.b) % 1; k.s.position.set(ix + (k.c - 0.5) * 480 + Math.sin(vida * 5 + k.d * 6) * 42, iy - 130 - vida * 480); const t = 90 + vida * 230; k.s.setSize(t, t * 1.35); k.s.alpha = Math.sin(vida * Math.PI) * 0.17 * limitar((tl - ag.tImagem) * 3); }
        else if (c.particulas === 'brasas') { const vida = (tl * (0.35 + k.a * 0.35) + k.b) % 1; k.s.position.set(ix + (k.c - 0.5) * 420 + Math.sin(vida * 7 + k.d * 6) * 95 * vida, iy + 90 - vida * 1000); const t = (12 + k.d * 20) * (1 - vida * 0.6); k.s.setSize(t, t); k.s.alpha = limitar((1 - vida) * 1.6) * limitar(tl * 3); }
        else { k.s.position.set((k.a * 1200 + tl * (k.c - 0.5) * 120 + 1200) % 1200 - 60, (k.b * 2000 + tl * (50 + k.c * 110)) % 2000 - 40); const t = 7 + k.d * 17; k.s.setSize(t, t); k.s.alpha = 0.25 + k.c * 0.5; }
      }
    };
    return M;
  }

  // ---------- quadro ----------
  quadroDe(t: number) { return limitar(Math.floor(t * this.receita.formato.fps + 1e-6), 0, this.tl.quadros - 1); }
  desenhar(t: number) { this.desenharQuadro(this.quadroDe(t)); }
  /** Quadro em NV12 pronto para o codificador. Só em escala 1. A conversão é nossa para a cor não depender do navegador. */
  private y?: { rgb: RenderTexture; yuv: RenderTexture; no: Mesh<any, any> };
  quadroNV12(n: number): Uint8Array {
    if (!this.y) { const rgb = RenderTexture.create({ width: L, height: A, resolution: 1 }), yuv = RenderTexture.create({ width: L / 4, height: A * 1.5, resolution: 1 }); const g = new MeshGeometry({ positions: new Float32Array([0, 0, 270, 0, 270, 2880, 0, 2880]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) }); const no = new Mesh({ geometry: g, shader: new Shader({ glProgram: GlProgram.from({ vertex: nv12.vert, fragment: nv12.frag }), resources: { uRGB: rgb.source } }) as any }); no.state.blend = false; this.y = { rgb, yuv, no }; }
    this.desenharQuadro(n, this.y.rgb); this.render.render({ container: this.y.no, target: this.y.yuv, clear: true, clearColor: [0, 0, 0, 0] });
    const gl = this.render.gl, b = new Uint8Array(L * A * 1.5); gl.readPixels(0, 0, L / 4, A * 1.5, gl.RGBA, gl.UNSIGNED_BYTE, b); return b;
  }
  desenharQuadro(n: number, alvo?: RenderTexture) {
    const t = n / this.receita.formato.fps, it = this.tl.itens; let i = it.length - 1; while (i > 0 && t < it[i].inicio - 1e-6) i--;
    const atual = it[i], tr = atual.cena.transicao, tl = t - atual.inicio; const cruza = i > 0 && tr.tipo !== 'corte' && tl < tr.duracao; const mA = this.obter(cruza ? i - 1 : i);
    const pintar = (m: Montada, tempo: number, alvo: RenderTexture) => { m.atualizar(tempo); this.render.render({ container: m.raiz, target: alvo, clear: true }); };
    pintar(mA, cruza ? t - it[i - 1].inicio : tl, this.rtA); const u = this.u;
    u.uTipo = 0; u.uQuadro = n; u.uSem = this.receita.semente; u.uGrao = this.receita.estilo.grao;
    if (cruza) {
      const mB = this.obter(i); pintar(mB, tl, this.rtB); const p = (tl + 0.5 / this.receita.formato.fps) / tr.duracao, e = suave(p);
      u.uTipo = { 'varrer-cima': 1, circulo: 2, chicote: 3, 'zoom-desfoque': 4, rasgo: 5 }[tr.tipo as string]; u.uP = e; u.uVel = Math.sin(Math.PI * limitar(p)) ** 2; u.uBorda = rgb(this.receita.paleta.papel); u.uCentro = new Float32Array([atual.cena.imagem?.x ?? 540, atual.cena.imagem?.y ?? 1100]);
    }
    this.final.shader!.resources.u.update(); this.render.render({ container: this.final, clear: true, transform: new Matrix(), ...(alvo ? { target: alvo } : {}) });
  }
  /** Espera a placa terminar, para a medição de tempo ser real. */
  terminar() { const gl = this.render.gl; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
  destruir() { this.cenas.forEach((m) => this.soltar(m)); this.cenas.clear(); this.glifos.forEach((g) => [g.nitido, g.medio, g.forte].forEach((t) => t.destroy(true))); this.rtA.destroy(true); this.rtB.destroy(true); this.y?.rgb.destroy(true); this.y?.yuv.destroy(true); this.render.destroy(); }
}
