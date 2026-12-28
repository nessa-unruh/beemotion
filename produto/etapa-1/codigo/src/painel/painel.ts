import './painel.css';
import base from '../../receitas/padaria.json';
import { Motor, contraste } from '../motor/motor'; import { carregarFontes } from '../motor/fontes'; import { carregarImagens } from '../imagens';
import { aplicarAjustes, lerCaminho, Receita, type Ajustes } from '../motor/receita'; import { agenda, eventos } from '../motor/tempo';
import { gerarSom, paraBuffer } from '../motor/som'; import { exportar, conferir } from '../motor/exportar'; import { DA_CENA, DO_VIDEO, type Controle } from './controles';

const el = <K extends keyof HTMLElementTagNameMap>(t: K, p: Record<string, any> = {}, ...f: (Node | string)[]) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) k in e ? ((e as any)[k] = v) : e.setAttribute(k, v); e.append(...f); return e; };
const num = (v: number, c = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const app = document.getElementById('app')!, original = Receita.parse(base);
let ajustes: Ajustes = {}, passado: Ajustes[] = [], futuro: Ajustes[] = [], receita = original, motor: Motor, imagens: any, sel = 0, t = 1.7, aba: 'cena' | 'video' = 'cena', todas = false, ultimoGesto = '';

// ---------- telas ----------
const palco = el('canvas'), segura = el('div', { className: 'segura', hidden: true }), agulha = el('div', { className: 'agulha' }), blocos = el('div', { className: 'blocos' }), onda = el('canvas'), trilho = el('div', { className: 'trilho', tabIndex: 0, role: 'slider', ariaLabel: 'Posição no vídeo' }, blocos, onda, agulha);
const bt = (txt: string, fn: () => void, p = {}) => el('button', { textContent: txt, onclick: fn, ...p });
const bDes = bt('Desfazer', () => desfazer(), { title: 'Ctrl+Z' }), bRef = bt('Refazer', () => refazer(), { title: 'Ctrl+Shift+Z' }), bOrig = bt('Voltar ao original', () => mudar({}, 'original')), bTocar = bt('Tocar', () => (tocando ? parar() : tocar())), relogio = el('span', { className: 'rel' });
const listaCenas = el('nav', { className: 'cenas', ariaLabel: 'Cenas' }), campos = el('div', { className: 'campos' }), abas = el('div', { className: 'abas', role: 'tablist' });
const abrir = el('input', { type: 'file', accept: '.json', hidden: true, onchange: async () => { const f = abrir.files![0]; if (!f) return; try { const novo = JSON.parse(await f.text()); aplicarAjustes(original, novo); mudar(novo, 'abrir'); } catch (e) { alerta('Este arquivo não é um ajustes.json válido', String((e as Error).message)); } abrir.value = ''; } });
app.append(el('header', {}, el('h1', { textContent: `${original.titulo} · teste do motor` }), bDes, bRef, bOrig, bt('Abrir ajustes', () => abrir.click()), bt('Salvar ajustes', () => baixar(new Blob([JSON.stringify(ajustes, null, 2)], { type: 'application/json' }), 'ajustes.json')), bt('Exportar MP4', () => exportarTela(), { className: 'acao' }), abrir),
  listaCenas, el('div', { className: 'palco' }, el('div', { className: 'moldura' }, palco, segura)), el('aside', { className: 'lado' }, abas, campos),
  el('section', { className: 'tempo' }, el('div', { className: 'barra' }, bTocar, relogio, el('label', {}, el('input', { type: 'checkbox', onchange: (e: any) => (segura.hidden = !e.target.checked) }), 'Área segura')), trilho));

// ---------- receita e ajustes ----------
function mudar(novo: Ajustes, gesto: string) { // um arraste inteiro vale um único desfazer
  if (gesto !== ultimoGesto) { passado.push(ajustes); futuro = []; } ultimoGesto = gesto; aplicar(novo);
}
function desfazer() { if (passado.length) { futuro.push(ajustes); ultimoGesto = ''; aplicar(passado.pop()!, true); } }
function refazer() { if (futuro.length) { passado.push(ajustes); ultimoGesto = ''; aplicar(futuro.pop()!, true); } }
let esperaSom = 0;
function aplicar(novo: Ajustes, refazTela = false) {
  ajustes = novo; receita = aplicarAjustes(original, ajustes); motor.definirReceita(receita); t = Math.min(t, motor.tl.total - 0.001); if (!tocando) motor.desenhar(t);
  bDes.disabled = !passado.length; bRef.disabled = !futuro.length; bOrig.disabled = !Object.keys(ajustes).length; desenharTrilho(); if (refazTela || ultimoGesto === 'original' || ultimoGesto === 'abrir') desenharCampos();
  clearTimeout(esperaSom); esperaSom = window.setTimeout(() => { atualizarSom(); miniaturas(); }, 180);
}
function valorDe(c: Controle, r = receita) { return lerCaminho(r, aba === 'video' ? c.campo : `cenas.${receita.cenas[sel].id}.${c.campo}`); }
function gravar(c: Controle, v: unknown, gesto: string) {
  const alvos = aba === 'video' ? [c.campo] : (todas && !c.soCena ? receita.cenas.filter((x) => !c.campo.startsWith('imagem.') || x.imagem) : [receita.cenas[sel]]).map((x) => `cenas.${x.id}.${c.campo}`);
  const novo = { ...ajustes }; for (const a of alvos) if (lerCaminho(original, a) === v) delete novo[a]; else novo[a] = v; mudar(novo, gesto);
}

// ---------- controles ----------
function desenharCampos() {
  abas.replaceChildren(...(['cena', 'video'] as const).map((a) => bt(a === 'cena' ? `Cena ${sel + 1}` : 'Vídeo inteiro', () => { aba = a; desenharCampos(); }, { role: 'tab', ariaSelected: String(aba === a) })));
  const c = receita.cenas[sel], rolagem = campos.scrollTop, filhos: Node[] = []; let grupo = '';
  if (aba === 'cena') { filhos.push(el('label', { className: 'escopo' }, el('input', { type: 'checkbox', checked: todas, onchange: (e: any) => (todas = e.target.checked) }), 'Aplicar em todas as cenas (menos os textos)')); const n = `${c.texto.linha} ${c.texto.destaque}`.trim().split(/\s+/).filter(Boolean).length, ag = agenda(c), falta = 0.3 * n + 0.5 - (c.duracao - ag.tDestaque); if (falta > 0.05) filhos.push(el('p', { className: 'aviso', textContent: `Tempo curto para ler: faltam cerca de ${num(falta)} s nesta cena.` })); }
  else { const x = contraste(receita.paleta.papel, receita.paleta.tinta); if (x < 4.5) filhos.push(el('p', { className: 'aviso', textContent: `Contraste baixo entre papel e tinta: ${num(x)}:1. O mínimo indicado para texto é 4,5:1.` })); }
  for (const k of aba === 'cena' ? DA_CENA : DO_VIDEO) {
    if (k.visivel && !k.visivel(c)) continue; if (k.id === 'transicao' && sel === 0) continue; if (k.id === 'transicaoDur' && sel === 0) continue; // a primeira cena não tem de onde vir
    if (k.grupo !== grupo) { grupo = k.grupo; filhos.push(el('h2', { textContent: grupo })); }
    const v = valorDe(k), id = 'c-' + k.id, div = el('div', { className: 'campo' }), saida = el('output'); let campo: HTMLElement; const marca = () => div.classList.toggle('mudou', valorDe(k) !== valorDe(k, original));
    const mexeu = (valor: unknown, gesto: string) => { gravar(k, valor, gesto); marca(); if (k.rever) rever(k.rever); };
    if (k.tipo === 'faixa') { const casas = k.passo < 0.1 ? 2 : k.passo < 1 ? 2 : 0; saida.textContent = `${num(v, casas)} ${k.un ?? ''}`; const i = el('input', { type: 'range', id, min: String(k.lim[0]), max: String(k.lim[1]), step: String(k.passo) }); i.value = String(v); let g = 0; i.onpointerdown = () => g++; i.onchange = () => g++; i.oninput = () => { saida.textContent = `${num(+i.value, casas)} ${k.un ?? ''}`; mexeu(+i.value, `${id}-${sel}-${g}`); }; campo = i; }
    else if (k.tipo === 'opcoes') { const s = el('select', { id }, ...k.ops.map((o) => el('option', { value: o, textContent: k.nomes[o] ?? o }))); s.value = v; s.onchange = () => { mexeu(s.value, id + Math.random()); desenharCampos(); }; campo = s; }
    else if (k.tipo === 'texto') { const i = el('input', { type: 'text', id, maxLength: k.max, value: v }); i.oninput = () => { t = descanso(sel); mexeu(i.value, `${id}-${sel}`); nomes(); }; i.onblur = () => { ultimoGesto = ''; desenharCampos(); }; campo = i; }
    else { saida.textContent = v; const i = el('input', { type: 'color', id, value: v }); i.oninput = () => { saida.textContent = i.value; mexeu(i.value, id); }; i.onchange = () => (ultimoGesto = ''); campo = i; }
    div.append(el('label', { htmlFor: id, textContent: k.rotulo }), saida, campo); marca(); filhos.push(div);
  }
  campos.replaceChildren(...filhos); campos.scrollTop = rolagem;
}
const descanso = (i: number) => motor.tl.itens[i].inicio + motor.tl.itens[i].cena.duracao * 0.72;
function escolher(i: number, mover = true) { sel = i; if (mover) { parar(); t = descanso(i); motor.desenhar(t); } desenharCampos(); nomes(); desenharTrilho(); }
function nomes() { [...listaCenas.children].forEach((b, i) => { const c = receita.cenas[i]; b.setAttribute('aria-current', String(i === sel)); b.querySelector('b')!.textContent = `${c.texto.linha} ${c.texto.destaque}`.trim() || 'Sem texto'; b.querySelector('small')!.textContent = `${num(c.duracao, 2)} s`; }); }
function miniaturas() { if (tocando) return; nomes(); receita.cenas.forEach((_, i) => { motor.desenhar(descanso(i)); const g = listaCenas.children[i].querySelector('canvas')!.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(palco, 0, 0, 88, 156); }); motor.desenhar(t); }

// ---------- linha do tempo ----------
let picos = new Float32Array(0);
function desenharTrilho() {
  const { itens, total } = motor.tl; blocos.replaceChildren(...itens.map(({ cena }, i) => el('div', { textContent: cena.texto.destaque || cena.id, className: i === sel ? 'sel' : '', style: `flex:${cena.duracao} 1 0` }))); posicao();
  const w = (onda.width = onda.clientWidth * devicePixelRatio), h = (onda.height = 44 * devicePixelRatio), g = onda.getContext('2d')!; g.fillStyle = '#59626c'; picos.forEach((p, i) => g.fillRect((i / picos.length) * w, h / 2 - (p * h) / 2, Math.max(1, w / picos.length - 1), p * h)); g.fillStyle = '#ffc53d'; for (const e of eventos(receita)) if (e.tipo !== 'toque') g.fillRect((e.t / total) * w - 1, h - 9, 2, 9);
}
function posicao() { agulha.style.left = `${(t / motor.tl.total) * 100}%`; relogio.textContent = `${num(t, 2)} s de ${num(motor.tl.total, 2)} s`; trilho.setAttribute('aria-valuenow', t.toFixed(2)); trilho.setAttribute('aria-valuemax', String(motor.tl.total)); }
const irPara = (x: number) => { parar(); t = Math.max(0, Math.min(motor.tl.total - 0.001, x)); const i = motor.tl.itens.findLastIndex((k) => t >= k.inicio); if (i !== sel) escolher(i, false); motor.desenhar(t); posicao(); };
trilho.onpointerdown = (e) => { trilho.setPointerCapture(e.pointerId); const m = (x: number) => { const r = trilho.getBoundingClientRect(); irPara(((x - r.left) / r.width) * motor.tl.total); }; m(e.clientX); trilho.onpointermove = (k) => m(k.clientX); trilho.onpointerup = trilho.onpointercancel = () => (trilho.onpointermove = null); };
addEventListener('keydown', (e) => { const n = (e.target as HTMLElement).tagName, texto = n === 'SELECT' || (n === 'INPUT' && (e.target as HTMLInputElement).type === 'text'); if (document.querySelector('dialog[open]')) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !texto) { e.preventDefault(); e.shiftKey ? refazer() : desfazer(); } if (e.key === ' ' && !texto && n !== 'BUTTON') { e.preventDefault(); tocando ? parar() : tocar(); } if (n !== 'INPUT' && n !== 'SELECT' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) irPara(t + (e.key === 'ArrowLeft' ? -1 : 1) / receita.formato.fps); });
addEventListener('resize', () => motor && desenharTrilho());

