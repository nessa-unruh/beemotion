import { $, criarSessao, data, dinheiro, el, formulario, telaDeLogin, trocar as por } from './comum.js'

const main = $('main')
let S, eu, corpo, abrirAba, atualizacao = 0
const erroEm = (onde, e) => onde.replaceChildren(el('p', { role: 'alert' }, e.message))
const tabela = (colunas, linhas, vazio = 'Nada por aqui ainda.') => !linhas.length ? el('p', { className: 'fraco' }, vazio) : el('div', { className: 'tabela' }, el('table', {},
  el('thead', {}, el('tr', {}, ...colunas.map((c) => el('th', {}, c)))), el('tbody', {}, ...linhas.map((l) => el('tr', {}, ...l.map((v) => el('td', { className: typeof v === 'string' && v.length > 40 ? 'quebra' : '' }, v ?? ''))))))
)
const campo = (rotulo, props) => el('label', {}, rotulo, el('input', props))
const escolha = (rotulo, name, opcoes, valor) => el('label', {}, rotulo, el('select', { name }, ...opcoes.map(([v, t]) => el('option', { value: v, selected: v === valor }, t))))
const motivo = () => campo('Motivo (fica registrado)', { name: 'motivo', required: true, minLength: 3, maxLength: 500 })

async function iniciar() {
  $('sair').hidden = false
  try { eu = await S.api('/v1/admin/eu') } catch (e) { return e.codigo === 'duas_etapas_necessaria' ? duasEtapas() : erroEm(main, e) }
  document.body.classList.add('admin-autenticado')
  corpo = el('div', { className: 'admin-conteudo' })
  const grupos = [
    ['Principal', [['Visão geral', '◫', resumo], ['Analytics', '▥', analytics], ['Clientes', '◎', clientes]]],
    ['Negócio', [['Planos e preços', '◇', planos], ['Biblioteca', '▤', biblioteca], ['Versões', '↑', versoes], ...(eu.papel === 'dono' ? [['Lista de espera', '✉︎', espera]] : [])]],
    ['Sistema', [['Configurações', '⚙︎', configuracoes], ['Registro de ações', '≡', registro]]],
  ]
  const botoes = new Map()
  const nav = el('nav', { className: 'admin-nav', 'aria-label': 'Administração' })
  for (const [grupo, abas] of grupos) {
    nav.append(el('p', { className: 'nav-grupo' }, grupo))
    for (const [n, icone, f] of abas) {
      const botao = el('button', { onclick: () => abrirAba(n, f) }, el('span', { className: 'nav-icone', 'aria-hidden': 'true' }, icone), n)
      botoes.set(n, botao); nav.append(botao)
    }
  }
  const titulo = el('span', { className: 'admin-breadcrumb' }, 'Visão geral')
  const perfil = el('div', { className: 'admin-perfil' }, el('span', { className: 'admin-avatar' }, (eu.email || 'A').slice(0, 1).toUpperCase()), el('div', {}, el('strong', {}, eu.email), el('small', {}, eu.papel === 'dono' ? 'Proprietário' : 'Suporte')))
  const sidebar = el('aside', { className: 'admin-sidebar' }, nav, perfil)
  const painel = el('div', { className: 'admin-area' }, el('div', { className: 'admin-barra' }, titulo), corpo)
  abrirAba = async (n, f) => {
    const id = ++atualizacao
    for (const [nome, botao] of botoes) nome === n ? botao.setAttribute('aria-current', 'page') : botao.removeAttribute('aria-current')
    titulo.textContent = n
    // Cada aba escreve na própria área; respostas atrasadas não sobrescrevem outra aba.
    const area = el('div', { className: 'admin-conteudo' }, el('p', { className: 'fraco' }, 'Carregando…'))
    corpo.replaceWith(area); corpo = area
    try { await f(area) } catch (e) { if (id === atualizacao) erroEm(area, e) }
  }
  por(main, sidebar, painel)
  await abrirAba('Visão geral', resumo)
}

