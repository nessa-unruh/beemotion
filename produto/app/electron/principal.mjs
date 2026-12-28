// Aplicativo do Beemotion para Windows. Liga o servidor local, abre o estúdio e, na versão com conta, exige login e licença.
import { app, BrowserWindow, Menu, dialog, ipcMain, safeStorage, screen, shell } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { iniciar } from '../servidor/servidor.mjs';
import { criarConta } from './conta.mjs';
import { prepararAtualizacao } from './atualizar.mjs';

// Definidos na compilação. Não vêm da rede nem de arquivo editável.
const EXIGIR = __EXIGIR_LICENCA__, API = __API__, CHAVE_LICENCA = __CHAVE_LICENCA__, CHAVE_PUBLICACAO = __CHAVE_PUBLICACAO__, VERSAO = __VERSAO__;
const RECURSOS = app.isPackaged ? process.resourcesPath : path.resolve(__dirname, '..'), SISTEMA = path.join(RECURSOS, 'sistema');
const TESTE = !app.isPackaged && process.env.BEEMOTION_TESTE ? process.env.BEEMOTION_TESTE : null; // pasta de teste automático
if (TESTE) app.setPath('userData', path.join(TESTE, 'dados'));
app.setAppUserModelId('studio.beemotion.app');

let servidor, estudio, entrada, conta, pendente = videoDe(process.argv), aba = { tela: 'carregando' }, caiuEm = null, atualizacao = null, login = null, renovarEm, saindo = false;
function videoDe(argv) { for (const a of argv) { const m = /^--video=([a-z0-9-]{1,90})$/.exec(a) ?? /^beemotion:\/\/abrir\/([a-z0-9-]{1,90})\/?$/.exec(a); if (m) return m[1]; } return null; }

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (_, argv) => { const v = videoDe(argv); if (v) pendente = v; focar(); if (estudio && v) servidor.emitir('abrir', { video: v }); });
  if (app.isPackaged) app.setAsDefaultProtocolClient('beemotion');
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', (e) => { saindo = true; if (servidor) { e.preventDefault(); const s = servidor; servidor = null; Promise.race([s.fechar(), new Promise((r) => setTimeout(r, 2000))]).finally(() => app.quit()); } });
  app.on('web-contents-created', (_, w) => { // nenhuma página abre janela nem sai do estúdio
    w.setWindowOpenHandler(({ url }) => { abrirFora(url); return { action: 'deny' }; });
    w.on('will-navigate', (e, url) => { if (!servidor || new URL(url).origin !== new URL(servidor.url).origin) { e.preventDefault(); abrirFora(url); } });
    w.session.setPermissionRequestHandler((c, tipo, ok) => ok(c === estudio?.webContents && ['media', 'clipboard-sanitized-write', 'fullscreen'].includes(tipo)));
  });
  app.whenReady().then(comecar).catch((e) => { registrar(e.stack); dialog.showErrorBox('O Beemotion não abriu', e.message); app.exit(1); });
}
const abrirFora = (u) => { try { if (new URL(u).protocol === 'https:' || (!app.isPackaged && u.startsWith('http://127.0.0.1'))) return shell.openExternal(u); } catch {} };
const focar = () => { const j = estudio ?? entrada; if (j) { if (j.isMinimized()) j.restore(); j.show(); j.focus(); } };
function registrar(t) { try { const a = path.join(app.getPath('userData'), 'registro.log'); if (fs.existsSync(a) && fs.statSync(a).size > 1e6) fs.rmSync(a); fs.appendFileSync(a, `${new Date().toISOString()} ${t}\n`); } catch {} }

