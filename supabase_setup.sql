-- Run once in Supabase -> SQL Editor -> New query -> Run

create table if not exists public.pages (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  page_id text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, page_id)
);

create table if not exists public.media (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  page_id text not null,
  storage_path text not null,
  style jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  last_page_id text,
  last_view text,
  bookmarks jsonb not null default '{}'::jsonb,
  tool_prefs jsonb not null default '{}'::jsonb,
  last_song text,
  updated_at timestamptz not null default now()
);

alter table public.pages enable row level security;
alter table public.media enable row level security;
alter table public.settings enable row level security;

create policy "own pages" on public.pages for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own media" on public.media for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own settings" on public.settings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Private photo bucket, one folder per user
insert into storage.buckets (id, name, public) values ('photos', 'photos', false)
on conflict (id) do nothing;

create policy "own photos" on storage.objects for all to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Required table privileges for signed-in users (fixes 403 / 42501 permission denied)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.pages to authenticated;
grant select, insert, update, delete on public.media to authenticated;
grant select, insert, update, delete on public.settings to authenticated;
