import { gerarSom, type Estereo } from './som';
let vozes: Record<string, Estereo> = {};
self.onmessage = (e: MessageEvent) => { const { n, receita, novas } = e.data; if (novas) vozes = novas; try { const s = gerarSom(receita, vozes); (self as any).postMessage({ n, ...s }, s.canais.map((c) => c.buffer)); } catch (x) { (self as any).postMessage({ n, erro: String((x as Error).message ?? x) }); } };