async function duasEtapas() {
  const fatores = (await S.usuario()).factors ?? []
  let fator = fatores.find((f) => f.status === 'verified'), novo = null
  if (!fator) {
    for (const f of fatores) await S.apagarFator(f.id) // tentativas que ficaram pela metade
    novo = await S.criarFator(); fator = novo
  }
  const f = el('form', {}, campo('Código de 6 dígitos', { name: 'codigo', required: true, inputMode: 'numeric', pattern: '[0-9]{6}', autocomplete: 'one-time-code' }), el('button', {}, 'Confirmar'))
  formulario(f, async (d) => { await S.confirmarFator(fator.id, d.codigo); await iniciar() })
  const qr = novo && (novo.totp.qr_code.startsWith('data:') ? novo.totp.qr_code : `data:image/svg+xml;utf-8,${encodeURIComponent(novo.totp.qr_code)}`)
  por(main, el('h1', {}, 'Verificação em duas etapas'), el('section', {},
    novo && el('p', {}, 'Leia o código com um aplicativo autenticador, como o Google Authenticator. Isto é pedido só na primeira vez.'),
    novo && el('div', { className: 'qr' }, el('img', { src: qr, alt: 'QR code do autenticador' })), novo && el('p', { className: 'fraco' }, `Ou digite no aplicativo: ${novo.totp.secret}`), f))
}

const num = (n) => n == null ? '—' : Number(n).toLocaleString('pt-BR')
const tituloPagina = (titulo, subtitulo, acao) => el('div', { className: 'admin-titulo' }, el('div', {}, el('h1', {}, titulo), subtitulo && el('p', { className: 'fraco' }, subtitulo)), acao)
const metrica = (nome, valor, nota, destaque = false) => el('article', { className: 'admin-metrica' + (destaque ? ' destaque' : '') }, el('span', { className: 'fraco' }, nome), el('strong', { className: 'numero' }, num(valor)), el('small', { className: 'fraco' }, nota))
const consultarAnalytics = async (dias) => {
  try { return await S.api(`/v1/admin/analytics?dias=${dias}`) }
  catch (e) { if (e.codigo === 'nao_encontrado') return null; throw e }
}
function grafico(a) {
  if (!a) return el('div', { className: 'admin-vazio' }, 'Os dados de cadastro estarão disponíveis após atualizar a API.')
  const max = Math.max(1, ...a.serie.map(d => d.cadastros))
  const barras = el('div', { className: 'admin-grafico', role: 'img', 'aria-label': `Cadastros por dia: ${a.serie.map(d => d.dia + ': ' + d.cadastros).join(', ')}` },
    ...a.serie.map(d => el('div', { className: 'admin-barra-grafico', title: `${d.dia}: ${d.cadastros} cadastros` }, el('span', { style: `height:${d.cadastros / max * 100}%` }))))
  return el('div', {}, el('div', { className: 'admin-grafico-totais' }, el('span', {}, num(a.cadastros)), el('small', { className: 'fraco' }, 'novos cadastros')), barras,
    el('div', { className: 'admin-eixo' }, el('span', {}, a.serie[0]?.dia.split('-').reverse().slice(0, 2).join('/') || ''), el('span', {}, a.serie.at(-1)?.dia.split('-').reverse().slice(0, 2).join('/') || '')))
}
async function resumo(area = corpo) {
  const r = await S.api('/v1/admin/resumo')
  const a = await consultarAnalytics(30).catch(() => null)
  por(area, tituloPagina('Visão geral', 'Acompanhe o desempenho do Beemotion.', el('button', { className: 'leve', onclick: () => abrirAba('Visão geral', resumo) }, 'Atualizar')),
    el('div', { className: 'admin-metricas' }, metrica('Contas', r.contas, 'Perfis registrados', true), metrica('Novos cadastros', a?.cadastros, 'Últimos 30 dias'), metrica('Licenças ativas', r.licencas_ativas, 'Em vigor agora'), metrica('Pagamentos pendentes', r.pagamentos_pendentes, 'Requerem atenção')),
    el('div', { className: 'admin-dash-grid' },
      el('section', {}, el('div', { className: 'linha entre' }, el('h2', {}, 'Crescimento de cadastros'), el('button', { className: 'texto', onclick: () => abrirAba('Analytics', analytics) }, 'Ver analytics')), grafico(a)),
      el('section', {}, el('h2', {}, 'Operação'), ...[['Computadores nas últimas 24h', r.computadores_hoje], ['Lista de espera', r.lista_de_espera], ['E-mails na fila', r.emails_na_fila]].map(([nome, valor]) => el('div', { className: 'admin-operacao' }, nome, el('strong', {}, num(valor)))))),
    el('section', {}, el('h2', {}, 'Contestações de pagamento'), tabela(['Recebida', 'Cliente', 'Pagamento'], r.contestacoes.map((c) => [data(c.recebido_em, true), c.usuario_id ? el('button', { className: 'texto', onclick: () => abrirAba('Clientes', () => cliente(c.usuario_id)) }, c.email) : '', c.pagamento]), 'Nenhuma contestação.')))
}
async function analytics(area = corpo) {
  let dias = 30, pedido = 0
  const dados = el('div', {})
  const filtro = el('select', { 'aria-label': 'Período', className: 'admin-periodo' }, ...[7, 30, 90].map(n => el('option', { value: String(n), selected: n === dias }, `Últimos ${n} dias`)))
  const carregar = async () => {
    const id = ++pedido
    try {
      const a = await consultarAnalytics(dias)
      if (pedido !== id) return
      por(dados,
        el('div', { className: 'admin-metricas' }, metrica('Visitantes únicos', null, 'Coleta não conectada'), metrica('Visualizações', null, 'Coleta não conectada'), metrica('Novos cadastros', a?.cadastros, `Últimos ${dias} dias`, true), metrica('Conversão', null, 'Aguardando dados de tráfego')),
        el('section', {}, el('h2', {}, 'Novos cadastros por dia'), grafico(a)),
        el('div', { className: 'admin-dash-grid' }, el('section', {}, el('h2', {}, 'Origem dos acessos'), el('div', { className: 'admin-vazio' }, 'Aguardando integração de tráfego da página.')), el('section', {}, el('h2', {}, 'Funil de conversão'), el('div', { className: 'admin-vazio' }, 'Aguardando dados de visitas e eventos de conversão.'))))
    } catch (e) { if (pedido === id) erroEm(dados, e) }
  }
  filtro.addEventListener('change', () => { dias = Number(filtro.value); carregar() })
  por(area, tituloPagina('Analytics', 'Tráfego, cadastros e crescimento.', filtro), dados)
  await carregar()
}
async function biblioteca(area = corpo) {
  por(area, tituloPagina('Biblioteca', 'Organize os vídeos e modelos do Beemotion.', el('button', { disabled: true }, 'Adicionar vídeo')),
    el('div', { className: 'admin-metricas' }, metrica('Vídeos', null, 'Acervo não conectado'), metrica('Modelos', null, 'Acervo não conectado'), metrica('Estilos', null, 'Acervo não conectado'), metrica('Publicados', null, 'Acervo não conectado')),
    el('section', { className: 'admin-biblioteca' }, el('div', { className: 'linha entre' }, el('h2', {}, 'Acervo de referências'), el('span', { className: 'admin-status' }, 'Em preparação')),
      el('div', { className: 'admin-vazio' }, el('span', { className: 'biblioteca-icone', 'aria-hidden': 'true' }, '▤'), el('h2', {}, 'Sua biblioteca começa aqui'), el('p', {}, 'A gestão de vídeos, estilos e modelos será conectada em uma próxima etapa.'))))
}

