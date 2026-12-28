const alvo = document.getElementById('tela'), b = window.beemotion;
const el = (t, p = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) if (k in e) e[k] = v; else e.setAttribute(k, v); e.append(...f.filter(Boolean)); return e; };
const bt = (textContent, onclick, className = '') => el('button', { type: 'button', textContent, onclick, className });
const campo = (rotulo, name, p) => el('label', {}, rotulo, el('input', { name, required: true, ...p }));
let email = '';
const mail = () => campo('E-mail', 'email', { type: 'email', autocomplete: 'username', value: email, oninput: (e) => (email = e.target.value) });
const form = (acao, enviar, ...f) => el('form', { onsubmit: (e) => { e.preventDefault(); enviar(Object.fromEntries(new FormData(e.target))); } }, ...f, el('button', { className: 'acao', textContent: acao }));

const telas = {
  carregando: () => [el('h1', { textContent: 'Abrindo o estúdio' }), el('p', { textContent: 'Conferindo sua conta e sua licença.' }), el('div', { className: 'espera', role: 'progressbar', ariaLabel: 'Carregando' })],
  login: (d) => [el('h1', { textContent: 'Entre na sua conta' }), el('p', { textContent: 'Use a mesma conta da compra.' }), d.erro && el('div', { className: 'erro', role: 'alert', textContent: d.erro }), d.aviso && el('div', { className: 'aviso', role: 'status', textContent: d.aviso }),
    form('Entrar', (x) => b.entrar(x.email, x.senha), mail(), campo('Senha', 'senha', { type: 'password', autocomplete: 'current-password' })),
    d.google && el('div', { className: 'ou', textContent: 'ou' }), d.google && el('div', { className: 'pilha' }, bt('Continuar com o Google', () => b.google())),
    el('div', { className: 'linha', style: 'margin-top:20px' }, bt('Criar conta', () => desenhar({ tela: 'criar' }), 'texto'), bt('Esqueci a senha', () => desenhar({ tela: 'recuperar' }), 'texto'))],
  criar: () => [el('h1', { textContent: 'Crie sua conta' }), el('p', { textContent: 'A licença fica ligada a esta conta.' }), form('Criar conta', (x) => b.criar(x.nome, x.email, x.senha), campo('Nome', 'nome', { autocomplete: 'name', maxLength: 80 }), mail(), campo('Senha, com 8 caracteres ou mais', 'senha', { type: 'password', autocomplete: 'new-password', minLength: 8 })), bt('Já tenho conta', () => b.pronta(), 'texto')],
  recuperar: () => [el('h1', { textContent: 'Crie outra senha' }), el('p', { textContent: 'Enviaremos um link para o seu e-mail.' }), form('Enviar link', (x) => b.recuperar(x.email), mail()), bt('Voltar', () => b.pronta(), 'texto')],
  google: () => [el('h1', { textContent: 'Continue no navegador' }), el('p', { textContent: 'Escolha sua conta do Google na página que abrimos. Esta janela segue sozinha depois.' }), el('div', { className: 'pilha' }, bt('Cancelar', () => b.cancelar()))],
  troca: (d) => [el('h1', { textContent: 'Usar neste computador?' }), el('p', { textContent: `Sua licença está ativa em “${d.atual}”. Se continuar, aquele computador perde o acesso agora. ${d.restantes === 1 ? 'Resta 1 troca neste mês.' : `Restam ${d.restantes} trocas neste mês.`}` }), el('div', { className: 'pilha' }, bt('Usar neste computador', () => b.trocar(), 'acao'), bt('Cancelar e sair', () => b.sair()))],
  bloqueio: (d) => [el('h1', { textContent: d.titulo }), el('p', { textContent: d.texto + (d.quando ? ` Próxima troca: ${new Date(d.quando).toLocaleDateString('pt-BR')}.` : '') }), el('div', { className: 'pilha' }, d.acao && bt(d.acao.rotulo, () => b.acao(), 'acao'), bt('Conferir de novo', () => b.repetir()), bt(d.email ? `Sair de ${d.email}` : 'Sair da conta', () => b.sair(), 'texto'))],
  'sem-internet': () => [el('h1', { textContent: 'Sem conexão' }), el('p', { textContent: 'O Beemotion precisa de internet para conferir a licença. Seus vídeos continuam salvos neste computador.' }), el('div', { className: 'pilha' }, bt('Tentar de novo', () => b.repetir(), 'acao'))],
};
function desenhar(d) { if (d.email && !email) email = d.email; document.body.dataset.tela = d.tela; alvo.replaceChildren(...telas[d.tela](d).filter(Boolean)); (alvo.querySelector('input:placeholder-shown, input') ?? alvo.querySelector('button'))?.focus(); }
b.aoMudar(desenhar); b.pronta();
