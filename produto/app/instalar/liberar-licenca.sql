-- Libera o Beemotion por 1 ano para uma conta já criada em Authentication > Users.
-- Troque o e-mail abaixo pelo da conta e clique em Run. A resposta mostra o e-mail e a validade.
with conta as (
  insert into public.perfis (id, email)
  select id, email from auth.users where lower(email) = lower('SEU-EMAIL-AQUI')
  on conflict (id) do update set email = excluded.email
  returning id, email
), licenca as (
  insert into public.licencas (usuario_id, estado, valida_ate)
  select id, 'ativa', now() + interval '1 year' from conta
  on conflict (usuario_id) do update set estado = 'ativa', estado_desde = now(), valida_ate = excluded.valida_ate, bloqueada_em = null, atualizado_em = now()
  returning usuario_id, valida_ate
)
select conta.email, licenca.valida_ate from conta join licenca on licenca.usuario_id = conta.id;
