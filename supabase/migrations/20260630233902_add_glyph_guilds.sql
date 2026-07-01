-- Glyph Guilds: grupos assíncronos de amigos com torneio semanal.
-- Pontuação e "Today's Results" são derivados de game_history (attempts,
-- won, used_key) on-demand — sem coluna nova lá, sem tabela de pontos
-- materializada (volume esperado é de dezenas de membros, não milhares).

create table public.guilds (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  emoji       text not null default '🎯',
  invite_code text not null unique,
  owner_id    uuid references auth.users not null,
  created_at  timestamptz default now()
);

create table public.guild_members (
  guild_id  uuid references public.guilds(id) on delete cascade,
  user_id   uuid references auth.users not null,
  joined_at timestamptz default now(),
  primary key (guild_id, user_id)
);

-- Limite de membros (20) é aplicado na Edge Function antes do insert, não
-- via constraint — Postgres não tem um jeito direto de checar COUNT(*) em
-- check constraint sem trigger, e a Edge Function já é o único caminho de
-- escrita (controle de acesso via service role).

alter table public.guilds enable row level security;
alter table public.guild_members enable row level security;

create index guild_members_user_id_idx on public.guild_members(user_id);
create index guild_members_guild_id_idx on public.guild_members(guild_id);

-- security definer: bypassa RLS para checar membership sem recursão de
-- policy (guild_members referenciando a si mesma na própria policy de
-- leitura causaria a policy ser reavaliada dentro da subquery).
-- search_path fixo em '' (e referências public.* qualificadas) evita
-- sequestro de schema.
create or replace function public.is_guild_member(p_guild_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.guild_members
    where guild_id = p_guild_id and user_id = (select auth.uid())
  );
$$;

-- Membros (e o owner) podem ler a guild; só leitura via policy — toda
-- escrita passa pela Edge Function com service role.
create policy "members can read their guilds" on public.guilds
  for select
  using (
    owner_id = (select auth.uid())
    or (select public.is_guild_member(id))
  );

create policy "members can read guild membership" on public.guild_members
  for select
  using (
    user_id = (select auth.uid())
    or (select public.is_guild_member(guild_id))
  );
