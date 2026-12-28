// Motor: desenhar(t) monta o quadro inteiro só a partir da receita e do tempo. Não existe relógio aqui dentro.
import 'pixi.js/unsafe-eval'; // funciona sem liberar eval na página
import { autoDetectRenderer, BlurFilter, Container, Sprite, Texture, Graphics, Mesh, MeshGeometry, Shader, GlProgram, RenderTexture, Rectangle, ImageSource, Matrix, type WebGLRenderer } from 'pixi.js';
import { camadas, corDe, type Cena, type Item, type Receita } from '../nucleo/receita';
import { contraste, type Fonte } from '../nucleo/catalogo';
import { agenda, agendaItem, curvaDe, CURVAS, limitar, linhaDoTempo, sorteio, suave } from '../nucleo/tempo';
import { composicao, nv12, tratamento } from './shaders';
import { css, fonteDe } from './fontes'; import { desenharForma } from './formas'; import { ehMao, rabiscoMao } from './mao'; import { luzes, textura } from './fundo'; import { montarTexto } from './texto'; import { entrada, envolver, movimentar, type Mov } from './movimento'; import { papelRasgado, type Recorte } from './papel';
import { boneco, type Boneco } from './boneco'; import { andamento, desenharCenario, iluminar } from './cenografia';
import { imagemAusente, LADO, prepararImagem, quadroDaFolha, type Imagem, type Recursos } from './recursos';

const MODOS = ['foto-grao', 'halftone', 'cor-chapada', 'original', 'duotone', 'risografia', 'gravura', 'papel-camadas', 'recortada', 'rabisco'];
const FOLGA = 1.4;
const MOLDURA = { x0: 0.12, y0: 0.05, x1: 0.88, y1: 0.95 };
const L = 1080, A = 1920, MARGEM = 60, LARG_TEXTO = L - MARGEM * 2, MAX_MONTADAS = 10, MAX_GLIFOS = 900;
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return new Float32Array([(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]); };
/** alvo: linha, destaque, etiqueta, imagem, forma ou o id do item livre. visivel diz se aparece no instante pedido. */
export type Caixa = { alvo: string; visivel: boolean; cena: string; x: number; y: number; largura: number; altura: number; rotacao: number };

export type Plano = { no: Container; k: number; env: Container; px: number; py: number; rot: number };
type Tratamento = Pick<NonNullable<Cena['imagem']>, 'arquivo' | 'tratamento' | 'ponto' | 'contorno' | 'fundoVerde' | 'recorte'> & Partial<Pick<Item, 'cobrir' | 'sombra' | 'desfoque' | 'moldura'>> & { nitida?: boolean };
type Glifo = { nitido: Texture; medio: Texture; forte: Texture; larg: number };
export type Peca = { sombra?: Sprite; no: Container; camadas: Sprite[]; giro?: number; k?: number; centro?: [number, number]; x: number; y: number; t: number; fase: number };
type Montada = {
  chave: string; uso: number; caixas: (Omit<Caixa, 'cena' | 'visivel'> & { desl?: { x: number; y: number }; pl: Plano; de: number; ate: number })[]; texs: Map<string, RenderTexture>; filas: { no: Container; passo: number; dir: number; y: number }[]; restos: { no: Container; x: number; y: number; r: number; t: number }[]; cena: Cena; raiz: Container; planos: Plano[]; linha: Peca[]; titulo: Peca[];
  escImg: number; forma?: Container; raios?: Container; imagem?: { no: Container }; fio: Graphics; etiqueta: Sprite; fantasma?: Sprite;
  particulas: { s: Sprite; a: number; b: number; c: number; d: number }[]; atualizar: (tl: number, tg: number) => void;
};

/** Gaussiana própria: igual em qualquer navegador. `folga` abre espaço em volta para o borrão não ser cortado. */
function borrar(c: HTMLCanvasElement, sigma: number, folga = 0): Texture {
      const f = Math.max(1, Math.round(sigma / 3)), w = Math.ceil((c.width + folga * 2) / f), h = Math.ceil((c.height + folga * 2) / f), d = document.createElement('canvas'); d.width = w; d.height = h; const q = d.getContext('2d', { willReadFrequently: true })!;
      q.imageSmoothingQuality = 'high'; q.drawImage(c, folga / f, folga / f, c.width / f, c.height / f); const im = q.getImageData(0, 0, w, h), s = sigma / f, R = Math.ceil(s * 2.6), kz = Array.from({ length: R * 2 + 1 }, (_, i) => Math.exp(-((i - R) ** 2) / (2 * s * s))), soma = kz.reduce((a, b) => a + b);
      let a = new Float32Array(w * h), b = new Float32Array(w * h); for (let i = 0; i < w * h; i++) a[i] = im.data[i * 4 + 3];
      for (const [dx, dy] of [[1, 0], [0, 1]]) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -R; i <= R; i++) { const X = x + i * dx, Y = y + i * dy; if (X >= 0 && Y >= 0 && X < w && Y < h) v += a[Y * w + X] * kz[i + R]; } b[y * w + x] = v / soma; } [a, b] = [b, a]; }
      for (let i = 0; i < w * h; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = a[i]; } q.putImageData(im, 0, 0);
      return Texture.from(d, true);
}