async function clientes(areaAba = corpo) {
  const lista = el('div', {})
  const buscar = async (busca) => {
    const { clientes } = await S.api(`/v1/admin/clientes?busca=${encodeURIComponent(busca)}`)
    por(lista, tabela(['Cliente', 'Nome', 'Licença', 'Válida até', 'Computador', 'Conta criada'], clientes.map((c) => [el('button', { className: 'texto', onclick: () => cliente(c.id) }, c.email), c.nome, c.bloqueada_em ? 'bloqueada' : c.estado?.replace('_', ' ') ?? 'sem licença', c.estado && c.valida_ate == null ? 'Sem vencimento' : data(c.valida_ate, true), c.computador, data(c.criado_em, true)]), 'Nenhum cliente encontrado.'))
  }
  const f = el('form', {}, campo('Buscar por e-mail ou nome', { name: 'busca', type: 'search', maxLength: 100 }), el('button', {}, 'Buscar'))
  formulario(f, (d) => buscar(d.busca))
  por(areaAba, el('section', {}, f), el('section', {}, lista))
  await buscar('')
}

async function cliente(id, aviso = '', areaCliente = corpo) {
  let c
  try { c = await S.api(`/v1/admin/clientes/${id}`) } catch (e) { return erroEm(areaCliente, e) }
  const l = c.licenca, s = l?.situacao
  const acoes = [
    ...(l ? [['liberar_computador', 'Liberar computador'], ['troca_extra', 'Dar uma troca extra neste mês']] : []),
    ...(eu.papel === 'dono' ? [...(l ? [s.bloqueada ? ['desbloquear', 'Desbloquear licença'] : ['bloquear', 'Bloquear licença']] : []), ['creditos_cortesia', 'Conceder créditos de cortesia'], ['ajustar_creditos', 'Ajustar saldo de créditos'], ['licenca_cortesia', 'Conceder licença de cortesia']] : []),
  ]
  const extra = el('div', {})
  const sel = escolha('Ação', 'acao', acoes)
  const trocar = () => {
    const a = sel.querySelector('select').value
    if (a === 'licenca_cortesia') {
      const prazo = escolha('Tipo de cortesia', 'prazo', [['vitalicia', 'Vitalícia (sem vencimento)'], ['temporaria', 'Temporária']], 'vitalicia')
      const dias = el('div', {})
      const atualizarPrazo = () => por(dias, ...(prazo.querySelector('select').value === 'temporaria' ? [campo('Validade em dias', { name: 'dias', type: 'number', min: 1, max: 3650, value: 30, required: true })] : []))
      prazo.addEventListener('change', atualizarPrazo); atualizarPrazo()
      por(extra, prazo, dias)
    } else if (a === 'creditos_cortesia' || a === 'ajustar_creditos') {
      por(extra, campo(a === 'creditos_cortesia' ? 'Quantidade de créditos de cortesia' : 'Quantidade (negativo retira)', { name: 'quantidade', type: 'number', min: a === 'creditos_cortesia' ? 1 : -100000, max: 100000, required: true }))
    } else por(extra)
  }
  sel.addEventListener('change', trocar); trocar()
  const f = el('form', {}, sel, extra, motivo(), el('button', {}, 'Aplicar'))
  formulario(f, async (d) => { if (d.acao === 'licenca_cortesia') { d.dias = d.prazo === 'vitalicia' ? null : Number(d.dias); delete d.prazo } if ('quantidade' in d) d.quantidade = Number(d.quantidade); await S.api(`/v1/admin/clientes/${id}/acoes`, d); await cliente(id, 'Feito e registrado.', areaCliente) })
  por(areaCliente, el('button', { className: 'texto', onclick: () => clientes(areaCliente) }, 'Voltar aos clientes'), el('h1', {}, c.perfil.email), el('p', { role: 'status' }, aviso),
    el('section', {}, el('h2', {}, 'Licença'), s ? el('dl', {}, ...[['Situação', s.bloqueada ? 'bloqueada' : s.estado.replace('_', ' ')], ['Plano', l.plano ?? 'cortesia'], ['Válida até', s.valida_ate == null ? 'Vitalícia' : data(s.valida_ate, true)], ['Trocas no mês', `${l.trocas.usadas} de ${l.trocas.limite}`], ['Créditos', `${c.creditos.saldo} (${c.creditos.reservado} reservados)`]].flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])) : el('p', {}, `Sem licença. Créditos: ${c.creditos.saldo}.`)),
    el('section', {}, el('h2', {}, 'Agir'), acoes.length ? f : el('p', {}, 'Não há ação disponível para o seu papel.')),
    el('section', {}, el('h2', {}, 'Computadores'), tabela(['Nome', 'Sistema', 'Versão', 'Ativado', 'Último uso', 'Situação'], c.computadores.map((p) => [p.nome, p.sistema, p.versao_app, data(p.ativado_em, true), data(p.visto_em, true), p.ativo ? 'ativo' : p.motivo_desativacao]))),
    el('section', {}, el('h2', {}, 'Pagamentos'), tabela(['Data', 'Plano', 'Valor', 'Referência', 'Reembolso'], c.pagamentos.map((p) => [data(p.pago_em, true), p.plano_codigo, dinheiro(p.valor_centavos, p.moeda), p.id_externo, data(p.reembolsado_em, true)]))),
    el('section', {}, el('h2', {}, 'Movimentação de créditos'), tabela(['Data', 'Tipo', 'Quantidade', 'Saldo', 'Descrição'], c.movimentacoes.map((m) => [data(m.criado_em, true), m.tipo, String(m.quantidade), String(m.saldo_depois), m.descricao]))),
    el('section', {}, el('h2', {}, 'Ações da administração'), tabela(['Data', 'Quem', 'Ação', 'Motivo'], c.acoes.map((a) => [data(a.criado_em, true), a.admin, a.acao.replaceAll('_', ' '), a.motivo]))))
}

