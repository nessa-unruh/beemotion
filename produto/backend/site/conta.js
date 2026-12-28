import { $, criarSessao, data, dinheiro, el, formulario, telaDeLogin, trocar as por } from './comum.js'

const main = $('main')
let S
const falhar = (e) => por(main, el('h1', {}, 'Não deu para carregar'), el('p', { role: 'alert' }, e.message), el('button', { onclick: () => location.reload() }, 'Tentar de novo'))
const NOMES = { ativa: 'Ativa', pagamento_pendente: 'Pagamento pendente', vencida: 'Vencida', cancelada: 'Cancelada', reembolsada: 'Reembolsada' }

try {
  S = await criarSessao(localStorage)
  $('sair').addEventListener('click', async () => { await S.sair(); location.reload() })
  if (S.recuperando) novaSenha(); else if (S.entrou()) await mostrar(); else telaDeLogin(main, S, mostrar)
} catch (e) { falhar(e) }

function novaSenha() {
  const f = el('form', {}, el('label', {}, 'Nova senha', el('input', { name: 'senha', type: 'password', minLength: 8, required: true, autocomplete: 'new-password' })), el('button', {}, 'Salvar senha'))
  formulario(f, async (d) => { await S.trocarSenha(d.senha); await mostrar() })
  por(main, el('h1', {}, 'Crie outra senha'), el('section', {}, f))
}

async function mostrar(aviso = '') {
  $('sair').hidden = false
  const [c, { planos }] = await Promise.all([S.api('/v1/conta'), S.api('/v1/planos?pais=BR')])
  const s = c.licenca?.situacao
  const agir = (rotulo, pergunta, acao, feito) => {
    // Confirmação na própria página: o primeiro clique mostra o que vai acontecer.
    const area = el('div', {}), alerta = el('p', { role: 'alert' })
    const inicio = () => por(area, el('button', { className: 'leve', onclick: () => pergunta ? por(area, el('p', {}, pergunta), el('div', { className: 'linha' }, el('button', { onclick: ir }, rotulo), el('button', { className: 'leve', onclick: inicio }, 'Voltar')), alerta) : ir() }, rotulo), alerta)
    const ir = async () => { try { await acao(); await mostrar(feito) } catch (e) { alerta.textContent = e.message } }
    inicio(); return area
  }
  const itens = (o) => el('dl', {}, ...Object.entries(o).filter(([, v]) => v).flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, String(v))]))
  const viva = s && !s.bloqueada && ['ativa', 'pagamento_pendente'].includes(s.estado)

  por(main, el('h1', {}, c.perfil.nome ? `Olá, ${c.perfil.nome}` : 'Minha conta'), el('p', { role: 'status' }, aviso),
    el('section', {}, el('h2', {}, 'Licença'),
      !s ? el('p', {}, 'Esta conta ainda não tem licença. Escolha um plano abaixo.') : el('p', {}, s.mensagem),
      s && itens({ Situação: s.bloqueada ? 'Bloqueada' : NOMES[s.estado], Plano: c.licenca.plano?.nome, [s.cancelamento_agendado ? 'Acesso até' : c.licenca.renovavel ? 'Próxima renovação' : 'Válida até']: data(s.valida_ate), 'Atualizações até': data(c.licenca.atualizacoes_ate), 'Exportar até': data(s.exportar_ate) }),
      viva && c.licenca.renovavel && (s.cancelamento_agendado
        ? agir('Manter a assinatura', null, () => S.api('/v1/assinatura/retomar', {}), 'Assinatura mantida.')
        : agir('Cancelar renovação', `Você continua usando até ${data(s.valida_ate)}. Depois disso, não cria nem edita vídeos. Os vídeos exportados continuam seus.`, () => S.api('/v1/assinatura/cancelar', {}), 'Renovação cancelada.'))),
    s?.permissoes.abrir && el('section', {}, el('h2', {}, 'Computador'),
      c.computador ? itens({ Ativo: c.computador.nome, Sistema: c.computador.sistema, Desde: data(c.computador.ativo_desde), 'Último uso': data(c.computador.visto_em, true) }) : el('p', {}, 'Nenhum computador ativo. Entre pelo aplicativo no computador que você vai usar.'),
      el('p', { className: 'fraco' }, `Trocas neste mês: ${c.trocas.usadas} de ${c.trocas.limite}. A contagem recomeça em ${data(c.trocas.renova_em)}.`),
      c.computador && agir('Liberar computador', `"${c.computador.nome}" perde o acesso agora. Voltar a usar o mesmo computador não conta como troca. Usar outro conta.`, () => S.api('/v1/computador/liberar', {}), 'Computador liberado.'),
      baixar()),
    el('section', {}, el('h2', {}, 'Créditos'), el('p', { className: 'numero' }, String(c.creditos.saldo)), c.creditos.reservado > 0 && el('p', { className: 'fraco' }, `${c.creditos.reservado} em uso agora`)),
    ...comprar(planos.filter((p) => (p.tipo === 'creditos' ? viva : !viva && !s?.bloqueada))))

  if (S.compra === 'ok') { S.compra = null; esperarPagamento(c) } else if (S.compra) { S.compra = null; main.querySelector('[role=status]').textContent = 'A compra não foi concluída. Nada foi cobrado por aqui.' }
}

