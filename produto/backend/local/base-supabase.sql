-- Imita o mínimo do Supabase para rodar fora dele: papéis, esquema auth e auth.uid().
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
