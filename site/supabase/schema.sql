-- Distrito015 — schema mínimo (rodar no SQL Editor do Supabase)
-- Acesso só pelo servidor (service role). RLS ligado e sem políticas públicas.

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

alter table public.pedidos enable row level security;
alter table public.lista_espera enable row level security;