// ---------- pasta do estúdio ----------
const arqPrefs = () => path.join(app.getPath('userData'), 'preferencias.json');
const prefs = () => { try { return JSON.parse(fs.readFileSync(arqPrefs(), 'utf8')); } catch { return {}; } };
const pastaPadrao = () => path.join(TESTE ?? app.getPath('home'), 'Beemotion'); // fora do OneDrive, que costuma tomar Documentos e Área de Trabalho
/** Copia as instruções do Claude. Os vídeos e bibliotecas da pessoa não são tocados. */
function prepararPasta(raiz) {
  fs.mkdirSync(raiz, { recursive: true }); fs.cpSync(path.join(RECURSOS, 'modelo'), raiz, { recursive: true, force: true, filter: (o) => !/[\\/](beemotion(\.cmd)?|abrir-estudio\.cmd|LEIA-ME\.md)$/.test(o) });
  if (process.platform !== 'win32') { fs.writeFileSync(path.join(raiz, 'beemotion'), `#!/bin/sh\nexport BEEMOTION_RAIZ="$(cd "$(dirname "$0")" && pwd)" BEEMOTION_APP="${SISTEMA}"\nexec node "${SISTEMA}/beemotion.mjs" "$@"\n`, { mode: 0o755 }); return; }
  const local = process.env.LOCALAPPDATA, enc = (p) => (local && p.toLowerCase().startsWith(local.toLowerCase() + '\\') ? '%LOCALAPPDATA%' + p.slice(local.length) : p.replaceAll('%', '%%')); // nome de usuário com acento não entra no .cmd
  fs.writeFileSync(path.join(raiz, 'beemotion.cmd'), ['@echo off', 'setlocal', 'chcp 65001 >nul', 'set "BEEMOTION_RAIZ=%~dp0."', `set "BEEMOTION_EXE=${enc(process.execPath)}"`, `set "BEEMOTION_APP=${enc(SISTEMA)}"`, 'if not exist "%BEEMOTION_EXE%" (', '  echo O Beemotion nao esta instalado neste computador.', '  exit /b 1', ')', 'set ELECTRON_RUN_AS_NODE=1', '"%BEEMOTION_EXE%" "%BEEMOTION_APP%\\beemotion.mjs" %*', 'exit /b %errorlevel%', ''].join('\r\n'));
}
async function ligar(raiz) {
  prepararPasta(raiz); await servidor?.fechar();
  servidor = await iniciar({ escolherPasta: () => mudarPasta(true), raiz, pastaApp: SISTEMA, versao: VERSAO, porta: TESTE ? 0 : 4747, aviso: registrar, permissoes: () => (EXIGIR ? conta.permissoes() ?? { criar_editar: naTolerancia(), exportar: naTolerancia() } : { criar_editar: true, exportar: true }), aoAbrir: (v) => { if (v) pendente = v; if (!estudio && podeAbrir()) abrirEstudio(); else focar(); } });
}
async function mudarPasta(pelaTela = false) {
  const r = await dialog.showOpenDialog(estudio, { title: 'Escolha a pasta do estúdio', defaultPath: servidor.raiz, properties: ['openDirectory', 'createDirectory'] }); if (r.canceled) return null;
  const raiz = r.filePaths[0], cheia = fs.readdirSync(raiz).length > 0 && !fs.existsSync(path.join(raiz, 'videos')), final = cheia ? path.join(raiz, 'Beemotion') : raiz; // não mistura com arquivos da pessoa
  fs.writeFileSync(arqPrefs(), JSON.stringify({ ...prefs(), raiz: final })); const trocar = async () => { await ligar(final); estudio?.loadURL(servidor.url); };
  if (pelaTela) setTimeout(() => trocar().catch((e) => dialog.showErrorBox('Não foi possível mudar a pasta', e.message)), 300); else await trocar(); // a resposta sai antes de o servidor trocar
  return final;
}

// ---------- janelas ----------
const seguro = { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false };
function abrirEstudio() {
  if (estudio) return focar();
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  estudio = new BrowserWindow({ width: Math.min(1440, width), height: Math.min(900, height), minWidth: 960, minHeight: 620, show: false, backgroundColor: '#17130A', title: 'Beemotion', webPreferences: { ...seguro, backgroundThrottling: false } }); // exportar continua com a janela atrás
  estudio.once('ready-to-show', () => { if (width < 1500) estudio.maximize(); estudio.show(); }); estudio.on('closed', () => { estudio = null; });
  estudio.on('page-title-updated', (e) => e.preventDefault());
  estudio.webContents.on('render-process-gone', (_, d) => { registrar('Janela caiu: ' + d.reason); if (!saindo && d.reason !== 'clean-exit') estudio?.reload(); });
  estudio.webContents.session.on('will-download', (_, i) => i.setSaveDialogOptions({ defaultPath: path.join(app.getPath('downloads'), i.getFilename()) }));
  const v = pendente; pendente = null; servidor.urlDo(v).then((u) => estudio?.loadURL(u)); const e = entrada; entrada = null; e?.destroy();
}
function abrirEntrada() {
  if (entrada) return focar();
  entrada = new BrowserWindow({ width: 440, height: 720, resizable: false, maximizable: false, show: false, backgroundColor: '#17130A', title: 'Beemotion', webPreferences: { ...seguro, preload: path.join(RECURSOS, 'entrada', 'preload.cjs') } });
  entrada.once('ready-to-show', () => entrada?.show()); entrada.on('closed', () => { entrada = null; }); entrada.loadFile(path.join(RECURSOS, 'entrada', 'index.html'));
}
const mostrar = (tela, d = {}) => { aba = { tela, email: conta?.email ?? '', ...d }; entrada?.webContents.send('tela', aba); };

