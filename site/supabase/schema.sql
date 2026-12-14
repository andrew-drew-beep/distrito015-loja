-- Distrito015 — schema mínimo (rodar no SQL Editor do Supabase)
-- Acesso só pelo servidor (service role). RLS ligado e sem políticas públicas.

begin;

create table if not exists public.pedidos (
  id             text primary key,
  status         text not null,
  email          text not null,
  total_centavos integer not null,
  mp_payment_id  text,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now(),
  dados          jsonb not null
);
create index if not exists pedidos_status_idx on public.pedidos (status);
create index if not exists pedidos_criado_idx on public.pedidos (criado_em desc);
create index if not exists pedidos_mp_idx on public.pedidos (mp_payment_id);

create table if not exists public.lista_espera (
  id        bigint generated always as identity primary key,
  email     text not null,
  whatsapp  text,
  drop      text not null default 'geral',
  criado_em timestamptz not null default now(),
  unique (email, drop)
);

-- Avise-me: quem quer ser avisado quando um tamanho esgotado voltar
create table if not exists public.avise_me (
  id         bigint generated always as identity primary key,
  slug       text not null,
  cor        text not null,
  tamanho    text not null,
  email      text,
  whatsapp   text,
  contato    text not null,           -- e-mail ou WhatsApp, para não duplicar
  criado_em  timestamptz not null default now(),
  avisado_em timestamptz,
  unique (slug, cor, tamanho, contato)
);
create index if not exists avise_me_peca_idx on public.avise_me (slug, cor, tamanho) where avisado_em is null;

alter table public.pedidos enable row level security;
alter table public.lista_espera enable row level security;
alter table public.avise_me enable row level security;

revoke all on table public.pedidos, public.lista_espera, public.avise_me from public, anon, authenticated;
grant select, insert, update on table public.pedidos, public.lista_espera, public.avise_me to service_role;
revoke all on sequence public.lista_espera_id_seq, public.avise_me_id_seq from public, anon, authenticated;
grant usage, select on sequence public.lista_espera_id_seq, public.avise_me_id_seq to service_role;

commit;

-- Lembrete de Pix vencendo: chama a rota da loja a cada minuto (pg_cron + pg_net, disponíveis no Supabase).
-- 1) Database → Extensions: ligue pg_cron e pg_net.
-- 2) Troque <SITE> e <CRON_SECRET> (o mesmo valor da variável CRON_SECRET na Vercel) e rode:
-- select cron.schedule(
--   'd015-lembrete-pix',
--   '* * * * *',
--   $$ select net.http_post(
--        url := '<SITE>/api/cron/lembrete-pix',
--        headers := '{"Authorization": "Bearer <CRON_SECRET>"}'::jsonb
--      ) $$
-- );