export class Motor {
  render!: WebGLRenderer; receita!: Receita; tl!: ReturnType<typeof linhaDoTempo>;
  private cenas = new Map<string, Montada>(); private glifos = new Map<string, Glifo>(); private imagens = new Map<string, { img: Imagem; tex: Texture }>(); private papeis = new Map<string, { tex: Texture; margem: number; w: number; h: number }>(); private contador = 0; sombraTexto = 0; private acab = { grao: 0.4, sombra: 1, bordas: 'rasgado' as Receita['estilo']['bordas'] }; recursos: Recursos = { imagens: {}, vozes: {}, ausentes: [] }; versaoVozes = 0;
  private quad = new MeshGeometry({ positions: new Float32Array([0, 0, L, 0, L, A, 0, A]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
  private quadImg = new MeshGeometry({ positions: new Float32Array([0, 0, LADO, 0, LADO, LADO, 0, LADO]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
  private rtA!: RenderTexture; private rtB!: RenderTexture; private final!: Mesh<any, any>; private u: any; private bolha!: Texture; private estrela!: Texture;

  /** escala 1 = 1080x1920. A prévia usa escala menor, com a mesma geometria. */
  static async criar(canvas: HTMLCanvasElement, escala: number, rec?: Recursos) {
    const m = new Motor();
    m.render = (await autoDetectRenderer({ preference: 'webgl', canvas, width: L, height: A, resolution: escala, antialias: false, preserveDrawingBuffer: true, backgroundAlpha: 1, clearBeforeRender: true } as any)) as WebGLRenderer;
    const alvo = () => RenderTexture.create({ width: L, height: A, resolution: escala, antialias: true });
    m.rtA = alvo(); m.rtB = alvo();
    if (rec) m.definirRecursos(rec);
    m.final = new Mesh({ geometry: m.quad, shader: new Shader({ glProgram: GlProgram.from({ vertex: composicao.vert, fragment: composicao.frag }), resources: {
      uA: m.rtA.source, uB: m.rtB.source,
      u: { uTipo: { value: 0, type: 'i32' }, uQuadro: { value: 0, type: 'i32' }, uSem: { value: 1, type: 'i32' }, uP: { value: 0, type: 'f32' }, uVel: { value: 0, type: 'f32' }, uGrao: { value: 0, type: 'f32' }, uCentro: { value: new Float32Array([540, 1100]), type: 'vec2<f32>' }, uBorda: { value: new Float32Array(3), type: 'vec3<f32>' } },
    } }) as any });
    m.u = m.final.shader!.resources.u.uniforms;
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.4, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); m.bolha = Texture.from(c, true);
    const e = document.createElement('canvas'); e.width = e.height = 160; const h = e.getContext('2d')!; h.fillStyle = '#fff'; h.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? 9 : 76; h.lineTo(80 + Math.cos(a) * q, 80 + Math.sin(a) * q); } h.closePath(); h.fill(); h.globalAlpha = 0.5; h.drawImage(c, 40, 40, 80, 80); m.estrela = Texture.from(e, true);
    return m;
  }

  definirRecursos(rec: Recursos) {
    if (rec.vozes !== this.recursos.vozes) this.versaoVozes++; this.recursos = rec;
    for (const [n, img] of Object.entries(rec.imagens)) this.trocar(n, img);
  }
  /** Troca uma imagem sem recriar o motor. Sem imagem, mostra o espaço marcado. */
  definirImagem(nome: string, img: HTMLImageElement | ImageBitmap | HTMLCanvasElement | null) { const p = img ? prepararImagem(img) : imagemAusente(nome); this.recursos.imagens[nome] = p; this.recursos.ausentes = this.recursos.ausentes.filter((x) => x !== nome); if (!img) this.recursos.ausentes.push(nome); this.trocar(nome, p); }
  private trocar(n: string, img: Imagem) {
    const v = this.imagens.get(n); if (v?.img === img) return; for (const k of [...this.imagens.keys()]) if (k.startsWith(n + '#')) { this.imagens.get(k)!.tex.destroy(true); this.imagens.delete(k); } this.imagens.set(n, { img, tex: new Texture({ source: new ImageSource({ resource: img.tela as any, autoGenerateMipmaps: false }) }) });
    for (const [id, m] of this.cenas) if (m.cena.imagem?.arquivo === n || m.cena.itens.some((i) => i.arquivo === n || i.personagem)) { this.soltar(m); this.cenas.delete(id); } v?.tex.destroy(true);
  }
  /** O controle de fundo verde só deve aparecer quando a imagem tem fundo verde. */
  temFundoVerde(arquivo: string) { return !!this.recursos.imagens[arquivo]?.chave; }
  /** Imagem já recortada, em quadro de 1000, e a área ocupada. O painel usa para marcar as juntas. */
  recorteDe(arquivo: string) { const q = this.recursos.imagens[arquivo]; return q ? { tela: q.tela, limites: q.limites } : null; }
  private pegar(n: string) { if (!this.imagens.has(n)) this.trocar(n, (this.recursos.imagens[n] ??= imagemAusente(n))); return this.imagens.get(n)!; }
  /** Quadros da folha de poses viram imagens próprias, com nome "arquivo#colunas x linhas:n". */
  private folha(n: string, colunas: number, linhas: number): string[] {
    const nomes = Array.from({ length: colunas * linhas }, (_, k) => `${n}#${colunas}x${linhas}:${k}`); if (this.imagens.has(nomes[0])) return nomes; const im = this.pegar(n).img;
    quadroDaFolha(im, colunas, linhas).forEach((q, k) => this.imagens.set(nomes[k], { img: q, tex: new Texture({ source: new ImageSource({ resource: q.tela as any, autoGenerateMipmaps: false }) }) })); return nomes;
  }
  papel(tipo: Recorte, w: number, h: number, cor: string, semente: number) {
    const { bordas, sombra } = this.acab, k = [tipo, Math.round(w), Math.round(h), cor, semente, bordas].join('|'); let p = this.papeis.get(k); if (!p) { const x = papelRasgado(tipo, w, h, cor, semente, w > 1200 ? 0.6 : 1, bordas); p = { tex: new Texture({ source: new ImageSource({ resource: x.tela, autoGenerateMipmaps: true }) }), margem: x.margem, w, h }; this.papeis.set(k, p); }
    const no = new Container(), criar = (sb: boolean) => { const s = new Sprite(p!.tex); s.setSize(w + p!.margem * 2, h + p!.margem * 2); s.anchor.set(0.5); if (sb) { s.tint = 0; s.alpha = 0.25 * Math.min(1, sombra); s.position.set(9, 14); } no.addChild(s); };
    if (sombra > 1 && tipo !== 'fita') { const ks = `sombra|${k}`; let q = this.papeis.get(ks); if (!q) { q = { ...p, tex: borrar(p.tex.source.resource as HTMLCanvasElement, 22 * (p.tex.source.resource.width / (w + p.margem * 2)), 60) }; this.papeis.set(ks, q); } const s = new Sprite(q.tex); s.setSize((w + p.margem * 2) + 120, (h + p.margem * 2) + 120); s.anchor.set(0.5); s.tint = 0; s.alpha = 0.5 * (sombra - 1); s.position.set(24, 40); no.addChild(s); } if (tipo !== 'fita' && sombra > 0) criar(true); criar(false); return no;
  }

  definirReceita(r: Receita) {
    if (r === this.receita) return;
    this.receita = r; this.tl = linhaDoTempo(r);
    const vivas = new Set<string>();
    for (const { cena } of this.tl.itens) vivas.add(cena.id);
    for (const [id, m] of this.cenas) if (!vivas.has(id)) { this.soltar(m); this.cenas.delete(id); }
  }
  /** Monta a cena só quando ela vai aparecer: mexer em algo do vídeo inteiro refaz primeiro a cena que está na tela. */
  private obter(i: number): Montada {
    const { cena } = this.tl.itens[i], r = this.receita, chave = JSON.stringify([{ ...cena, fala: [cena.texto, ...cena.itens].some((x) => x.modo === 'legenda') ? cena.fala : 0, quem: 0, sons: 0 }, r.paleta, r.fontes, r.fontesProprias, r.semente, i, r.estilo.animacao, r.estilo.sombra, r.estilo.bordas, r.estilo.grao, cena.itens.some((x) => x.personagem) ? r.personagens : 0]), velha = this.cenas.get(cena.id);
    if (velha?.chave === chave) { velha.uso = ++this.contador; return velha; }
    if (this.glifos.size > MAX_GLIFOS) { this.cenas.forEach((m, id) => { this.soltar(m); this.cenas.delete(id); }); this.limparTexturas(); return this.obter(i); }
    const nova = this.montar(cena, i, chave, velha); this.cenas.set(cena.id, nova); if (velha) this.soltar(velha, nova); nova.uso = ++this.contador;
    if (this.cenas.size > MAX_MONTADAS) { const [id, m] = [...this.cenas].sort((a, b) => a[1].uso - b[1].uso)[0]; this.soltar(m); this.cenas.delete(id); } return nova; // vídeo longo não enche a memória da placa
  }
  /** Deixa prontas as cenas a partir de um instante, para a reprodução não engasgar na primeira passagem. */
  preparar(de = 0) { const i0 = Math.max(0, this.tl.itens.findLastIndex((x) => de >= x.inicio)); for (let i = i0; i < Math.min(this.tl.itens.length, i0 + MAX_MONTADAS - 1); i++) this.obter(i); }
  private limparTexturas() { this.glifos.forEach((g) => [g.nitido, g.medio, g.forte].forEach((t) => t.destroy(true))); this.glifos.clear(); this.papeis.forEach((p) => p.tex.destroy(true)); this.papeis.clear(); }
  /** A mesma imagem tratada serve a várias cenas; só some quando a última cena que a usa é solta. */
  private soltar(m: Montada, nova?: Montada) { for (const [k, t] of m.texs) if (nova?.texs.get(k) !== t && ![...this.cenas.values()].some((o) => o !== m && o.texs.get(k) === t)) t.destroy(true); m.raiz.destroy({ children: true }); }

  // ---------- texto ----------
  glifo(txt: string, fonte: string, tam: number): Glifo {
    const k = `${fonte}|${tam}|${txt}`; const pronto = this.glifos.get(k); if (pronto) return pronto;
    const pad = Math.ceil(tam * 0.4), c = document.createElement('canvas'), g = c.getContext('2d')!;
    g.font = fonte; const larg = g.measureText(txt).width;
    c.width = Math.ceil(larg + pad * 2); c.height = Math.ceil(tam * 1.5 + pad * 2);
    g.font = fonte; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(txt, pad, pad + tam * 1.05);
    const borrar_ = (sigma: number) => borrar(c, sigma);
    const nit = new Texture({ source: new ImageSource({ resource: c, autoGenerateMipmaps: true }) });
    const gl = { nitido: nit, medio: borrar_(Math.max(3, tam * 0.035)), forte: borrar_(Math.max(6, tam * 0.1)), larg }; this.glifos.set(k, gl); return gl;
  }
  peca(txt: string, fonte: string, tam: number, x: number, base: number, cor: string, t: number, fase: number): Peca {
    const g = this.glifo(txt, fonte, tam), pad = Math.ceil(tam * 0.4), W = Math.ceil(g.larg + pad * 2), H = Math.ceil(tam * 1.5 + pad * 2), no = new Container();
    const px = pad + g.larg / 2, py = pad + tam * 0.7; // gira e cresce em torno do centro da letra
    let sombra: Sprite | undefined; if (this.sombraTexto > 0) { sombra = new Sprite(g.forte); sombra.setSize(W, H); sombra.position.set(-px + tam * 0.03, -py + tam * 0.06); sombra.tint = 0; no.addChild(sombra); const d = new Sprite(g.medio); d.setSize(W, H); d.position.set(tam * 0.01, 0); d.tint = 0; d.setSize(W / sombra.scale.x, H / sombra.scale.y); d.position.set(0, 0); sombra.addChild(d); }
    const camadas = [g.nitido, g.medio, g.forte].map((tex) => { const s = new Sprite(tex); s.setSize(W, H); s.position.set(-px, -py); s.tint = cor; no.addChild(s); return s; });
    return { no, sombra, camadas, x: x + g.larg / 2, y: base - tam * 0.35, t, fase };
  }
  /** Quebra em até 3 linhas e escolhe a que permite a letra maior dentro da largura e da altura. */
  emLinhas(ps: string[]) { // junta palavras curtas para as linhas ficarem com pesos parecidos
    const out: string[] = []; const alvo = Math.max(5, Math.max(...ps.map((p) => p.length))); for (const p of ps) { const u = out[out.length - 1]; if (u && (u + ' ' + p).length <= alvo) out[out.length - 1] = u + ' ' + p; else out.push(p); } return out;
  }
  private ajustar(txt: string, familia: (t: number) => string, altLinha: number, maxAlt: number, maxTam: number, larg: number) {
    const g = document.createElement('canvas').getContext('2d')!; g.font = familia(100); const w = (s: string) => g.measureText(s).width / 100; const ps = txt.split(/\s+/);
    let melhor = { tam: 0, linhas: [txt] };
    const tentar = (linhas: string[]) => { const tam = Math.min(maxTam, larg / Math.max(...linhas.map(w)), maxAlt / (linhas.length * altLinha)); if (tam > melhor.tam * 1.02) melhor = { tam, linhas }; };
    tentar([txt]);
    for (let i = 1; i < ps.length; i++) { tentar([ps.slice(0, i).join(' '), ps.slice(i).join(' ')]); for (let j = i + 1; j < ps.length; j++) tentar([ps.slice(0, i).join(' '), ps.slice(i, j).join(' '), ps.slice(j).join(' ')]); }
    return { tam: Math.floor(melhor.tam), linhas: melhor.linhas };
  }

  // ---------- imagem ----------
  /** Área que sobra depois do recorte da pessoa, de 0 a 1 na imagem de 1000x1000. */
  private area(im: Tratamento) { const q = this.pegar(im.arquivo).img.limites, w = q.x1 - q.x0, h = q.y1 - q.y0, c = im.recorte, tem = c.esq || c.dir || c.topo || c.base; return tem ? { x0: q.x0 + w * c.esq, y0: q.y0 + h * c.topo, x1: q.x1 - w * c.dir, y1: q.y1 - h * c.base } : { ...q }; }
  /** Textura guardada por chave e repartida entre as cenas. */
  private guardar(k: string, M: Montada, velha: Montada | undefined, faz: () => RenderTexture) { let t = M.texs.get(k) ?? velha?.texs.get(k); if (!t) for (const o of this.cenas.values()) if ((t = o.texs.get(k))) break; t ??= faz(); M.texs.set(k, t); return t; }
  /** `folga`: a imagem ocupa o meio e sobra espaço em volta, para o borrão não ser cortado na borda. */
  private borrado(tex: Texture, sigma: number, res: number, folga = FOLGA) { const T = Math.round(LADO * folga), rt = RenderTexture.create({ width: T, height: T, resolution: res }), s = new Sprite(tex), z = new Container(); s.setSize(LADO); s.position.set((T - LADO) / 2, (T - LADO) / 2); { const f = new Sprite(Texture.WHITE); f.setSize(T); f.alpha = 0; z.addChild(f); } const f = new BlurFilter({ strength: sigma, quality: 5, kernelSize: 9 }); f.resolution = res; f.padding = 0; z.filterArea = new Rectangle(0, 0, T, T); z.addChild(s); z.filters = [f]; this.render.render({ container: z, target: rt, clear: true, clearColor: [0, 0, 0, 0] }); z.destroy({ children: true }); return rt; }
  private pronta(im: Tratamento, M: Montada, velha: Montada | undefined) {
    const k = JSON.stringify([im.arquivo, im.tratamento, im.ponto, im.contorno, im.fundoVerde, im.recorte, this.receita.paleta, this.acab.grao, this.acab.bordas, !!im.cobrir, !!im.nitida]); let tex: Texture = this.guardar(k, M, velha, () => this.tratar(im)), q = this.area(im), kk = k;
    if (im.moldura && im.moldura !== 'nenhuma') { kk += im.moldura; q = MOLDURA; tex = this.guardar(kk, M, velha, () => this.emoldurar(im, tex)); }
    const seca = tex, s = im.nitida ? 0 : im.desfoque ?? 0; if (s) tex = this.guardar(kk + 'b' + s, M, velha, () => this.borrado(seca, s, 0.5));
    return { tex, seca, q, k: kk, folga: s ? FOLGA : 1 };
  }
  private emoldurar(im: Tratamento, tex: Texture) { // foto impressa com margem branca, ou quadro de madeira
    const { papel, tinta, destaque } = this.receita.paleta, rt = RenderTexture.create({ width: LADO, height: LADO, resolution: 1.4, antialias: true, autoGenerateMipmaps: true } as any), z = new Container(), g = new Graphics(), x = MOLDURA.x0 * LADO, y = MOLDURA.y0 * LADO, w = LADO - 2 * x, h = LADO - 2 * y, quadro = im.moldura === 'quadro', m = quadro ? 62 : 34, pe = quadro ? 62 : 120, iw = w - m * 2, ih = h - m - pe, a = this.area(im), solta = !!this.pegar(im.arquivo).img.solta; z.addChild(g);
    if (quadro) { g.rect(x, y, w, h).fill('#5b3a1e'); g.rect(x + 8, y + 8, w - 16, h - 16).fill('#a9783c'); g.rect(x + 26, y + 26, w - 52, h - 52).fill('#7a5126'); g.rect(x + 46, y + 46, w - 92, h - 92).fill('#e0bd77'); } else g.rect(x, y, w, h).fill('#f4efe2');
    g.rect(x + m, y + m, iw, ih).fill(solta ? (contraste(destaque, papel) > 1.5 ? papel : tinta) : '#222'); const aw = (a.x1 - a.x0) * LADO, ah = (a.y1 - a.y0) * LADO, e = solta ? Math.min(iw / aw, ih / ah) * 0.94 : Math.max(iw / aw, ih / ah), vw = Math.min(aw, iw / e), vh = Math.min(ah, ih / e), cx = ((a.x0 + a.x1) / 2) * LADO, cy = ((a.y0 + a.y1) / 2) * LADO;
    const s = new Sprite(new Texture({ source: tex.source, frame: new Rectangle(cx - vw / 2, cy - vh / 2, vw, vh) })); s.setSize(vw * e, vh * e); s.anchor.set(0.5); s.position.set(x + m + iw / 2, y + m + ih / 2 + (solta ? ih * 0.03 : 0)); z.addChild(s); const b = new Graphics().rect(x + m, y + m, iw, ih).stroke({ width: 5, color: '#1a120a', alpha: 0.45 }); z.addChild(b);
    this.render.render({ container: z, target: rt, clear: true, clearColor: [0, 0, 0, 0] }); z.destroy({ children: true }); rt.source.updateMipmaps(); return rt;
  }
  /** Imagem tratada com sombra, já posta no contêiner. A textura é reaproveitada enquanto o tratamento não muda. */
  private figura(im: Tratamento, no: Container, M: Montada, velha: Montada | undefined, colagem: boolean) {
    const { tex, seca, q, k, folga } = this.pronta(im, M, velha), S = im.cobrir || im.sombra === 'nenhuma' ? 0 : this.acab.sombra, tipo = im.sombra ?? 'auto', por = (t: Texture, x: number, y: number, a: number, g = 1) => { const s = new Sprite(t); s.setSize(LADO * g); s.anchor.set(0.5); s.tint = 0; s.alpha = a; s.position.set(x, y); no.addChild(s); return s; };
    if (S > 0 && tipo === 'auto') por(tex, colagem ? 14 : 20, colagem ? 22 : 26, (colagem ? 0.34 : 0.26) * Math.min(1, S));
    if (S > 0 && tipo !== 'auto') { const b = this.guardar('d' + k, M, velha, () => this.borrado(seca, 26, 0.25)), base = (q.y1 - 0.5) * LADO, meio = ((q.x0 + q.x1) / 2 - 0.5) * LADO, w = (q.x1 - q.x0) * LADO;
      if (tipo === 'solta') { por(b, 26, 58, Math.min(0.9, 0.5 * S), FOLGA); por(tex, 7, 12, 0.22 * Math.min(1, S), folga); }
      else { const p = new Container(), s = por(b, 0, 0, Math.min(0.85, 0.46 * S), FOLGA); no.removeChild(s); s.anchor.set(0.5, 0.5 + (q.y1 - 0.5) / FOLGA); p.addChild(s); p.position.set(0, base - 8); p.skew.x = -0.75; p.scale.y = 0.24; no.addChild(p); const c = new Sprite(this.bolha); c.anchor.set(0.5); c.tint = 0; c.setSize(w * 1.02, Math.min(150, w * 0.2)); c.alpha = Math.min(1, 0.85 * S); c.position.set(meio, base - 4); no.addChild(c); } }
    if (S > 1 && tipo === 'auto') { const b = this.guardar('s' + k, M, velha, () => { const r = RenderTexture.create({ width: 64, height: 64, resolution: 1 }), x = new Sprite(tex); x.setSize(54); x.position.set(5, 5); this.render.render({ container: x, target: r, clear: true, clearColor: [0, 0, 0, 0] }); x.destroy(); return r; }); const d = por(b, 38, 62, 0.55 * (S - 1)); d.setSize((LADO * 64) / 54); }
    const s = new Sprite(tex); s.setSize(LADO * folga); s.anchor.set(0.5); no.addChild(s); return q;
  }
  private lugares = new WeakMap<Imagem, number[]>();
  /** Cor média da luz do cenário, para o recorte parecer que está nele. */
  private corDoLugar(arquivo: string, forca: number): number[] | null {
    const im = this.recursos.imagens[arquivo]; if (!im || im.ausente) return null; let m = this.lugares.get(im); if (!m) { const t = document.createElement('canvas'); t.width = t.height = 16; const g = t.getContext('2d', { willReadFrequently: true })!; const q0 = im.limites, z = im.tela.width; g.drawImage(im.tela, q0.x0 * z, q0.y0 * z, (q0.x1 - q0.x0) * z, (q0.y1 - q0.y0) * z, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data, s = [0, 0, 0]; for (let q = 0; q < d.length; q += 4) for (let k = 0; k < 3; k++) s[k] += d[q + k] / 256; m = s; this.lugares.set(im, m); }
    const mx = Math.max(...m, 1), claro = 0.62 + 0.38 * Math.min(1, mx / 150); return m.map((v) => Math.round(255 * (1 + ((0.45 + 0.55 * (v / mx)) * claro - 1) * forca)));
  }
  /** Personagem: poses, folha quadro a quadro ou boneco articulado, com sombra no chão. */
  private ator(i: Item, no: Container, M: Montada, velha: Montada | undefined, c: Cena, sem: number, t0: number) {
    const p = this.receita.personagens.find((x) => x.id === i.personagem), S = i.sombra === 'nenhuma' ? 0 : this.acab.sombra, chao = i.sombra === 'chao', pe = new Sprite(this.bolha), quadro = (id: string) => { const v = p?.poses.find((x) => x.id === id); return v && p ? { ...p, ...v, id: p.id, quadros: { ...p.quadros, colunas: 1, linhas: 1 } } : p; };
    if (chao && S > 0) { pe.anchor.set(0.5); pe.tint = 0; no.addChild(pe); }
    const criar = (pose: string, acao: Item['acao']) => {
      const q = quadro(pose), arquivo = q?.arquivo ?? i.arquivo!, z = new Container(), f = q && q.quadros.colunas * q.quadros.linhas > 1 ? q.quadros : i.quadros, im = { ...i, arquivo, nitida: true } as Tratamento; no.addChild(z);
      const nomes = f.colunas * f.linhas > 1 ? this.folha(arquivo, f.colunas, f.linhas) : null, lista = (nomes ?? [arquivo]).map((a) => { const y = new Container(), r = this.pronta({ ...im, arquivo: a }, M, velha); z.addChild(y); const b = i.sombra === 'solta' && S > 0 ? this.guardar('dm' + r.k, M, velha, () => this.borrado(r.tex, 26, 0.25, 1)) : null; return { y, q: r.q, b: boneco(y, r.tex, b, this.pegar(a).img, { ...i, acao: nomes ? 'nenhuma' : acao }, q, c, sem) }; });
      return { z, q: lista[0].q, atualizar: (t: number) => { let k = 0; if (nomes) { const n = nomes.length, x = Math.floor(Math.max(0, t) * f.porSegundo * i.ritmo + 1e-6); k = f.modo === 'uma-vez' ? Math.min(n - 1, x) : f.modo === 'vai-e-volta' ? (n < 2 ? 0 : ((m) => (m < n ? m : 2 * n - 2 - m))(x % (2 * n - 2))) : x % n; } lista.forEach((l, j) => (l.y.visible = j === k)); return lista[k].b.atualizar(t); } };
    };
    const a = criar(i.pose, i.acao), troca = i.depois.em, b = troca !== null ? criar(i.depois.pose, i.depois.acao) : null, q = a.q, base = (q.y1 - 0.5) * LADO, w = (q.x1 - q.x0) * LADO; let mao = [0, 0, 0, 0];
    return { q, maos: () => mao, atualizar: (tl: number) => {
      const t = tl - t0, outro = b && tl >= troca!, v = outro ? b! : a; a.z.visible = !outro; if (b) b.z.visible = !!outro; const { alto, maos } = v.atualizar(outro ? tl - troca! : t); mao = maos;
      if (b) { const d = tl - troca!, k = d >= 0 && d < 0.4 ? Math.exp(-d * 9) * Math.cos(d * 26) * 0.13 * i.exagero : d > -0.1 && d < 0 ? -0.6 * (d + 0.1) : 0; v.z.position.y = base; v.z.pivot.y = base; v.z.scale.set(1 - k * 0.7, 1 + k); } // a troca de pose estica e assenta
      if (chao && S > 0) { const f = 1 / (1 + alto / 260); pe.position.set(((q.x0 + q.x1) / 2 - 0.5) * LADO, base - 2); pe.setSize(w * 0.72 * (0.6 + 0.4 * f), Math.min(120, w * 0.17) * (0.6 + 0.4 * f)); pe.alpha = Math.min(1, 0.9 * S) * f; }
    } };
  }
  private tratar(im: Tratamento): RenderTexture {
    const p = this.receita.paleta, { img, tex } = this.pegar(im.arquivo), chave = img.chave;
    const legivel = (a: string, b: string) => contraste(a, b); const rt = RenderTexture.create({ width: LADO, height: LADO, resolution: im.cobrir ? 2 : im.nitida ? 1.4 : 1, autoGenerateMipmaps: true } as any);
    const sh = new Shader({ glProgram: GlProgram.from({ vertex: tratamento.vert, fragment: tratamento.frag }), resources: { uImg: tex.source, u: {
      uModo: { value: img.ausente ? 3 : MODOS.indexOf(im.tratamento), type: 'i32' }, uSem: { value: this.receita.semente, type: 'i32' }, uPonto: { value: im.ponto, type: 'f32' }, uContorno: { value: im.contorno, type: 'f32' }, uChave: { value: im.fundoVerde, type: 'f32' }, uLado: { value: LADO, type: 'f32' }, uRec: { value: new Float32Array(Object.values(this.area(im))), type: 'vec4<f32>' },
      uGraoF: { value: (Math.min(1, this.acab.grao) / 0.45) * 0.17, type: 'f32' }, uBorda: { value: ['rasgado', 'tesoura', 'limpo'].indexOf(this.acab.bordas), type: 'i32' }, uDois: { value: rgb(p.extras[0] && contraste(p.extras[0], p.papel) > 1.6 ? p.extras[0] : p.tinta), type: 'vec3<f32>' }, uCaneta: { value: rgb(legivel(p.destaque, p.papel) >= 3 ? p.destaque : p.tinta), type: 'vec3<f32>' },
      uNiv: { value: new Float32Array(img.niveis ?? [0, 1]), type: 'vec2<f32>' }, uTemChave: { value: chave ? 1 : 0, type: 'i32' }, uV: { value: new Float32Array((chave ?? [0, 255, 0]).map((x) => x / 255)), type: 'vec3<f32>' }, uTinta: { value: rgb(p.tinta), type: 'vec3<f32>' }, uPapel: { value: rgb(p.papel), type: 'vec3<f32>' }, uDest: { value: rgb(p.destaque), type: 'vec3<f32>' } } } });
    const m = new Mesh({ geometry: this.quadImg, shader: sh as any }); this.render.render({ container: m, target: rt, clear: true, clearColor: [0, 0, 0, 0] }); rt.source.updateMipmaps(); m.destroy(); return rt;
  }

  /** Encaixe da pilha: quanto esta peça sobe ou desce para apoiar na de baixo, pela altura real de cada imagem. */
  private empilhar(c: Cena, i: Item): number {
    const ps = camadas(c).map((id) => c.itens.find((x) => x.id === id)).filter((x): x is Item => !!x && x.pilha > 0 && !!x.arquivo && !x.oculto).sort((a, b) => b.y - a.y), alt = (x: Item) => { const q = this.area(x as Tratamento); return (q.y1 - q.y0) * LADO * x.escala; }, desvio = (x: Item) => { const q = this.area(x as Tratamento); return ((q.y0 + q.y1) / 2 - 0.5) * LADO * x.escala; };
    let base = ps[0].y + alt(ps[0]) / 2; for (const x of ps) { const h = alt(x), centro = base - h / 2; if (x === i) return centro - x.y - desvio(x); base -= h * (1 - x.pilha); } return 0;
  }

  // ---------- montagem da cena ----------
  private montar(c: Cena, indice: number, chave: string, velha?: Montada): Montada {
    { const e = this.receita.estilo, a = c.acabamento; this.acab = { grao: a.grao ?? e.grao, sombra: a.sombra ?? e.sombra, bordas: a.bordas ?? e.bordas }; this.sombraTexto = c.texto.sombra; }
    const { paleta: p } = this.receita, F = (f: string | null, papel: 'titulo' | 'texto') => fonteDe(this.receita, f, papel), par = { titulo: F(c.texto.fonte, 'titulo'), texto: F(c.texto.fonte, 'texto') }, est = c.estilo ?? this.receita.estilo.animacao, colagem = est === 'colagem-grafica', tipo = est === 'tipografia-animada', cheio = tipo || c.texto.modo === 'gigante', LT = c.texto.largura, ag = agenda(c), rnd = sorteio(this.receita.semente * 101 + indice * 977);
    const corFundo = corDe(p, c.fundo), legivel = [p.papel, p.tinta].sort((a, b) => contraste(b, corFundo) - contraste(a, corFundo))[0];
    const realce = colagem ? 'nenhum' : c.texto.realce, maquina = c.texto.modo === 'maquina', porLetra = c.texto.modo === 'letra' || maquina, corTitulo = c.fundo !== 'destaque' && contraste(p.destaque, corFundo) >= (realce === 'nenhum' ? 3 : 1.9) ? p.destaque : legivel, corRealce = corTitulo !== legivel ? corTitulo : [p.papel, p.tinta].find((x) => x !== legivel && contraste(x, corFundo) >= 2) ?? legivel, corLinha = c.texto.cor === 'auto' ? legivel : corDe(p, c.texto.cor), corForte = c.texto.corDestaque === 'auto' ? corTitulo : corDe(p, c.texto.corDestaque);
    const raiz = new Container(); raiz.addChild(new Graphics().rect(0, 0, L, A).fill(corFundo));
    const plano = (k: number): Plano => { const no = new Container(), env = new Container(); no.pivot.set(L / 2, A / 2); no.position.set(L / 2, A / 2); no.addChild(env); return { no, k, env, px: L / 2, py: A / 2, rot: 0 }; };
    const pf = plano(0.35), pForma = plano(0.65), pImg = plano(1), pPart = plano(1.25), pTxt = plano(0.12), pEt = plano(0.12), livres = new Map(c.itens.map((i) => [i.id, plano(i.profundidade)]));
    const porNome = (n: string) => ({ forma: pForma, imagem: pImg, texto: pTxt, etiqueta: pEt })[n] ?? livres.get(n)!, ordem = camadas(c); raiz.addChild(pf.no); for (const n of ordem) { raiz.addChild(porNome(n).no); if (n === 'imagem') raiz.addChild(pPart.no); } const luz = new Container(); { const ult = Math.max(...ordem.map((n, k) => (n === 'imagem' || c.itens.some((i) => i.id === n && i.tipo === 'imagem') ? k : -1))), nas = ordem.slice(ult + 1).map((n) => porNome(n).no)[0]; raiz.addChildAt(luz, nas ? raiz.getChildIndex(nas) : raiz.children.length); if (ordem[ult] === 'imagem' || ult < 0) raiz.setChildIndex(luz, Math.min(raiz.children.length - 1, raiz.getChildIndex(pPart.no))); }
    const P = c.partes; for (const k of ['forma', 'imagem', 'texto', 'etiqueta'] as const) if (P[k].oculto) porNome(k).no.visible = false;
    const sem = this.receita.semente + indice * 131; const M: Montada = { escImg: 1, chave, uso: 0, caixas: [], texs: new Map(), filas: [], restos: [], cena: c, raiz, planos: [pf, pForma, pImg, pPart, pTxt, pEt, ...livres.values()], linha: [], titulo: [], fio: new Graphics(), etiqueta: new Sprite(), particulas: [], atualizar: () => {} };
    const bt = 60 / this.receita.audio.bpm, semC = this.receita.semente;
    const tremidinha = (tl: number, k: number) => (sorteio(sem * 13 + k * 97 + Math.floor(tl * 4) * 7)() - 0.5) * 0.014; // quadro a quadro, como papel mexido à mão
    const tremor = (x: number, s: number) => { const i = Math.floor(x), f = suave(x - i), v = (k: number) => sorteio(semC * 31 + k * 7919 + s * 104729)() * 2 - 1; return v(i) + (v(i + 1) - v(i)) * f; };
    const ix = c.imagem?.x ?? 540, iy = c.imagem?.y ?? 1150;
    const fundoVivo = textura(pf.env, c.textura, legivel, c.fundo === 'destaque' || c.fundo.startsWith('extra') ? p.papel : legivel, sem, iy), luzViva = luzes(pf.env, this.bolha, c.luz, [p.destaque, p.extras[0] ?? p.papel], ix, iy);
    if (tipo && c.fantasma.trim()) { // filas da palavra correndo ao fundo
      const tam = 300, txt = (par.titulo.caixaAlta ? c.fantasma.toLocaleUpperCase('pt-BR') : c.fantasma) + ' ', gl = this.glifo(txt, css(par.titulo, tam), tam), pad = Math.ceil(tam * 0.4), W = Math.ceil(gl.larg + pad * 2), H = Math.ceil(tam * 1.5 + pad * 2), passo = gl.larg;
      for (let y = 0, k = 0; y < A + 100; y += tam * 0.86, k++) { const no = new Container(); for (let x = -1; x < Math.ceil(1500 / passo) + 1; x++) { const s = new Sprite(gl.nitido); s.setSize(W, H); s.position.set(x * passo - pad, -pad - tam * 0.3); s.tint = k % 3 === 1 ? p.destaque : legivel; no.addChild(s); } no.alpha = c.fundo === 'destaque' || k % 3 !== 1 ? 0.075 : 0.22; pf.env.addChild(no); M.filas.push({ no, passo, dir: k % 2 ? 1 : -1, y: y + 40 }); }
    }
    if (colagem && !c.itens.some((i) => i.id.startsWith('e-org'))) { // sobras de papel espalhadas, longe do texto
      const cores = [p.destaque, p.papel, p.tinta].filter((x) => x !== corFundo); [[-20, 1010, 520, 330], [1090, 840, 460, 400], [1040, 1830, 640, 420], [60, 1850, 560, 330]].forEach(([x, y, w, h], i) => { const no = this.papel('quadrado', w * (0.8 + rnd() * 0.4), h * (0.8 + rnd() * 0.4), cores[i % cores.length], sem + i); no.alpha = 1; pf.env.addChild(no); M.restos.push({ no, x, y, r: (rnd() - 0.5) * 0.9, t: ag.tForma + i * 0.05 }); });
    }

    if (!tipo && c.fantasma.trim()) { // palavra gigante ao fundo
      const f = (t: number) => css(par.titulo, t), g = document.createElement('canvas').getContext('2d')!; g.font = f(100); const txt = par.titulo.caixaAlta ? c.fantasma.toLocaleUpperCase('pt-BR') : c.fantasma;
      const tam = Math.min(900, Math.floor(1180 / (g.measureText(txt).width / 100))); const gl = this.glifo(txt, f(tam), tam), pad = Math.ceil(tam * 0.4);
      const s = new Sprite(gl.nitido); s.setSize(Math.ceil(gl.larg + pad * 2), Math.ceil(tam * 1.5 + pad * 2)); s.anchor.set(0.5, (pad + tam * 1.05) / (tam * 1.5 + pad * 2)); s.position.set(L / 2, 1860); s.tint = legivel; s.alpha = 0.1; pf.env.addChild(s); M.fantasma = s;
    }
    if (c.forma.tipo !== 'nenhuma') {
      const f = new Container(), R = c.forma.tamanho / 2, cor = corDe(p, c.forma.cor), g = new Graphics();
      if (c.forma.tipo === 'circulo') g.circle(0, 0, R); else if (c.forma.tipo === 'quadrado') g.rect(-R, -R, R * 2, R * 2); else if (c.forma.tipo === 'arco') g.moveTo(-R, R * 1.15).lineTo(-R, 0).arc(0, 0, R, Math.PI, 0).lineTo(R, R * 1.15).closePath(); else g.circle(0, 0, R * 0.68);
      if (colagem && c.forma.tipo !== 'raios') f.addChild(this.papel(c.forma.tipo, R * 2, c.forma.tipo === 'arco' ? R * 2.15 : R * 2, cor, sem + 50)); else { g.fill(cor); f.addChild(g); }
      const meia = c.forma.tipo === 'raios' ? R * 1.1 : R; M.caixas.push({ alvo: 'forma', x: ix + c.forma.dx, y: iy + c.forma.dy, largura: meia * 2, altura: meia * 2, rotacao: 0, pl: pForma, de: ag.tForma, ate: ag.fim.forma });
      if (c.forma.tipo === 'raios') { const r = new Graphics(); for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, w = 0.055, r1 = R * 0.76, r2 = R * (i % 2 ? 1 : 1.16); r.poly([Math.cos(a - w) * r1, Math.sin(a - w) * r1, Math.cos(a - w * 0.8) * r2, Math.sin(a - w * 0.8) * r2, Math.cos(a + w * 0.8) * r2, Math.sin(a + w * 0.8) * r2, Math.cos(a + w) * r1, Math.sin(a + w) * r1]); } r.fill(cor); f.addChild(r); M.raios = r; }
      f.position.set(ix + c.forma.dx, iy + c.forma.dy); pForma.px = f.x; pForma.py = f.y; pForma.env.addChild(f); M.forma = f;
    }
    if (c.imagem) {
      const no = new Container(), q = this.figura(c.imagem, no, M, velha, colagem); pImg.env.addChild(no); M.imagem = { no }; pImg.px = ix; pImg.py = iy;
      const cobre = c.imagem.cobrir ? Math.max(L / ((q.x1 - q.x0) * LADO), A / ((q.y1 - q.y0) * LADO)) * 1.06 : 0.95; M.escImg = c.imagem.escala * cobre; if (c.imagem.cobrir) no.children.forEach((z) => z.position.set(-((q.x0 + q.x1) / 2 - 0.5) * LADO, -((q.y0 + q.y1) / 2 - 0.5) * LADO));
      const e = M.escImg * LADO, rot = (c.imagem.rotacao * Math.PI) / 180, ox = c.imagem.cobrir ? 0 : ((q.x0 + q.x1) / 2 - 0.5) * e, oy = c.imagem.cobrir ? 0 : ((q.y0 + q.y1) / 2 - 0.5) * e; M.caixas.push({ alvo: 'imagem', x: ix + ox * Math.cos(rot) - oy * Math.sin(rot), y: iy + ox * Math.sin(rot) + oy * Math.cos(rot), largura: (q.x1 - q.x0) * e, altura: (q.y1 - q.y0) * e, rotacao: c.imagem.rotacao, pl: pImg, de: ag.tImagem, ate: ag.fim.imagem });
      if (c.imagem.veu > 0) { const t = document.createElement('canvas'); t.width = 4; t.height = 96; const g = t.getContext('2d')!, meio = (c.texto.y + c.texto.alturaMax * 0.5) / A; for (let y = 0; y < 96; y++) { g.fillStyle = corFundo; g.globalAlpha = Math.min(1, c.imagem.veu * (0.25 + 0.75 * suave(limitar(1.5 - Math.abs(y / 96 - meio) / 0.24)))); g.fillRect(0, y, 4, 1); } const s = new Sprite(Texture.from(t, true)); s.setSize(L + 200, A + 200); s.position.set(-100, -100); pImg.no.addChild(s); }
      if (colagem && !c.imagem.cobrir) { const f = this.papel('fita', 190, 56, contraste('#e9dcae', corFundo) > 1.25 ? '#e9dcae' : p.destaque, sem + 70); f.position.set(((q.x0 + q.x1) / 2 - 0.5) * LADO, (q.y0 - 0.5) * LADO + 14); f.rotation = (rnd() - 0.5) * 0.5; no.addChild(f); }
    }
    // texto
    const X = c.texto.x, fl = (t: number) => css(par.texto, t), ft = (t: number) => css(par.titulo, t); let y = c.texto.y;
    const medir = document.createElement('canvas').getContext('2d')!, larg = (t: string) => medir.measureText(t).width;
    const cursor: { t: number; x: number; base: number; tam: number; k?: number }[] = [], atras = new Container(); pTxt.env.addChild(atras); const extras: ((tl: number, tg: number) => void)[] = [fundoVivo, luzViva, iluminar(luz, this.bolha, c.iluminacao, sem)];
    const tira = (lista: Peca[], letras: { ch: string; x: number; t: number; fase: number }[], fonte: string, tam: number, x: number, base: number, w: number, h: number, papel: string, tinta: string, t: number, fase: number, cy = base - tam * 0.34) => { // tira de papel com as letras presas nela
      const no = this.papel('tira', w, h, papel, sem + 200 + fase), cx = x + w / 2, dentro = new Container(); for (const l of letras) { const pc = this.peca(l.ch, fonte, tam, l.x, base, tinta, l.t, l.fase); pc.camadas.slice(1).forEach((s) => (s.visible = false)); pc.no.position.set(pc.x - cx, pc.y - cy); dentro.addChild(pc.no); (no as any).letras = [...((no as any).letras ?? []), { no: pc.no, t: l.t }]; } no.addChild(dentro);
      pTxt.env.addChild(no); lista.push({ no, camadas: [], x: cx, y: cy, t, fase, giro: (sorteio(sem * 7 + fase * 31)() - 0.5) * Math.min(0.09, 34 / w) });
    };
    if (ag.palavras.length) {
      const frase = ag.palavras.join(' '), ini = y; medir.font = fl(100); const alvo = (tipo ? 118 : colagem ? 74 : 92) * c.texto.tamanho * (realce === 'tamanho' && ag.destaques.length ? 0.62 : 1), tam = Math.floor(Math.min(alvo, (LT - (colagem ? 50 : 0)) / (larg(frase) / 100))); medir.font = fl(tam); y += tam * (colagem ? 1.1 : 1); let antes = '';
      if (colagem) { const cp = c.fundo === 'papel' || contraste(p.papel, corFundo) < 1.5 ? p.tinta : p.papel, ct = c.texto.cor !== 'auto' ? corLinha : contraste(p.papel, cp) > contraste(p.tinta, cp) ? p.papel : p.tinta; const w = larg(frase) + 50; const letras = ag.palavras.map((q, i) => { const l = { ch: q, x: X + 25 + larg(antes), t: i ? ag.tPalavras[i] : -9, fase: i }; antes += q + ' '; return l; }); tira(M.linha, letras, fl(tam), tam, X, y, w, tam * 1.5, cp, ct, ag.tPalavras[0], 0); y += tam * 0.75; M.caixas.unshift({ alvo: 'linha', x: X + w / 2, y: (ini + y) / 2, largura: w, altura: y - ini, rotacao: 0, pl: pTxt, de: 0, ate: ag.fim.texto }); }
      else { ag.palavras.forEach((w, i) => { if (porLetra) { [...w].forEach((ch, k) => { const pc = this.peca(ch, fl(tam), tam, X + larg(antes + w.slice(0, k + 1)) - larg(ch), y, corLinha, ag.tPalavras[i] + k * ag.passoLetra, i * 7 + k); pTxt.env.addChild(pc.no); M.linha.push(pc); cursor.push({ t: pc.t, x: pc.x + larg(ch) / 2, base: y, tam }); }); antes += w + ' '; return; } const pc = this.peca(w, fl(tam), tam, X + larg(antes), y, corLinha, ag.tPalavras[i], i); pTxt.env.addChild(pc.no); M.linha.push(pc); antes += w + ' '; }); y += tam * 0.24; M.caixas.unshift({ alvo: 'linha', x: X + larg(frase) / 2, y: (ini + y) / 2, largura: larg(frase), altura: y - ini, rotacao: 0, pl: pTxt, de: 0, ate: ag.fim.texto }); }
    }
    if (ag.destaques.length) {
      const forte = ag.destaques.map((w, i) => [w.replace(/[^\p{L}\p{N}]/gu, '').length, i]).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0][1], maius = (t: string) => (par.titulo.caixaAlta ? t.toLocaleUpperCase('pt-BR') : t), palavras = ag.destaques.map(maius), txt = palavras.join(' '), alt = c.texto.alturaMax * c.texto.tamanho, ini = y; let maior = 0, n = 0, wi = 0, base = y;
      medir.font = ft(100); const altLinha = colagem ? par.titulo.altura * 1.28 : par.titulo.altura; let { tam: unico, linhas } = this.ajustar(txt, ft, altLinha, alt, (cheio ? 700 : colagem ? 300 : 430) * c.texto.tamanho, LT * (colagem ? 0.86 : 1));
      // na tipografia cada linha ocupa a largura toda, então cada uma tem o próprio tamanho
      let tams = linhas.map(() => unico), estica = 1; if (cheio) { linhas = realce === 'tamanho' && palavras.length > 1 ? [palavras.slice(0, forte).join(' '), palavras[forte], palavras.slice(forte + 1).join(' ')].filter(Boolean) : this.emLinhas(palavras); medir.font = ft(100); tams = linhas.map((l) => Math.min(620 * c.texto.tamanho, (LT * (colagem ? 0.86 : 1) * Math.min(1, c.texto.tamanho)) / (larg(l) / 100)) * (realce === 'tamanho' && palavras.length > 1 && l !== palavras[forte] ? 0.5 : 1)); const soma = tams.reduce((a, b) => a + b * altLinha, 0); if (soma > alt) tams = tams.map((t) => (t * alt) / soma); estica = colagem ? 1 : limitar(alt / soma, 1, c.texto.tamanho < 0.8 ? 1.5 : alt > 1000 ? 3 : 2.3); tams = tams.map(Math.floor); } // e cresce na vertical até preencher a altura
      linhas.forEach((ln, j) => {
        const tam = tams[j]; medir.font = ft(tam); const sobe = medir.measureText(ln).actualBoundingBoxAscent * estica, folga = colagem ? tam * 0.4 : tam * 0.05; // acento não encosta na linha de cima
        base = j ? base + (cheio && !colagem ? sobe + Math.max(14, tam * 0.07) + (realce === 'sublinhado' ? tam * 0.12 : realce === 'caixa' ? tam * 0.1 : 0) : Math.max(tam * altLinha, sobe + folga)) : y + Math.max(tam * (cheio ? 0.6 : 0.8), sobe + tam * 0.03) + (colagem ? tam * 0.12 : cheio ? 10 : 0); let antes = '', x0 = X;
        for (const w of ln.split(' ')) {
          const t0 = ag.tDestaques[wi], letras = [...w].map((ch, k) => ({ ch, x: x0 + (colagem ? tam * 0.14 : larg(antes)) + larg(w.slice(0, k) + ch) - larg(ch), t: t0 + (porLetra ? k * ag.passoLetra : Math.min(k * ag.passoLetra, 0.3)), fase: n++ })); wi++;
          if (colagem) { const lw = larg(w) + tam * 0.28, op = [p.destaque, p.papel, p.tinta].filter((q) => q !== corFundo), cp = op[(wi + indice) % op.length], ct = c.texto.corDestaque !== 'auto' ? corForte : [p.tinta, p.papel].sort((a, b) => contraste(b, cp) - contraste(a, cp))[0]; const md = medir.measureText(w), topo = Math.max(tam * 0.92, md.actualBoundingBoxAscent + tam * 0.12), pe = Math.max(tam * 0.24, md.actualBoundingBoxDescent + tam * 0.1); /* o papel cobre acento e cedilha */ tira(M.titulo, letras.map((l) => ({ ...l, t: -9 })), ft(tam), tam, x0, base, lw, topo + pe, cp, ct, t0, 10 + wi, base + (pe - topo) / 2); x0 += lw + tam * 0.1; maior = Math.max(maior, x0 - X); }
          else { const eForte = wi - 1 === forte, lw = larg(w), xw = x0 + larg(antes), auto = c.texto.corDestaque === 'auto'; let tinta = realce === 'nenhum' ? corForte : realce === 'cor' ? (eForte ? (auto ? corRealce : corForte) : c.texto.cor === 'auto' ? legivel : corLinha) : auto ? legivel : corForte;
            if (eForte && realce === 'caixa') { const cb = auto ? corRealce : corForte, cx = cb === legivel ? corFundo : cb, g = new Graphics().rect(0, 0, lw + tam * 0.16, sobe + tam * 0.2).fill(cx === corFundo ? legivel : cx); tinta = [p.papel, p.tinta].sort((a, b) => contraste(b, cx === corFundo ? legivel : cx) - contraste(a, cx === corFundo ? legivel : cx))[0]; g.position.set(xw - tam * 0.08, base - sobe - tam * 0.09); g.scale.x = 0; atras.addChild(g); extras.push((tl) => { g.scale.x = CURVAS['expo.out'](limitar((tl - t0) / 0.45)); }); }
            if (eForte && realce === 'sublinhado') { const e = Math.max(14, Math.min(34, tam * 0.075)), risco = rabiscoMao(atras, 'sublinhado', lw, e * 1.5, auto ? corRealce : corForte, sem, e), no = atras.children[atras.children.length - 1]; no.position.set(xw + lw / 2, base + e * 1.25); const fimW = Math.max(...letras.map((l) => l.t)); extras.push((tl) => risco(CURVAS['cubic.out'](limitar((tl - fimW - 0.15) / 0.4)), 0)); }
            for (const l of letras) { if (maquina) cursor.push({ t: l.t, x: l.x + larg(l.ch), base, tam, k: estica }); const pc = this.peca(l.ch, ft(tam), tam, l.x, base, tinta, l.t, l.fase); pc.k = estica; pc.y = base - tam * 0.35 * estica; pTxt.env.addChild(pc.no); M.titulo.push(pc); } antes += w + ' '; maior = Math.max(maior, larg(antes.trim())); }
        }
      });
      const fimY = base + tams[tams.length - 1] * (colagem ? 0.3 : 0.08); M.caixas.unshift({ alvo: 'destaque', x: X + maior / 2, y: (ini + fimY) / 2, largura: maior, altura: fimY - ini, rotacao: 0, pl: pTxt, de: 0, ate: ag.fim.texto });
    }
    if (maquina && cursor.length) { const g = new Graphics().rect(0, 0, 1, 1).fill(corRealce); pTxt.env.addChild(g); extras.push((tl) => { const v = cursor.filter((q) => tl >= q.t), q = v[v.length - 1] ?? cursor[0], digitando = v.length < cursor.length; g.visible = tl > 0 && (digitando || Math.floor(tl * 2.6) % 2 === 0); g.position.set(q.x + q.tam * 0.06, q.base - q.tam * 0.74 * (q.k ?? 1)); g.scale.set(Math.max(8, q.tam * 0.07), q.tam * 0.84 * (q.k ?? 1)); }); }
    // legenda no lugar do título: a fala em grupos curtos, na mesma posição
    if (ag.grupos.length) { const no = new Container(); no.position.set(X + LT / 2, c.texto.y + 160); pTxt.env.addChild(no); const x = montarTexto(this, no, { modo: 'legenda', texto: '', fonte: par.titulo, tamanho: 110 * c.texto.tamanho, largura: LT, alinhar: 'centro', cor: c.texto.cor === 'auto' ? corFundo : corLinha, forte: c.texto.corDestaque !== 'auto' ? corForte : contraste(p.destaque, legivel) >= 1.8 ? p.destaque : corFundo, fundo: legivel, colagem, sem: sem + 900, corPapel: null, corNoPapel: corFundo, atraso: 0 }, { t0: 0, fim: ag.fim.texto, palavras: [], t: [], passoLetra: 0, grupos: ag.grupos }, c.movimento.atraso ? ({ ...c.movimento, tipo: c.movimento.entrada, duracao: ag.entrada } as Mov) : ({ ...c.movimento, tipo: 'nenhuma', duracao: ag.entrada } as Mov)); extras.push(x.atualizar); M.caixas.push({ alvo: 'destaque', x: X + LT / 2 + x.cx, y: c.texto.y + 160 + x.cy, largura: x.w, altura: x.h, rotacao: 0, pl: pTxt, de: 0, ate: ag.fim.texto }); }
    { const b = M.caixas.filter((q) => q.pl === pTxt); if (b.length) { const x0 = Math.min(...b.map((q) => q.x - q.largura / 2)), x1 = Math.max(...b.map((q) => q.x + q.largura / 2)), y0 = Math.min(...b.map((q) => q.y - q.altura / 2)), y1 = Math.max(...b.map((q) => q.y + q.altura / 2)); pTxt.px = (x0 + x1) / 2; pTxt.py = (y0 + y1) / 2; } if (c.texto.modo === 'bloco') [...M.linha, ...M.titulo].forEach((q) => { q.centro = [pTxt.px, pTxt.py]; q.fase = 0; }); }
    for (const [k, pl] of [['forma', pForma], ['imagem', pImg], ['texto', pTxt], ['etiqueta', pEt]] as const) { pl.rot = (P[k].rotacao * Math.PI) / 180; const de = { forma: ag.tForma, imagem: ag.tImagem, texto: 0, etiqueta: ag.tEtiqueta }[k]; extras.push((tl, tg) => envolver(pl.env, { x: pl.px, y: pl.py, rot: pl.rot, esc: 1, px: pl.px, py: pl.py }, P[k], de, ag.fim[k], P[k].fim !== null, tl, tg, bt, sem)); }

    // itens livres
    const desls = new Map<string, { x: number; y: number; maoE: number[]; maoD: number[]; area: number[] }>();
    const focos = c.itens.filter((i) => i.foco.de !== null).map((i) => ({ de: i.foco.de!, ate: i.foco.ate ?? c.duracao })).sort((a, b) => a.de - b.de), qps = { lisa: 0, dois: 12, tres: 8 }[c.cadencia], passo = (tl: number) => (qps && tl > 0 ? Math.floor(tl * qps + 1e-6) / qps + 0.5 / 30 : tl); // quadro a quadro: a figura muda poucas vezes por segundo, a câmera continua lisa
    for (const i of c.itens) {
      const pl = livres.get(i.id)!, ai = agendaItem(c, i), no = new Container(), dentro = new Container(), rot = (i.rotacao * Math.PI) / 180; if (i.oculto) pl.no.visible = false; no.addChild(dentro); pl.env.addChild(no); let maos: (() => number[]) | null = null, fator = 1, alinhado = 0, puxa = 0; const desl = { x: 0, y: 0, maoE: [0, 0], maoD: [0, 0], area: [0, 0, 0, 0] }; desls.set(i.id, desl); let caixa = { cx: 0, cy: 0, w: i.largura, h: i.altura }, mover: (tl: number, tg: number) => void;
      const cf = i.cor === 'auto' ? (i.tipo === 'forma' ? (contraste(p.destaque, corFundo) >= 1.6 ? p.destaque : legivel) : null) : corDe(p, i.cor), si = sem + 3000 + c.itens.indexOf(i) * 53;
      if (i.tipo === 'texto') {
        const papelCor = i.fundo === 'nenhum' ? null : i.fundo !== 'auto' ? corDe(p, i.fundo) : colagem ? (contraste(p.papel, corFundo) < 1.5 ? p.tinta : p.papel) : i.modo === 'legenda' ? (contraste(p.tinta, corFundo) < 1.5 ? p.papel : p.tinta) : null, base = papelCor ?? corFundo, bom = [p.papel, p.tinta].sort((a, b) => contraste(b, base) - contraste(a, base))[0];
        const cor = cf ?? (i.papel === 'titulo' && !papelCor && i.modo !== 'legenda' ? corTitulo : bom), f = F(i.fonte, i.papel);
        const sb = this.sombraTexto; if (papelCor) this.sombraTexto = 0; const x = montarTexto(this, dentro, { modo: i.modo, texto: i.texto, fonte: f, tamanho: i.tamanho, largura: i.largura, alinhar: i.alinhar, cor, forte: contraste(p.destaque, base) >= 1.8 ? p.destaque : cor, fundo: papelCor, colagem, sem: si, corPapel: null, corNoPapel: base, atraso: i.atraso }, ai, i.entrada); this.sombraTexto = sb; caixa = x; mover = x.atualizar;
      } else {
        let gira: Container | undefined, vivo: ((tl: number) => void) | null = null;
        const mao = i.tipo === 'forma' && ehMao(i.forma) ? rabiscoMao(dentro, i.forma, i.largura, i.altura, cf!, si) : null; if (mao) { /* desenhado aos poucos, abaixo */ } else if (i.tipo === 'imagem' && i.arquivo) { let q: ReturnType<Motor['area']>; if (i.personagem || i.acao !== 'nenhuma' || i.quadros.colunas * i.quadros.linhas > 1 || i.traco > 0) { const a = this.ator(i, dentro, M, velha, c, si, ai.t0); q = a.q; if (i.apoio === 'base') fator = Math.min(1, (((q.y1 - q.y0) / (q.x1 - q.x0)) * 1.1) ** 0.45); vivo = a.atualizar; maos = a.maos; } else q = this.figura(i as Tratamento, dentro, M, velha, colagem); if (i.cobrir) { fator = Math.max(L / ((q.x1 - q.x0) * LADO), A / ((q.y1 - q.y0) * LADO)) * 1.12; dentro.pivot.set(((q.x0 + q.x1) / 2 - 0.5) * LADO, ((q.y0 + q.y1) / 2 - 0.5) * LADO); } if (i.pilha > 0) alinhado = this.empilhar(c, i); else if (i.apoio === 'base' && !i.cobrir) { alinhado = -(q.y1 - 0.5) * LADO * i.escala * fator; puxa = -((q.x0 + q.x1) / 2 - 0.5) * LADO * i.escala * fator * (i.espelhar ? -1 : 1); } caixa = { cx: i.cobrir ? 0 : ((q.x0 + q.x1) / 2 - 0.5) * LADO * fator, cy: i.cobrir ? 0 : ((q.y0 + q.y1) / 2 - 0.5) * LADO * fator, w: (q.x1 - q.x0) * LADO * fator, h: (q.y1 - q.y0) * LADO * fator }; }
        else if (i.forma === 'papel') dentro.addChild(this.papel('quadrado', i.largura, i.altura, cf!, si)); else if ((vivo = desenharCenario(dentro, i.forma, i.largura, i.altura, cf!, si))) { /* cenário */ }
        else if (colagem && ['circulo', 'quadrado', 'arco'].includes(i.forma)) dentro.addChild(this.papel(i.forma as Recorte, i.largura, i.altura, cf!, si)); else gira = desenharForma(dentro, i.forma, i.largura, i.altura, cf!);
        const curvaI = curvaDe(i.entrada), D = i.tipo === 'imagem' ? 1 : 0.8; mover = (tl) => { const b = limitar((tl - ai.t0) / i.entrada.duracao), traca = mao && i.entrada.tipo === 'tracar', m = entrada(traca ? { ...i.entrada, tipo: 'surgir' } : i.entrada, 1 - curvaI(b), [900 * D, 1300 * D, 1000 * D], 'direita', -0.9); dentro.visible = i.entrada.tipo === 'nenhuma' ? tl >= ai.t0 - 1e-6 : b > 0; dentro.position.set(m.dx / i.escala, m.dy / i.escala); dentro.scale.set(Math.max(0, m.s) * fator * (i.espelhar ? -1 : 1), Math.max(0, m.s) * fator); if (dentro.visible) vivo?.(tl); dentro.rotation = m.r + (colagem ? tremidinha(tl, si) * 1.4 : 0); dentro.alpha = i.entrada.tipo === 'nenhuma' ? 1 : i.entrada.tipo === 'surgir' ? curvaI(b) : limitar(b * 7); if (gira) gira.rotation = tl * 0.22; if (mao) { if (traca) dentro.alpha = 1; mao(traca ? curvaI(b) : 1, Math.floor(tl * 5) % 3); } };
      }
      const amb = i.tipo === 'imagem' && i.ambiente > 0 && c.cenario ? this.corDoLugar(c.cenario, i.ambiente) : null; if (amb) no.tint = (amb[0] << 16) | (amb[1] << 8) | amb[2]; const cam = i.caminho, cCam = curvaDe({ curva: cam.curva, bezier: [0.2, 0.8, 0.2, 1] }), fim = focos.length ? focos : null; extras.push((tl, tg) => { if (i.tipo !== 'texto') tl = passo(tl); mover(tl, tg); envolver(no, { x: i.x, y: i.y, rot, esc: i.escala, px: 0, py: 0 }, i, ai.t0, ai.fim, i.fim !== null, tl, tg, bt, si, [c.imagem && !c.imagem.cobrir ? ix : 540, c.imagem && !c.imagem.cobrir ? iy : 1200]);
        desl.x = puxa; desl.y = alinhado; if (cam.tipo !== 'nenhum') { const { p, giro } = andamento(cam, tl, ai.t0, c.duracao, cCam), co = Math.cos(giro), se = Math.sin(giro), X = cam.dx * p, Y = cam.dy * p; desl.x += giro ? X * co - Y * se * 0.8 + Math.sin(giro) * 330 * p : X; desl.y += giro ? X * se * 0.4 + Y * co : Y; no.rotation += ((cam.rotacao * Math.PI) / 180) * p + giro * 0.5; no.scale.set(no.scale.x * (1 + (cam.escala - 1) * p), no.scale.y * (1 + (cam.escala - 1) * p)); } if (i.prende) { const d = desls.get(i.prende); if (d) { desl.x += d.x; desl.y += d.y; if (i.prendeEm === 'ponto') { const [ax, ay, aw, ah] = d.area; desl.x += ax + (i.noPonto[0] - 0.5) * aw; desl.y += ay + (i.noPonto[1] - 0.5) * ah; } else if (i.prendeEm !== 'corpo') { desl.x += d[i.prendeEm][0]; desl.y += d[i.prendeEm][1]; } } } no.x += desl.x; no.y += desl.y; { const k = Math.abs(no.scale.y); desl.area = [caixa.cx * k, caixa.cy * k, caixa.w * k, caixa.h * k]; } if (maos) { const k = i.escala * fator, e = i.espelhar ? -1 : 1, m = maos(); desl.maoE = [m[0] * k * e, m[1] * k]; desl.maoD = [m[2] * k * e, m[3] * k]; }
        if (fim && i.tipo === 'imagem') { let k = 1, g = 0; const [d0, d1] = [fim[0].de, fim[fim.length - 1].ate]; if (tl > d0 - 0.15 && tl < d1 + 0.2) { const meu = i.foco.de !== null ? limitar((tl - i.foco.de) / 0.18) * limitar(((i.foco.ate ?? c.duracao) - tl) / 0.18 + 1) : 0, geral = limitar((tl - d0 + 0.15) / 0.2) * limitar((d1 + 0.2 - tl) / 0.2); g = meu; k = 1 - geral * (1 - meu) * 0.58; } const [R, G, B] = (amb ?? [255, 255, 255]).map((v) => Math.round(v * k)); no.tint = (R << 16) | (G << 8) | B; if (g) no.scale.set(no.scale.x * (1 + 0.07 * g), no.scale.y * (1 + 0.07 * g)); } });
      const co = Math.cos(rot), se = Math.sin(rot); M.caixas.push({ alvo: i.id, x: i.x + (caixa.cx * co - caixa.cy * se) * i.escala, y: i.y + (caixa.cx * se + caixa.cy * co) * i.escala, desl, largura: Math.max(20, caixa.w * i.escala), altura: Math.max(20, caixa.h * i.escala), rotacao: i.rotacao, pl, de: ai.t0, ate: i.fim ?? 1e9 });
    }
    // etiqueta e fio, sempre na área segura do topo
    if (c.etiqueta.trim()) { const g = this.glifo(c.etiqueta, css(par.texto, 44), 44), pad = 14; const s = new Sprite(g.nitido); s.setSize(Math.ceil(g.larg + pad * 2), Math.ceil(44 * 1.5 + pad * 2)); s.position.set(MARGEM - pad, 342 - 44 * 1.05 - pad + 10); s.tint = corLinha; pEt.env.addChild(s); M.etiqueta = s; pEt.px = MARGEM + g.larg / 2; pEt.py = 328; M.caixas.push({ alvo: 'etiqueta', x: MARGEM + g.larg / 2, y: 328, largura: g.larg, altura: 48, rotacao: 0, pl: pEt, de: ag.tEtiqueta, ate: ag.fim.etiqueta }); const x0 = MARGEM + g.larg + 24; M.fio.rect(0, 0, L - MARGEM - x0, 3).fill(corLinha); M.fio.position.set(x0, 337); } else { M.fio.rect(0, 0, LARG_TEXTO, 3).fill(corLinha); M.fio.position.set(MARGEM, 337); }
    pEt.env.addChild(M.fio);
    // partículas com semente
    const qtd = { nenhuma: 0, vapor: 26, brasas: 46, farinha: 70, brilhos: 26, poeira: 44, respingos: 34, neve: 90 }[c.particulas];
    for (let i = 0; i < qtd; i++) { const s = new Sprite(c.particulas === 'brilhos' ? this.estrela : this.bolha); s.anchor.set(0.5); s.tint = c.particulas === 'brilhos' ? (i % 3 ? '#ffffff' : p.destaque) : c.particulas === 'brasas' || c.particulas === 'respingos' ? p.destaque : c.particulas === 'poeira' ? '#ffe9c4' : c.particulas === 'neve' ? '#ffffff' : c.fundo === 'papel' && c.particulas === 'vapor' ? '#ffffff' : c.fundo === 'papel' ? p.tinta : '#ffffff'; pPart.env.addChild(s); M.particulas.push({ s, a: rnd(), b: rnd(), c: rnd(), d: rnd() }); }

    const curva = curvaDe(c.movimento), I = c.movimento.intensidade, mv: Mov = { ...c.movimento, tipo: c.movimento.entrada, duracao: ag.entrada };
    const mvT: Mov = maquina ? { ...mv, tipo: 'nenhuma' } : mv, entrar = (pc: Peca, tl: number, escala: number) => movimentar(pc, tl, escala, mvT, curva, sem);
    M.atualizar = (tl, tg) => { const tt = tl;
      if (colagem) tl = Math.floor(tl * 12 + 1e-6) / 12 + 1 / 24;
      const q = limitar(tl / c.duracao, 0, 1.3); let z = 1, cx = 0, cy = 0, cr = 0; const ci = c.camera.intensidade, vida = c.camera.vida, esp = c.camera.espalhar;
      if (c.camera.tipo === 'aproximar') z = 1 + 0.14 * ci * q; else if (c.camera.tipo === 'afastar') z = 1 + 0.14 * ci * (1 - q); else if (c.camera.tipo === 'deslocar') { cx = (0.5 - q) * 150 * ci; z = 1 + 0.03 * ci; } else if (c.camera.tipo === 'tremor') { cx = tremor(tl * 9, 1) * 13 * ci; cy = tremor(tl * 9, 2) * 13 * ci; cr = tremor(tl * 7, 3) * 0.011 * ci; z = 1 + 0.02 * ci; }
      else if (c.camera.tipo === 'sobrevoo') { z = 1 + 0.17 * ci * (1 - suave(q)); cy = (suave(q) - 0.5) * 210 * ci; cr = (0.5 - q) * 0.05 * ci; } else if (c.camera.tipo === 'orbita') { const w = (q - 0.5) * 2.2; cx = Math.sin(w) * 120 * ci; cr = -Math.sin(w) * 0.022 * ci; z = 1 + 0.05 * ci + 0.05 * ci * Math.cos(w); }
      if (vida > 0) { cx += tremor(tl * 0.8, 11) * 17 * vida; cy += tremor(tl * 0.7, 12) * 15 * vida; cr += tremor(tl * 0.6, 13) * 0.006 * vida; z += 0.02 * vida * q + 0.006 * vida; }
      for (const { no, k: k0 } of M.planos) { const k = k0 < 0.2 ? k0 : Math.max(0.12, 1 + (k0 - 1) * esp); no.scale.set(1 + (z - 1) * k); no.position.set(L / 2 + cx * k, A / 2 + cy * k); no.rotation = cr * k; }
      M.linha.forEach((x) => entrar(x, tl, 0.6)); M.titulo.forEach((x) => entrar(x, tl, 1));
      if (tipo) { const pulso = Math.exp(-((tg / bt) % 1) * 6) * 0.045 * I * c.texto.pulso, bal = c.texto.balanco; M.titulo.forEach((x) => { if (!x.no.visible) return; const f = limitar((tl - x.t - ag.entrada) * 2); x.no.y += Math.sin(tl * 3.4 - x.fase * 0.6) * 9 * I * f * bal; x.no.rotation += Math.sin(tl * 2.6 - x.fase * 0.7) * 0.018 * I * f * bal; x.no.scale.set(x.no.scale.x * (1 + pulso * f), x.no.scale.y * (1 + pulso * f)); }); }
      for (const f of M.filas) f.no.position.set(((f.dir * tl * 90) % f.passo + f.passo) % f.passo - f.passo * 0.5, f.y);
      for (const s of M.restos) { const e = curva(limitar((tl - s.t) / (ag.entrada * 1.1))), lado = Math.sign(s.x - 540); s.no.position.set(s.x + lado * 500 * (1 - e), s.y); s.no.rotation = s.r + (1 - e) * 0.6 * lado + tremidinha(tl, s.x); }
      const eF = curva(limitar((tl - ag.tForma) / (ag.entrada * 1.1))); if (M.forma) { M.forma.scale.set(Math.max(0, 1 - (1 - eF) * Math.min(1, 0.4 + I * 0.6))); M.forma.alpha = limitar((tl - ag.tForma) * 12); if (colagem) M.forma.rotation = (1 - eF) * 0.5 + tremidinha(tl, 3) + 0.05 * (indice % 2 ? 1 : -1); } if (M.raios) M.raios.rotation = tl * 0.22;
      if (M.imagem && c.imagem) { const tl = passo(tt);
        const b = limitar((tl - ag.tImagem) / (ag.entrada * 1.2)), n = M.imagem.no, { dx, dy, s, r } = entrada(c.imagem.cobrir ? { ...mv, tipo: 'surgir' } : mv, 1 - curva(b), [900, 1300, 1000], 'direita', -0.9); n.visible = b > 0 || mv.tipo === 'nenhuma';
        n.alpha = mv.tipo === 'nenhuma' ? 1 : c.imagem.cobrir ? limitar(b * 4) : mv.tipo === 'surgir' ? curva(b) : limitar(b * 7); n.position.set(c.imagem.x + dx, c.imagem.y + dy); n.scale.set(Math.max(0, M.escImg * s)); n.rotation = (c.imagem.rotacao * Math.PI) / 180 + r + (colagem ? tremidinha(tl, 5) * 1.4 : c.imagem.cobrir ? 0 : Math.sin(tl * 1.5 + indice) * 0.012);
      }
      if (M.fantasma) M.fantasma.x = L / 2 + (0.5 - q) * 90;
      for (const f of extras) f(tl, tg);
      const ef = CURVAS['expo.out'](limitar((tl - ag.tEtiqueta) / 0.7)); M.fio.scale.x = ef; M.etiqueta.alpha = ef;
      for (const k of M.particulas) {
        if (c.particulas === 'vapor') { const vida = (tl * (0.3 + k.a * 0.15) + k.b) % 1; k.s.position.set(ix + (k.c - 0.5) * 480 + Math.sin(vida * 5 + k.d * 6) * 42, iy - 130 - vida * 480); const t = 90 + vida * 230; k.s.setSize(t, t * 1.35); k.s.alpha = Math.sin(vida * Math.PI) * 0.17 * limitar((tl - ag.tImagem) * 3); }
        else if (c.particulas === 'brilhos') { const f = Math.max(0, Math.sin(tl * (1.6 + k.a * 2.4) + k.b * 6.28)) ** 3, t = (50 + k.d * 130) * (0.4 + 0.6 * f); k.s.position.set(k.a * 1080, k.c * 1920); k.s.setSize(t, t); k.s.alpha = f * 0.95; }
        else if (c.particulas === 'brasas') { const vida = (tl * (0.35 + k.a * 0.35) + k.b) % 1; k.s.position.set(ix + (k.c - 0.5) * 420 + Math.sin(vida * 7 + k.d * 6) * 95 * vida, iy + 90 - vida * 1000); const t = (12 + k.d * 20) * (1 - vida * 0.6); k.s.setSize(t, t); k.s.alpha = limitar((1 - vida) * 1.6) * limitar(tl * 3); }
        else if (c.particulas === 'poeira') { const perto = k.d > 0.86, z = 0.4 + k.d; k.s.blendMode = 'add'; k.s.position.set((k.a * 1300 + tl * (k.c - 0.4) * 46 * z + Math.sin(tl * 0.7 + k.b * 9) * 24 + 2600) % 1300 - 110, (k.b * 2100 - tl * 22 * z + 4200) % 2100 - 90); const t = perto ? 90 + k.c * 90 : 7 + k.c * 15; k.s.setSize(t, t); k.s.alpha = (perto ? 0.1 : 0.55) * (0.55 + 0.45 * Math.sin(tl * 1.3 + k.a * 20)); }
        else if (c.particulas === 'respingos') { const v = tl - 0.15 - k.b * 0.12, a = -Math.PI * (0.08 + 0.84 * k.a), f = 760 + k.c * 900; k.s.visible = v > 0; k.s.position.set(ix + Math.cos(a) * f * v * 0.8, iy + 40 + Math.sin(a) * f * v + 1150 * v * v); const t = 16 + k.d * 40; k.s.setSize(t, t * (1.1 + Math.min(1, v))); k.s.alpha = limitar(1.5 - v); }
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
    const pintar = (m: Montada, tempo: number, alvo: RenderTexture) => { m.atualizar(tempo, t); this.render.render({ container: m.raiz, target: alvo, clear: true }); };
    pintar(mA, cruza ? t - it[i - 1].inicio : tl, this.rtA); const u = this.u;
    u.uTipo = 0; u.uQuadro = Math.floor((n * 30) / this.receita.formato.fps); u.uSem = this.receita.semente; u.uGrao = atual.cena.acabamento.grao ?? this.receita.estilo.grao;
    if (cruza) {
      const mB = this.obter(i); pintar(mB, tl, this.rtB); const p = (tl + 0.5 / this.receita.formato.fps) / tr.duracao, e = suave(p);
      u.uTipo = { 'varrer-cima': 1, circulo: 2, chicote: 3, 'zoom-desfoque': 4, rasgo: 5, piscada: 6, deslizar: 7 }[tr.tipo as string]; u.uP = e; u.uVel = Math.sin(Math.PI * limitar(p)) ** 2; u.uBorda = rgb(this.receita.paleta.papel); u.uCentro = new Float32Array([atual.cena.imagem?.x ?? 540, atual.cena.imagem?.y ?? 1100]);
    }
    this.final.shader!.resources.u.update(); this.render.render({ container: this.final, clear: true, transform: new Matrix(), ...(alvo ? { target: alvo } : {}) });
  }
  /** Caixas dos elementos no instante t, da frente para o fundo, em repouso e já com a câmera aplicada. */
  caixas(t: number): Caixa[] {
    const i = Math.max(0, this.tl.itens.findLastIndex((x) => t >= x.inicio - 1e-6)), m = this.obter(i), tl = t - this.tl.itens[i].inicio; m.atualizar(tl, t); const ordem = camadas(m.cena).reverse().flatMap((n) => (n === 'texto' ? ['destaque', 'linha'] : [n]));
    return m.caixas.filter((c) => c.pl.no.visible).map(({ pl: q, de, ate, desl, ...c }) => { if (desl) { c.x += desl.x; c.y += desl.y; }
      const cr = Math.cos(q.rot), sr = Math.sin(q.rot), bx = c.x - q.px, by = c.y - q.py, livre = q.rot !== 0; if (livre) { c.x = q.px + bx * cr - by * sr; c.y = q.py + bx * sr + by * cr; }
      const pl = q.no, s = pl.scale.x, co = Math.cos(pl.rotation), se = Math.sin(pl.rotation), dx = (c.x - L / 2) * s, dy = (c.y - A / 2) * s; return { ...c, visivel: tl >= de - 1e-6 && tl <= ate, cena: m.cena.id, x: pl.x + dx * co - dy * se, y: pl.y + dx * se + dy * co, largura: c.largura * s, altura: c.altura * s, rotacao: c.rotacao + ((pl.rotation + q.rot) * 180) / Math.PI };
    }).sort((a, b) => ordem.indexOf(a.alvo) - ordem.indexOf(b.alvo));
  }
  /** Espera a placa terminar, para a medição de tempo ser real. */
  terminar() { const gl = this.render.gl; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
  destruir() { this.cenas.forEach((m, id) => { this.soltar(m); this.cenas.delete(id); }); this.limparTexturas(); this.imagens.forEach((x) => x.tex.destroy(true)); this.imagens.clear(); this.rtA.destroy(true); this.rtB.destroy(true); this.y?.rgb.destroy(true); this.y?.yuv.destroy(true); this.render.destroy(); }
}