async function planos(areaAba = corpo) {
  const { planos: lista } = await S.api('/v1/admin/planos')
  const area = el('div', {})
  const editar = (p) => {
    const f = el('form', {}, campo('Código', { name: 'codigo', value: p?.codigo ?? '', readOnly: !!p, required: true, pattern: '[a-z0-9\\-]{2,60}' }), campo('Nome', { name: 'nome', value: p?.nome ?? '', required: true }),
      escolha('Tipo', 'tipo', [...(p?.tipo === 'assinatura' ? [['assinatura', 'Assinatura (legado)']] : []), ['unico', 'Licença vitalícia (pagamento único)'], ['creditos', 'Pacote de créditos']], p?.tipo ?? 'unico'), escolha('Cobrança', 'intervalo', p?.tipo === 'assinatura' ? [['mes', 'Mensal'], ['ano', 'Anual']] : [['', 'Uma vez']], p?.intervalo ?? ''),
      escolha('Moeda', 'moeda', [['BRL', 'Real'], ['USD', 'Dólar']], p?.moeda), campo('Preço', { name: 'preco', type: 'number', step: '0.01', min: 0.5, value: p?.preco_centavos ? p.preco_centavos / 100 : '' }),
      campo('Créditos incluídos', { name: 'creditos', type: 'number', min: 0, value: p?.creditos ?? 0, required: true }), campo('Meses de atualização (só pagamento único; vazio = sem prazo)', { name: 'meses', type: 'number', min: 1, value: p?.meses_atualizacao ?? '' }),
      campo('Identificador do preço na Stripe (price_...)', { name: 'externo', value: p?.id_externo ?? '' }), campo('Ordem', { name: 'ordem', type: 'number', min: 0, value: p?.ordem ?? 0, required: true }),
      el('label', {}, el('input', { type: 'checkbox', name: 'ativo', checked: p?.tipo !== 'assinatura' && (p?.ativo ?? false), disabled: p?.tipo === 'assinatura' }), 'À venda'), motivo(), el('button', {}, 'Salvar plano'))
    formulario(f, async (d) => {
      await S.api(`/v1/admin/planos/${encodeURIComponent(d.codigo)}`, { nome: d.nome, tipo: d.tipo, intervalo: d.intervalo || null, moeda: d.moeda, preco_centavos: d.preco ? Math.round(Number(d.preco) * 100) : null, creditos: Number(d.creditos), meses_atualizacao: d.meses ? Number(d.meses) : null, id_externo: d.externo || null, ativo: d.ativo === 'on', ordem: Number(d.ordem), motivo: d.motivo }, 'PUT')
      await planos()
    })
    por(area, el('section', {}, el('h2', {}, p ? `Editar ${p.codigo}` : 'Novo plano'), f)); area.scrollIntoView({ behavior: 'smooth' })
  }
  por(areaAba, el('section', {}, tabela(['Código', 'Nome', 'Preço', 'Cobrança', 'À venda', ''], lista.map((p) => [p.codigo, p.nome, dinheiro(p.preco_centavos, p.moeda), { mes: 'mensal', ano: 'anual' }[p.intervalo] ?? 'uma vez', p.ativo ? 'sim' : 'não', eu.papel === 'dono' ? el('button', { className: 'leve', onclick: () => editar(p) }, 'Editar') : ''])), eu.papel === 'dono' && el('button', { style: 'margin-top:16px', onclick: () => editar(null) }, 'Novo plano')), area)
}

