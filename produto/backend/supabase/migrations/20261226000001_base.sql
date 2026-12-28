-- Beemotion: contas, licenças, computadores, créditos, versões e administração.
-- "public" tem só o que a própria pessoa pode ler, sempre com RLS.
-- "interno" não é exposto pela API de dados do Supabase: só o back-end acessa.
-- Quem escreve é sempre o back-end. O aplicativo e o site só leem.

create schema interno;
revoke all on schema interno from public, anon, authenticated;

-- ---------- Público (leitura da própria pessoa) ----------

create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  nome text,
  criado_em timestamptz not null default now()
);
create index perfis_email on public.perfis (lower(email));

create table public.planos (
  codigo text primary key check (codigo ~ '^[a-z0-9-]{2,60}$'),
  nome text not null,
  tipo text not null check (tipo in ('assinatura', 'unico', 'creditos')),
  intervalo text check (intervalo in ('mes', 'ano')),
  moeda text not null check (moeda in ('BRL', 'USD')),
  preco_centavos integer check (preco_centavos > 0),
  creditos integer not null default 0 check (creditos >= 0),
  meses_atualizacao integer check (meses_atualizacao > 0), -- pagamento único: null = sem prazo
  id_externo text,        -- identificador do preço no meio de pagamento
  ativo boolean not null default false,
  ordem integer not null default 0,
  criado_em timestamptz not null default now(),
  check ((tipo = 'assinatura') = (intervalo is not null)),
  check (tipo <> 'creditos' or creditos > 0),
  check (not ativo or preco_centavos is not null) -- sem preço definido não vai à venda
);

create table public.assinaturas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  plano_codigo text not null references public.planos (codigo),
  provedor text not null,
  id_externo text not null,
  status text not null check (status in ('ativa', 'pendente', 'vencida', 'cancelada', 'reembolsada')),
  periodo_fim timestamptz,
  cancelar_no_fim boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (provedor, id_externo)
);
create index assinaturas_usuario on public.assinaturas (usuario_id);

create table public.licencas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null unique references public.perfis (id) on delete cascade,
  plano_codigo text references public.planos (codigo),
  assinatura_id uuid references public.assinaturas (id),
  estado text not null check (estado in ('ativa', 'pagamento_pendente', 'vencida', 'cancelada', 'reembolsada')),
  valida_ate timestamptz,           -- null = sem vencimento
  atualizacoes_ate timestamptz,     -- pagamento único com prazo de atualização
  cancelamento_agendado boolean not null default false,
  estado_desde timestamptz not null default now(),
  bloqueada_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.computadores (
  id uuid primary key default gen_random_uuid(),
  licenca_id uuid not null references public.licencas (id) on delete cascade,
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  nome text not null,
  sistema text,
  versao_app text,
  criado_ordem bigint generated always as identity,
  chave_publica text not null,
  sinais jsonb not null,            -- HMAC do SHA-256 enviado; nunca o número de série
  ativo boolean not null default true,
  ativado_em timestamptz not null default now(),
  visto_em timestamptz not null default now(),
  desativado_em timestamptz,
  motivo_desativacao text check (motivo_desativacao in ('troca', 'liberado', 'suporte')),
  check (ativo = (desativado_em is null))
);
-- A regra "uma licença, um computador" é garantida pelo banco.
create unique index computadores_um_ativo on public.computadores (licenca_id) where ativo;
create index computadores_licenca on public.computadores (licenca_id, ativado_em desc);
create index computadores_usuario on public.computadores (usuario_id);

create table public.trocas_computador (
  id bigint generated always as identity primary key,
  licenca_id uuid not null references public.licencas (id) on delete cascade,
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  computador_antigo uuid references public.computadores (id) on delete set null,
  computador_novo uuid references public.computadores (id) on delete set null,
  criado_em timestamptz not null default now()
);
create index trocas_licenca on public.trocas_computador (licenca_id, criado_em);

create table public.carteiras (
  usuario_id uuid primary key references public.perfis (id) on delete cascade,
  saldo integer not null default 0 check (saldo >= 0),        -- disponível
  reservado integer not null default 0 check (reservado >= 0),
  atualizado_em timestamptz not null default now()
);

create table public.movimentacoes (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  tipo text not null check (tipo in ('compra', 'plano', 'cortesia', 'reserva', 'consumo', 'devolucao', 'estorno', 'ajuste')),
  quantidade integer not null,      -- efeito no saldo disponível; consumo confirmado = 0
  saldo_depois integer not null,
  descricao text not null,
  referencia text,
  criado_em timestamptz not null default now()
);
create index movimentacoes_usuario on public.movimentacoes (usuario_id, id desc);
-- Um pagamento nunca credita duas vezes.
create unique index movimentacoes_referencia on public.movimentacoes (tipo, referencia)
  where tipo in ('compra', 'plano', 'cortesia', 'estorno') and referencia is not null;

-- ---------- Interno (só o back-end) ----------

create table interno.configuracoes (
  chave text primary key,
  valor jsonb not null,
  descricao text not null
);

create table interno.administradores (
  usuario_id uuid primary key references public.perfis (id) on delete cascade,
  papel text not null check (papel in ('dono', 'suporte')),
  criado_em timestamptz not null default now()
);

create table interno.acoes_admin (
  id bigint generated always as identity primary key,
  admin_id uuid not null,
  acao text not null,
  usuario_id uuid,
  motivo text not null,
  detalhes jsonb not null default '{}',
  criado_em timestamptz not null default now()
);
create index acoes_admin_usuario on interno.acoes_admin (usuario_id, id desc);

create table interno.trocas_extras (
  id bigint generated always as identity primary key,
  licenca_id uuid not null references public.licencas (id) on delete cascade,
  criado_em timestamptz not null default now()
);