// ---------- conta e licença ----------
const cofre = {
  arq: () => path.join(app.getPath('userData'), 'conta.dat'),
  ler() { try { return JSON.parse(safeStorage.decryptString(fs.readFileSync(this.arq()))); } catch { return null; } },
  gravar(d) { if (!safeStorage.isEncryptionAvailable()) throw Error('O Windows não ofereceu a proteção de dados. Reinicie o computador e tente de novo.'); const t = this.arq() + '.tmp'; fs.writeFileSync(t, safeStorage.encryptString(JSON.stringify(d))); fs.renameSync(t, this.arq()); },
};
let tolerancia = 600;
const naTolerancia = () => caiuEm !== null && performance.now() - caiuEm < tolerancia * 1000;
const podeAbrir = () => !EXIGIR || conta?.permissoes()?.abrir === true;

async function verificar(acao) {
  try {
    mostrar('carregando'); const c = await conta.configurar(); tolerancia = c.app.tolerancia_sem_internet_s;
    if (!conta.temSessao) return mostrar('login', { google: c.auth.google });
    const r = await (acao ?? (conta.ativado ? conta.renovar : () => conta.ativar()))(); // conta que ainda não tinha licença precisa ativar o computador, não renovar
    caiuEm = null; agendar(c.app.renovar_a_cada_s);
    if (!r.permissoes.abrir) return mostrar('bloqueio', { titulo: 'Licença indisponível', texto: r.situacao.mensagem, acao: r.situacao.acao });
    if (!r.permissoes.criar_editar) await dialog.showMessageBox(entrada ?? undefined, { type: 'info', message: r.situacao.mensagem, detail: 'Você ainda pode abrir seus vídeos e baixar os que já exportou.' });
    if (!estudio) abrirEstudio(); buscarAtualizacao();
  } catch (e) { tratar(e); }
}
function tratar(e) {
  registrar(`Conta: ${e.codigo ?? e.stack}`); const d = e.detalhes ?? {};
  switch (e.codigo) {
    case 'sem_internet': return mostrar('sem-internet', { texto: e.message });
    case 'troca_necessaria': return mostrar('troca', { atual: d.computador_atual, restantes: d.trocas_restantes });
    case 'limite_de_trocas': return mostrar('bloqueio', { titulo: 'Limite de trocas atingido', texto: e.message, quando: d.proxima_troca_em });
    case 'sem_licenca': case 'licenca_sem_permissao': return mostrar('bloqueio', { titulo: 'Sem licença ativa', texto: e.message, acao: d.acao && !new URL(d.acao.url).hostname.endsWith('.invalid') ? d.acao : null }); // site ainda não publicado: sem botão que não leva a lugar nenhum
   
    case 'versao_antiga': mostrar('bloqueio', { titulo: 'Atualização necessária', texto: 'Estamos baixando a nova versão.' }); return buscarAtualizacao(true);
    default: return conta.temSessao && !['computador_diferente', 'computador_substituido', 'nao_autenticado'].includes(e.codigo) ? mostrar('bloqueio', { titulo: 'Não foi possível conferir a licença', texto: e.message }) : conta.configurar().then((c) => mostrar('login', { erro: e.codigo === 'cancelado' ? '' : e.message, google: c.auth.google }), () => mostrar('sem-internet', {}));
  }
}
function agendar(s) { clearTimeout(renovarEm); renovarEm = setTimeout(renovar, s * 1000); }
async function renovar() {
  try { const r = await conta.renovar(); if (caiuEm !== null) servidor.emitir('conexao', { ok: true }); caiuEm = null; agendar((await conta.configurar()).app.renovar_a_cada_s); if (!r.permissoes.abrir) return bloquear(() => verificar(async () => r)); }
  catch (e) {
    if (e.codigo !== 'sem_internet') return bloquear(() => tratar(e));
    if (caiuEm === null) { caiuEm = performance.now(); servidor.emitir('conexao', { ok: false, restam: tolerancia }); }
    if (!naTolerancia()) return bloquear(() => tratar(e)); agendar(Math.min(20, tolerancia / 4));
  }
}
async function bloquear(depois) { // o painel salva sozinho; o aviso dá tempo de gravar o que faltar
  servidor.emitir('salvar', {}); await new Promise((r) => setTimeout(r, 1500)); abrirEntrada(); const j = estudio; estudio = null; j?.destroy(); depois();
}
async function buscarAtualizacao(ja) {
  if (!CHAVE_PUBLICACAO || atualizacao || !app.isPackaged) return;
  try { atualizacao = await prepararAtualizacao({ conta, versao: VERSAO, chavePublicacao: CHAVE_PUBLICACAO, pasta: path.join(app.getPath('userData'), 'atualizacao') }); } catch (e) { registrar('Atualização: ' + e.message); if (ja) mostrar('bloqueio', { titulo: 'Atualização necessária', texto: 'Não foi possível baixar a nova versão. ' + e.message }); return; }
  if (!atualizacao) return; const r = ja || (await dialog.showMessageBox(estudio ?? undefined, { message: `A versão ${atualizacao.versao} está pronta.`, detail: atualizacao.notas || '', buttons: ['Instalar agora', 'Depois'], defaultId: 0, cancelId: 1 })).response === 0;
  if (r) { atualizacao.instalar(); app.quit(); }
}
const daEntrada = (canal, f) => ipcMain.handle(canal, async (e, ...a) => { if (!entrada || e.sender !== entrada.webContents) return; try { await f(...a); } catch (x) { tratar(x); } });
const texto = (x, n = 200) => String(x ?? '').trim().slice(0, n);
daEntrada('pronta', () => entrada.webContents.send('tela', aba));
daEntrada('entrar', async (email, senha) => { mostrar('carregando'); await conta.entrar(texto(email), String(senha ?? '')); await verificar(() => conta.ativar()); });
daEntrada('google', async () => { login?.abort(); login = new AbortController(); mostrar('google'); await conta.google(login.signal); focar(); await verificar(() => conta.ativar()); });
daEntrada('cancelar', () => login?.abort());
daEntrada('criar', async (nome, email, senha) => { mostrar('carregando'); if (await conta.criar(texto(nome), texto(email), String(senha ?? ''))) await verificar(() => conta.ativar()); else mostrar('login', { aviso: 'Conta criada. Confirme pelo link que enviamos ao seu e-mail e depois entre.' }); });
daEntrada('recuperar', async (email) => { await conta.recuperar(texto(email)); mostrar('login', { aviso: 'Se houver conta com esse e-mail, enviamos um link para criar outra senha.' }); });
daEntrada('trocar', () => verificar(() => conta.ativar(true)));
daEntrada('repetir', () => verificar());
daEntrada('sair', async () => { clearTimeout(renovarEm); await conta.sair(); await verificar(); });
daEntrada('acao', () => abrirFora(aba.acao?.url));