async function versoes(areaAba = corpo) {
  const { versoes: lista } = await S.api('/v1/admin/versoes')
  const alerta = el('p', { role: 'alert' })
  const publicar = (v) => async () => { try { await S.api(`/v1/admin/versoes/${v.id}/publicar`, { publicar: !v.publicada_em, motivo: v.publicada_em ? 'Retirada pela administração' : 'Publicada pela administração' }); await versoes() } catch (e) { alerta.textContent = e.message } }
  const f = el('form', {}, el('label', {}, 'Resultado do comando assinar-versao', el('textarea', { name: 'dados', required: true, rows: 7 })), campo('Nome do arquivo no site (termina em .exe)', { name: 'arquivo', required: true }), el('label', {}, 'O que mudou', el('textarea', { name: 'notas', rows: 4 })), motivo(), el('button', {}, 'Cadastrar versão'))
  formulario(f, async (d) => { let j; try { j = JSON.parse(d.dados) } catch { throw new Error('Cole o resultado completo do comando.') } await S.api('/v1/admin/versoes', { ...j, arquivo: d.arquivo.trim(), notas: d.notas, motivo: d.motivo }); await versoes() })
  por(areaAba, el('section', {}, tabela(['Versão', 'Tamanho', 'Publicada', 'Notas', ''], lista.map((v) => [v.numero, `${(v.tamanho / 1048576).toFixed(1)} MB`, data(v.publicada_em, true) || 'não', v.notas, eu.papel === 'dono' ? el('button', { className: 'leve', onclick: publicar(v) }, v.publicada_em ? 'Retirar' : 'Publicar') : '']), 'Nenhuma versão cadastrada.'), alerta), eu.papel === 'dono' && el('section', {}, el('h2', {}, 'Cadastrar versão'), f))
}

