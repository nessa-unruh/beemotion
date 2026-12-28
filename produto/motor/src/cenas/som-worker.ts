import { gerarSomCenas } from './som'; import type { Estereo } from '../motor/som';
let sons: Record<string, Estereo> = {};
self.onmessage = (e: MessageEvent) => { const { n, video, novos } = e.data; if (novos) sons = novos; try { const s = gerarSomCenas(video, sons); (self as any).postMessage({ n, ...s }, s.canais.map((c) => c.buffer)); } catch (x) { (self as any).postMessage({ n, erro: String((x as Error).message ?? x) }); } };
