-- Positions and answers: no identity, readable by everyone (needed for twin and agreement maths).
create table public.players (
  id uuid primary key references auth.users(id) on delete cascade,
  x double precision not null check (x between -1 and 1),
  y double precision not null check (y between -1 and 1),
  archetype text not null,
  answers jsonb not null,
  updated_at timestamptz not null default now()
);
-- Name, photo and visibility. Others only see you if you are public and not hidden.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 20),
  avatar_url text,
  is_public boolean not null default true,
  hidden boolean not null default false, -- host moderation only
  updated_at timestamptz not null default now()
);
-- One row per answer, for the room split.
create table public.responses (
  player_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  option_idx smallint not null check (option_idx in (0, 1)),
  primary key (player_id, question_id)
);

alter table public.players enable row level security;
alter table public.profiles enable row level security;
alter table public.responses enable row level security;

grant select on public.players, public.profiles, public.responses to anon, authenticated;
grant insert, update on public.players, public.responses to authenticated;
grant insert (id, nickname, avatar_url, is_public, updated_at), update (nickname, avatar_url, is_public, updated_at)
  on public.profiles to authenticated; -- users can never set `hidden`

create policy "read players" on public.players for select to anon, authenticated using (true);
create policy "read responses" on public.responses for select to anon, authenticated using (true);
create policy "read visible profiles" on public.profiles for select to anon, authenticated
  using ((is_public and not hidden) or (select auth.uid()) = id);

create policy "write own player" on public.players for insert to authenticated with check ((select auth.uid()) = id);
create policy "update own player" on public.players for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "write own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "update own profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "write own response" on public.responses for insert to authenticated with check ((select auth.uid()) = player_id);
create policy "update own response" on public.responses for update to authenticated
  using ((select auth.uid()) = player_id) with check ((select auth.uid()) = player_id);

create view public.question_stats with (security_invoker = true) as
  select question_id, option_idx, count(*)::int as n from public.responses group by 1, 2;
grant select on public.question_stats to anon, authenticated;

alter publication supabase_realtime add table public.players, public.profiles;

-- Dithered avatars: avatars/<uid>/avatar.png, each user writes only their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 65536, array['image/png']) on conflict (id) do nothing;
create policy "avatar own select" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar own update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