// ---------- tocar: o relógio é o do som ----------
let ctx: AudioContext | null = null, fonte: AudioBufferSourceNode | null = null, som: AudioBuffer, tocando = false, zero = 0, ate = Infinity;
function atualizarSom() { const s = gerarSom(receita); som = paraBuffer(s.canais); const n = 400, c = s.canais[0], p = Math.floor(c.length / n); picos = Float32Array.from({ length: n }, (_, i) => { let m = 0; for (let j = i * p; j < (i + 1) * p; j += 4) m = Math.max(m, Math.abs(c[j])); return m; }); desenharTrilho(); if (tocando) ligarFonte(agora()); }
function ligarFonte(x: number) { if (fonte) { fonte.onended = null; fonte.stop(); } fonte = ctx!.createBufferSource(); fonte.buffer = som; fonte.connect(ctx!.destination); zero = ctx!.currentTime + 0.03 - x; fonte.start(ctx!.currentTime + 0.03, x); }
const agora = () => Math.max(0, ctx!.currentTime - (ctx!.outputLatency || 0) - zero);
async function tocar(x = t >= motor.tl.total - 0.05 ? 0 : t, fim = Infinity) { motor.preparar(); ctx ??= new AudioContext({ sampleRate: 48000 }); await ctx.resume(); if (!som) atualizarSom(); ate = fim; ligarFonte(x); if (!tocando) { tocando = true; bTocar.textContent = 'Pausar'; requestAnimationFrame(quadro); } }
function parar() { if (!tocando) return; tocando = false; bTocar.textContent = 'Tocar'; if (fonte) { fonte.stop(); fonte = null; } }
function quadro() { if (!tocando) return; t = agora(); if (t >= Math.min(ate, motor.tl.total)) { t = Math.min(ate, motor.tl.total - 0.001); parar(); } motor.desenhar(t); posicao(); const i = motor.tl.itens.findLastIndex((k) => t >= k.inicio); if (i !== sel && ate === Infinity) escolher(i, false); requestAnimationFrame(quadro); }
let esperaRever = 0;
function rever(tipo: 'entrada' | 'cena') { clearTimeout(esperaRever); esperaRever = window.setTimeout(() => { const k = motor.tl.itens[sel]; atualizarSom(); tocar(Math.max(0, k.inicio - (sel ? 0.15 : 0)), Math.min(k.fim - 0.04, tipo === 'cena' ? Infinity : k.inicio + 1.6)); }, 250); }