create table interno.clientes_pagamento (
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  provedor text not null,
  id_externo text not null,
  primary key (usuario_id, provedor)
);

create table interno.pagamentos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid references public.perfis (id) on delete set null,
  plano_codigo text references public.planos (codigo),
  provedor text not null,
  id_externo text not null,
  assinatura_externa text,
  valor_centavos integer not null,
  moeda text not null,
  pago_em timestamptz not null default now(),
  reembolsado_em timestamptz,
  unique (provedor, id_externo)
);
create index pagamentos_usuario on interno.pagamentos (usuario_id, pago_em desc);

create table interno.eventos_pagamento (
  provedor text not null,
  id_externo text not null,
  tipo text not null,
  resumo jsonb not null default '{}',
  recebido_em timestamptz not null default now(),
  primary key (provedor, id_externo)
);

create table interno.reservas_creditos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  chave text not null,              -- repetição do mesmo pedido não reserva de novo
  quantidade integer not null check (quantidade > 0),
  descricao text not null,
  estado text not null default 'aberta' check (estado in ('aberta', 'consumida', 'devolvida')),
  criado_em timestamptz not null default now(),
  expira_em timestamptz not null,
  unique (usuario_id, chave)
);
create index reservas_abertas on interno.reservas_creditos (usuario_id, expira_em) where estado = 'aberta';

create table interno.versoes (
  id uuid primary key default gen_random_uuid(),
  numero text not null check (numero ~ '^\d{1,5}\.\d{1,5}\.\d{1,5}$'),
  ordem integer[] generated always as (string_to_array(numero, '.')::integer[]) stored,
  plataforma text not null check (plataforma in ('win-x64')),
  arquivo text not null,            -- id do arquivo no GitHub, ou nome no ambiente local
  tamanho bigint not null check (tamanho > 0),
  sha512 text not null,
  assinatura text not null,
  notas text not null default '',
  publicada_em timestamptz,         -- null = rascunho ou retirada
  criado_em timestamptz not null default now(),
  unique (plataforma, numero)
);

create table interno.emails (
  id bigint generated always as identity primary key,
  para text not null,
  modelo text not null,
  dados jsonb not null default '{}',
  tentativas integer not null default 0,
  erro text,
  criado_em timestamptz not null default now(),
  enviado_em timestamptz
);

create table interno.limites (
  chave text not null,
  janela timestamptz not null,
  total integer not null default 1,
  primary key (chave, janela)
);

create table interno.lista_espera (
  email text primary key,
  consentimento_em timestamptz not null default now(),
  versao_consentimento text not null,
  paga_claude text not null check (paga_claude in ('sim', 'nao', 'nao-sei')),
  computador text not null check (computador in ('windows', 'mac', 'outro', 'so-celular')),
  idioma text not null check (idioma in ('pt-BR', 'en'))
);

insert into interno.configuracoes (chave, valor, descricao) values
  ('trocas_por_mes', '2', 'Trocas de computador por mês do calendário, fuso de São Paulo [DECIDIDO]'),
  ('carencia_dias', '3', 'Dias de uso normal com pagamento pendente [PROPOSTA]'),
  ('prazo_exportar_dias', '7', 'Dias para exportar o que estava em andamento depois do fim do acesso [PROPOSTA]'),
  ('licenca_minutos', '15', 'Validade da licença assinada'),
  ('renovar_a_cada_s', '300', 'Intervalo de renovação pelo aplicativo'),
  ('tolerancia_sem_internet_s', '600', 'Tempo sem internet antes de bloquear [PROPOSTA]'),
  ('versao_minima', '"0.0.0"', 'Versão mais antiga do aplicativo que ainda abre'),
  ('reserva_minutos', '15', 'Tempo máximo de uma reserva de créditos antes de voltar ao saldo'),
  ('creditos_cortesia', '0', 'Créditos dados na primeira licença. Zero até haver preço definido');

-- ---------- Regras de acesso ----------
-- O Supabase concede tudo a anon e authenticated por padrão: retirar e devolver só a leitura.

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

alter table public.perfis enable row level security;
alter table public.planos enable row level security;
alter table public.assinaturas enable row level security;
alter table public.licencas enable row level security;
alter table public.computadores enable row level security;
alter table public.trocas_computador enable row level security;
alter table public.carteiras enable row level security;
alter table public.movimentacoes enable row level security;

grant select on public.perfis, public.licencas, public.trocas_computador, public.carteiras, public.movimentacoes to authenticated;
grant select (id, usuario_id, plano_codigo, status, periodo_fim, cancelar_no_fim, criado_em) on public.assinaturas to authenticated;
grant select (id, licenca_id, usuario_id, nome, sistema, versao_app, ativo, ativado_em, visto_em, desativado_em, motivo_desativacao)
  on public.computadores to authenticated;

create policy "le o proprio" on public.perfis for select to authenticated using (id = (select auth.uid()));
create policy "le o proprio" on public.assinaturas for select to authenticated using (usuario_id = (select auth.uid()));
create policy "le o proprio" on public.licencas for select to authenticated using (usuario_id = (select auth.uid()));
create policy "le o proprio" on public.computadores for select to authenticated using (usuario_id = (select auth.uid()));
create policy "le o proprio" on public.trocas_computador for select to authenticated using (usuario_id = (select auth.uid()));
create policy "le o proprio" on public.carteiras for select to authenticated using (usuario_id = (select auth.uid()));
create policy "le o proprio" on public.movimentacoes for select to authenticated using (usuario_id = (select auth.uid()));

-- Avisos em tempo real (seção 7). A publicação só existe no Supabase.
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.licencas, public.computadores, public.carteiras;
  end if;
end $$;
