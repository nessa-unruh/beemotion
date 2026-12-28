// Reprodução da prévia. O relógio é o do som, então imagem e áudio não se separam.
import type { Motor } from './motor'; import { paraBuffer, type Estereo } from './som'; import type { Receita } from '../nucleo/receita'; import Trabalhador from './som-worker?worker&inline';
let serie = 0, w: Worker | null = null, enviadas = '', conta = 0; const espera = new Map<number, { ok: (c: Estereo) => void; erro: (e: Error) => void }>();
function pedirSom(receita: Receita, vozes: Record<string, Estereo>, versao: string): Promise<Estereo> {
  if (!w) { w = new Trabalhador(); w.onmessage = (e) => { const p = espera.get(e.data.n); espera.delete(e.data.n); e.data.erro ? p?.erro(new Error(e.data.erro)) : p?.ok(e.data.canais); }; w.onerror = (e) => { espera.forEach((p) => p.erro(new Error(e.message || 'O som não pôde ser gerado'))); espera.clear(); w = null; enviadas = ''; }; }
  const n = ++conta, novas = versao === enviadas ? undefined : vozes; enviadas = versao; return new Promise((ok, erro) => { espera.set(n, { ok, erro }); w!.postMessage({ n, receita, novas }); });
}
export class Tocador {
  tocando = false; t = 0; private ctx: AudioContext | null = null; private fonte: AudioBufferSourceNode | null = null; private som: AudioBuffer | null = null; private zero = 0; private ate = Infinity; private chave = ''; private pedido = 0; private n = 0; private fila: Promise<void> = Promise.resolve(); private id = ++serie;
  constructor(private motor: Motor, private ao: { aoQuadro?: (t: number) => void; aoParar?: (t: number) => void; aoSom?: () => void } = {}) {}
  /** Chamar depois de mudar receita ou recursos. Refaz o som em segundo plano, só se algo dele mudou, e avisa por `aoSom`. */
  atualizar(): Promise<void> {
    const r = this.motor.receita, chave = JSON.stringify([r.audio, r.semente, r.cenas.map((c) => [c.duracao, c.voz, c.transicao, c.movimento, c.texto.linha, c.texto.destaque, !!c.imagem, c.efeito, c.texto.modo, c.sons, c.sonsAuto, c.partes.imagem.inicio, c.partes.imagem.oculto, c.partes.texto.inicio, c.partes.texto.oculto, c.itens.map((i) => [i.tipo, i.inicio, i.som, i.oculto, i.modo, i.texto, i.atraso])])]) + this.motor.versaoVozes;
    if (chave === this.chave) return this.fila; this.chave = chave; const n = ++this.n;
    this.fila = pedirSom(r, this.motor.recursos.vozes, `${this.id}-${this.motor.versaoVozes}`).then((canais) => { if (n !== this.n) return this.fila; this.som = paraBuffer(canais); if (this.tocando) this.ligar(this.agora()); this.ao.aoSom?.(); });
    this.fila.catch(() => { if (n === this.n) this.chave = ''; }); return this.fila;
  }
  private ligar(x: number) { if (this.fonte) { this.fonte.stop(); this.fonte.disconnect(); } const c = this.ctx!; this.fonte = c.createBufferSource(); this.fonte.buffer = this.som; this.fonte.connect(c.destination); this.zero = c.currentTime + 0.03 - x; this.fonte.start(c.currentTime + 0.03, Math.min(x, this.som!.duration)); }
  private agora() { return Math.max(0, this.ctx!.currentTime - (this.ctx!.outputLatency || 0) - this.zero); }
  async tocar(de = this.t >= this.motor.tl.total - 0.05 ? 0 : this.t, ate = Infinity) {
    const n = ++this.pedido; this.ctx ??= new AudioContext({ sampleRate: 48000 }); await this.ctx.resume(); if (n !== this.pedido) return; this.motor.preparar(de); await this.atualizar(); if (n !== this.pedido) return; this.ate = ate; this.t = de; this.ligar(de);
    if (!this.tocando) { this.tocando = true; requestAnimationFrame(this.quadro); }
  }
  private quadro = () => {
    if (!this.tocando) return; const fim = Math.min(this.ate, this.motor.tl.total - 0.001); this.t = this.agora(); const acabou = this.t >= fim; if (acabou) this.t = fim;
    this.motor.desenhar(this.t); this.ao.aoQuadro?.(this.t); if (acabou) this.parar(); else requestAnimationFrame(this.quadro);
  };
  parar() { this.pedido++; if (!this.tocando) return; this.tocando = false; this.fonte?.stop(); this.fonte = null; this.ao.aoParar?.(this.t); }
  irPara(t: number) { this.parar(); this.t = Math.max(0, Math.min(this.motor.tl.total - 0.001, t)); this.motor.desenhar(this.t); }
  /** Forma de onda do último som pronto. Vazia até o primeiro `aoSom`. */
  picos(n: number) { if (!this.som) { this.atualizar(); return new Float32Array(0); } const c = this.som.getChannelData(0), p = Math.max(1, Math.floor(c.length / n)); return Float32Array.from({ length: n }, (_, i) => { let m = 0; for (let j = i * p; j < (i + 1) * p; j += 4) m = Math.max(m, Math.abs(c[j] ?? 0)); return m; }); }
  destruir() { this.parar(); this.ctx?.close(); this.ctx = null; }
}