// ---------- exportar ----------
function baixar(b: Blob, nome: string) { const a = el('a', { href: URL.createObjectURL(b), download: nome }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
const dlg = el('dialog'); document.body.append(dlg);
function alerta(titulo: string, detalhe: string) { dlg.replaceChildren(el('h2', { textContent: titulo }), el('p', { textContent: detalhe }), el('div', { className: 'acoes' }, bt('Fechar', () => dlg.close()))); if (!dlg.open) dlg.showModal(); }
async function exportarTela() {
  parar(); const para = new AbortController(), barra = el('progress', { max: 1, value: 0 }), txt = el('p', { className: 'nota', textContent: 'Preparando…' }); dlg.oncancel = (e) => { e.preventDefault(); para.abort(); };
  dlg.replaceChildren(el('h2', { textContent: 'Exportando o MP4' }), txt, barra, el('div', { className: 'acoes' }, bt('Cancelar', () => para.abort()))); dlg.showModal();
  try {
    const r = structuredClone(receita), { blob, rel, som } = await exportar(r, imagens, (p) => { barra.value = p; txt.textContent = `${Math.round(p * 100)}% dos quadros`; }, para.signal); txt.textContent = 'Conferindo o arquivo pronto…'; const conf = await conferir(blob, r, imagens, som);
    const linhas: [string, string][] = [['Tempo de exportação', `${num(rel.segundos)} s para ${num(rel.duracao)} s de vídeo`], ['Tamanho', `${num(rel.bytes / 1048576)} MB`], ['Memória do JavaScript', rel.memoriaMB ? `${num(rel.memoriaMB, 0)} MB no pico` : 'o navegador não informa'], ['Atraso do som no arquivo', `${num(conf.atrasoSomMs)} ms`], ['Imagem comparada à prévia', `PSNR médio ${num(conf.psnrMedio)} dB, mínimo ${num(conf.psnrMin)} dB`], ['Desvio médio de cor', `${conf.desvioCor.map((x) => num(x)).join(' / ')} de 255 (R/G/B)`], ['Volume da mistura', `${num(rel.lufsMistura)} LUFS`], ['Formato', `${conf.video} + ${conf.audio}`], ['Codificador AAC', rel.aac === 'nativo' ? 'do navegador' : 'de reserva'], ['Navegador', navigator.userAgent.match(/(Edg|Chrome|Version)\/[\d.]+/)?.[0] ?? navigator.userAgent], ['Placa de vídeo', placa()]];
    const url = URL.createObjectURL(blob); dlg.oncancel = null; dlg.onclose = () => { URL.revokeObjectURL(url); dlg.replaceChildren(); dlg.onclose = null; };
    const copiar = bt('Copiar medições', async () => { await navigator.clipboard.writeText(linhas.map((l) => l.join(': ')).join('\n')); copiar.textContent = 'Copiado'; });
    dlg.replaceChildren(el('h2', { textContent: 'MP4 pronto' }), el('div', { className: 'pronto' }, el('video', { src: url, controls: true, playsInline: true }), el('dl', {}, ...linhas.flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })]))), el('div', { className: 'acoes' }, el('a', { className: 'acao', href: url, download: 'padaria-das-quatro.mp4', textContent: 'Baixar MP4' }), copiar, bt('Fechar', () => dlg.close())));
    (window as any).ultimaExportacao = { rel, conf };
  } catch (e) { dlg.oncancel = null; if (para.signal.aborted) dlg.close(); else alerta('A exportação falhou', String((e as Error).message ?? e)); }
}
function placa() { const g = motor.render.gl, e = g.getExtension('WEBGL_debug_renderer_info'); return e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : 'não informada'; }

// ---------- início ----------
(async () => {
  try { await carregarFontes(); imagens = await carregarImagens(); motor = await Motor.criar(palco, 0.5, imagens); motor.definirReceita(receita); } catch (e) { alerta('O motor não abriu neste navegador', String((e as Error).message ?? e)); return; }
  listaCenas.append(...receita.cenas.map((_, i) => el('button', { onclick: () => escolher(i) }, el('canvas', { width: 88, height: 156 }), el('span', {}, el('b'), el('small')))));
  escolher(0); aplicar({}); atualizarSom(); miniaturas(); (window as any).painel = { get motor() { return motor; }, get receita() { return receita; }, get ajustes() { return ajustes; }, get tocando() { return tocando; }, get t() { return t; }, pronto: true };
})();