function baixar() {
  const alerta = el('p', { role: 'alert' })
  return el('div', { style: 'margin-top:12px' }, el('button', { onclick: async () => {
    alerta.textContent = ''
    try {
      const v = await S.api('/v1/versoes/atual?plataforma=win-x64&versao=0.0.0')
      if (!v.atualizar) throw new Error('O instalador ainda não foi publicado.')
      location.href = (await S.api(`/v1/versoes/${v.versao}/baixar`, { plataforma: 'win-x64' })).url
    } catch (e) { alerta.textContent = e.message }
  } }, 'Baixar para Windows'), alerta)
}

function comprar(planos) {
  if (!planos.length) return []
  const f = el('form', {}, ...planos.map((p, i) => el('label', { className: 'opcao' }, el('input', { type: 'radio', name: 'plano', value: p.codigo, checked: i === 0, required: true }),
      el('span', {}, `${p.nome}: ${dinheiro(p.preco_centavos, p.moeda)}${{ mes: ' por mês', ano: ' por ano' }[p.intervalo] ?? ', pagamento único'}`))),
    el('label', {}, 'CPF ou CNPJ', el('input', { name: 'doc', required: true, maxLength: 18, autocomplete: 'off' })), el('p', { className: 'fraco' }, 'Vai para o meio de pagamento. Não guardamos este número.'), el('button', {}, 'Ir para o pagamento'))
  formulario(f, async (d) => { location.href = (await S.api('/v1/compras', { plano: d.plano, cpf_cnpj: d.doc })).url })
  return [el('section', {}, el('h2', {}, 'Comprar'), f)]
}

async function esperarPagamento(antes) {
  // Quem libera é o aviso do meio de pagamento. A página só acompanha, por até 2 minutos.
  const foto = (c) => JSON.stringify([c.licenca?.situacao.estado, c.licenca?.situacao.valida_ate, c.creditos.saldo])
  const status = main.querySelector('[role=status]')
  if (antes.licenca?.situacao.estado === 'ativa') { status.textContent = 'Pagamento confirmado.'; return }
  status.textContent = 'Confirmando o pagamento…'
  for (let i = 0; i < 24; i++) {
    await new Promise((ok) => setTimeout(ok, 5000))
    if (foto(await S.api('/v1/conta')) !== foto(antes)) return mostrar('Pagamento confirmado.')
  }
  status.textContent = 'O pagamento ainda não foi confirmado. Assim que for, a licença aparece aqui.'
}