async function configuracoes(areaAba = corpo) {
  const { configuracoes: lista } = await S.api('/v1/admin/configuracoes')
  por(areaAba, el('section', {}, el('h2', {}, 'Licenças e cortesias'), el('p', {}, 'Licenças compradas são vitalícias. Cortesias de licença ou créditos são concedidas somente de forma manual, na ficha de cada cliente.'), el('button', { className: 'leve', onclick: () => abrirAba('Clientes', clientes) }, 'Ir para clientes')), ...lista.filter(c => !['licenca_minutos', 'renovar_a_cada_s', 'tolerancia_sem_internet_s', 'creditos_cortesia'].includes(c.chave)).map((c) => {
    const f = el('form', {}, campo(c.descricao, { name: 'valor', value: String(c.valor), required: true, readOnly: eu.papel !== 'dono' }), eu.papel === 'dono' && motivo(), eu.papel === 'dono' && el('button', {}, 'Salvar'))
    const ok = el('p', { role: 'status' })
    formulario(f, async (d) => { ok.textContent = ''; await S.api(`/v1/admin/configuracoes/${c.chave}`, { valor: typeof c.valor === 'number' ? Number(d.valor) : d.valor, motivo: d.motivo }, 'PUT'); ok.textContent = 'Salvo.' })
    return el('section', {}, el('h2', {}, c.chave.replaceAll('_', ' ')), f, ok)
  }))
}

async function espera(areaAba = corpo) {
  const { pessoas } = await S.api('/v1/admin/lista-de-espera')
  // Aspas dobradas e apóstrofo antes de = + - @: planilhas executariam o texto como fórmula.
  const celula = (v) => `"${String(v).replace(/^([=+\-@\t])/, "'$1").replaceAll('"', '""')}"`
  const csv = () => { const t = ['email;data;paga_claude;computador;idioma', ...pessoas.map((p) => [p.email, p.consentimento_em, p.paga_claude, p.computador, p.idioma].map(celula).join(';'))].join('\r\n'); const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })), download: 'lista-de-espera.csv' }); a.click(); URL.revokeObjectURL(a.href) }
  por(areaAba, el('section', {}, el('div', { className: 'linha entre' }, el('h2', {}, `${pessoas.length} pessoas`), pessoas.length > 0 && el('button', { className: 'leve', onclick: csv }, 'Baixar CSV')), tabela(['E-mail', 'Data', 'Paga o Claude', 'Computador', 'Idioma'], pessoas.slice(0, 200).map((p) => [p.email, data(p.consentimento_em, true), p.paga_claude, p.computador, p.idioma]))))
}

async function registro(areaAba = corpo) {
  const { acoes } = await S.api('/v1/admin/acoes')
  por(areaAba, el('section', {}, tabela(['Data', 'Quem', 'Ação', 'Cliente', 'Motivo', 'Detalhes'], acoes.map((a) => [data(a.criado_em, true), a.admin, a.acao.replaceAll('_', ' '), a.cliente, a.motivo, JSON.stringify(a.detalhes)]))))
}

try {
  S = await criarSessao(sessionStorage)
  $('sair').addEventListener('click', async () => { await S.sair(); location.reload() })
  S.entrou() ? await iniciar() : telaDeLogin(main, S, iniciar, { podeCriar: false, titulo: 'Administração' })
} catch (e) { erroEm(main, e) }