// ---------- início ----------
async function comecar() {
  const itens = [{ label: 'Abrir a pasta do estúdio', click: () => shell.openPath(servidor.raiz) }, { label: 'Mudar a pasta do estúdio…', click: () => mudarPasta().catch((e) => dialog.showErrorBox('Não foi possível mudar a pasta', e.message)) }, { type: 'separator' }, ...(EXIGIR ? [{ label: 'Sair da conta', click: () => { clearTimeout(renovarEm); bloquear(async () => { await conta.sair(); verificar(); }); } }] : []), { label: 'Fechar', role: 'quit' }];
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Beemotion', submenu: itens }, { label: 'Editar', submenu: [{ role: 'cut', label: 'Recortar' }, { role: 'copy', label: 'Copiar' }, { role: 'paste', label: 'Colar' }, { role: 'selectAll', label: 'Selecionar tudo' }] }, { label: 'Exibir', submenu: [{ role: 'reload', label: 'Recarregar' }, { role: 'zoomIn', label: 'Aumentar' }, { role: 'zoomOut', label: 'Diminuir' }, { role: 'resetZoom', label: 'Tamanho normal' }, { role: 'togglefullscreen', label: 'Tela cheia' }, { role: 'toggleDevTools', label: 'Ferramentas técnicas' }] }]));
  if (TESTE && process.platform === 'linux') safeStorage.setUsePlainTextEncryption(true);
  await ligar(prefs().raiz ?? pastaPadrao());
  if (!EXIGIR) return abrirEstudio();
  conta = criarConta({ api: API, chaveLicenca: CHAVE_LICENCA, cofre, versao: VERSAO, abrirNavegador: (u) => (TESTE ? fetch(u) : shell.openExternal(u)) }); abrirEntrada(); await verificar();
}
