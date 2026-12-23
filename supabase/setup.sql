-- John Olubiyi Akinola portfolio: database for the admin page.
-- Paste supabase/setup.sql (this file plus the starting content) into the
-- Supabase SQL editor and run it once. Running it again is safe: it refreshes
-- the rules and never overwrites content that is already there.

-- ---------------------------------------------------------------- tables

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.filters (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 30 and lower(name) <> 'all'),
  position int not null default 0,
  constraint filters_name_key unique (name) deferrable initially deferred
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  youtube_id text not null unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text not null check (char_length(title) between 1 and 120),
  type text not null check (char_length(type) between 1 and 60),
  filter_id uuid references public.filters (id) on delete set null,
  featured boolean not null default false, -- true: Selected work, false: More edits
  position int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  video_id uuid references public.videos (id) on delete set null,
  position int not null default 0
);

create table if not exists public.site_content (
  id boolean primary key default true check (id), -- only ever one row
  headline text not null,
  line text not null,
  description text not null,
  tools text not null,
  clients_label text not null,
  about_heading text not null,
  about_text text not null, -- paragraphs separated by an empty line
  photo_path text, -- empty: the photo that ships with the site
  photo_width int,
  photo_height int,
  contact_heading text not null, -- one or two lines
  contact_line text not null,
  email text not null check (email like '%_@_%'),
  whatsapp text not null check (whatsapp ~ '^[0-9]{8,15}$'),
  youtube_url text not null check (youtube_url like 'https://%'),
  instagram_url text not null check (instagram_url like 'https://%'),
  linkedin_url text not null check (linkedin_url like 'https://%')
);

-- ---------------------------------------------------------------- who is an admin

-- Not reachable through the public API.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------- access rules

alter table public.admins enable row level security;
alter table public.filters enable row level security;
alter table public.videos enable row level security;
alter table public.clients enable row level security;
alter table public.site_content enable row level security;

revoke all on public.admins, public.filters, public.videos, public.clients, public.site_content from anon, authenticated;
grant select on public.filters, public.videos, public.clients, public.site_content to anon, authenticated;
grant insert, update, delete on public.filters, public.videos, public.clients to authenticated;
grant update on public.site_content to authenticated;
grant select on public.admins to authenticated;

-- Admins are added by hand in the SQL editor, so nobody can add themselves.
drop policy if exists "See your own admin record" on public.admins;
create policy "See your own admin record" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Drafts are never visible to the public.
drop policy if exists "Anyone sees published videos" on public.videos;
create policy "Anyone sees published videos" on public.videos
  for select to anon, authenticated using (status = 'published' or (select private.is_admin()));
drop policy if exists "Admins add videos" on public.videos;
create policy "Admins add videos" on public.videos
  for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "Admins change videos" on public.videos;
create policy "Admins change videos" on public.videos
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "Admins delete videos" on public.videos;
create policy "Admins delete videos" on public.videos
  for delete to authenticated using ((select private.is_admin()));

drop policy if exists "Anyone sees filters" on public.filters;
create policy "Anyone sees filters" on public.filters for select to anon, authenticated using (true);
drop policy if exists "Admins manage filters" on public.filters;
create policy "Admins manage filters" on public.filters
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy if exists "Anyone sees client names" on public.clients;
create policy "Anyone sees client names" on public.clients for select to anon, authenticated using (true);
drop policy if exists "Admins manage client names" on public.clients;
create policy "Admins manage client names" on public.clients
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy if exists "Anyone sees site text" on public.site_content;
create policy "Anyone sees site text" on public.site_content for select to anon, authenticated using (true);
drop policy if exists "Admins change site text" on public.site_content;
create policy "Admins change site text" on public.site_content
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------- saving lists in one step

-- These run with the caller's own rights, so the rules above still apply.

create or replace function public.order_videos(ids uuid[]) returns void
language sql security invoker set search_path = '' as $$
  update public.videos v set position = o.n
  from unnest(ids) with ordinality as o (id, n)
  where v.id = o.id;
$$;

create or replace function public.save_filters(items jsonb, removed uuid[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.filters where id = any (removed);
  update public.filters f set name = t.item ->> 'name', position = t.n
    from jsonb_array_elements(items) with ordinality as t (item, n)
    where f.id = (t.item ->> 'id')::uuid;
  insert into public.filters (name, position)
    select t.item ->> 'name', t.n
    from jsonb_array_elements(items) with ordinality as t (item, n)
    where t.item ->> 'id' is null;
  set constraints all immediate; -- report a repeated name here, not after the save
end;
$$;

create or replace function public.save_clients(items jsonb, removed uuid[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.clients where id = any (removed);
  update public.clients c
    set name = t.item ->> 'name', video_id = (t.item ->> 'video_id')::uuid, position = t.n
    from jsonb_array_elements(items) with ordinality as t (item, n)
    where c.id = (t.item ->> 'id')::uuid;
  insert into public.clients (name, video_id, position)
    select t.item ->> 'name', (t.item ->> 'video_id')::uuid, t.n
    from jsonb_array_elements(items) with ordinality as t (item, n)
    where t.item ->> 'id' is null;
end;
$$;

revoke all on function public.order_videos(uuid[]) from public, anon;
revoke all on function public.save_filters(jsonb, uuid[]) from public, anon;
revoke all on function public.save_clients(jsonb, uuid[]) from public, anon;
grant execute on function public.order_videos(uuid[]) to authenticated;
grant execute on function public.save_filters(jsonb, uuid[]) to authenticated;
grant execute on function public.save_clients(jsonb, uuid[]) to authenticated;

-- ---------------------------------------------------------------- limited login attempts

create table if not exists private.attempts (
  key text not null, -- a scrambled network address, never the address itself
  at timestamptz not null default now()
);
alter table private.attempts enable row level security; -- only the function below can touch it
create index if not exists attempts_key_at on private.attempts (key, at);

-- Records a try and says whether it is allowed: 10 every 15 minutes.
create or replace function public.allow_attempt(attempt_key text) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare
  tries int;
begin
  if attempt_key is null or char_length(attempt_key) > 100 then
    return false;
  end if;
  perform pg_advisory_xact_lock(hashtext(attempt_key)); -- tries sent at the same moment count one by one
  delete from private.attempts where at < now() - interval '15 minutes';
  select count(*) into tries from private.attempts where key = attempt_key;
  if tries >= 10 then
    return false;
  end if;
  insert into private.attempts (key) values (attempt_key);
  return true;
end;
$$;
revoke all on function public.allow_attempt(text) from public;
grant execute on function public.allow_attempt(text) to anon, authenticated;

-- ---------------------------------------------------------------- About photo

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site', 'site', true, 3145728, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins manage site pictures" on storage.objects;
create policy "Admins manage site pictures" on storage.objects
  for all to authenticated
  using (bucket_id = 'site' and (select private.is_admin()))
  with check (bucket_id = 'site' and (select private.is_admin()));

-- ---------------------------------------------------------------- starting content

-- Only fills an empty database. Written from src/lib/content.ts by `npm run db:setup`.
do $seed$
begin
  if exists (select 1 from public.site_content) then
    return;
  end if;

  insert into public.filters (name, position) values
    ('Commercial', 1),
    ('Motion', 2),
    ('Film', 3),
    ('Music', 4);

  insert into public.videos (youtube_id, title, type, filter_id, featured, position, status, published_at)
  select v.youtube_id, v.title, v.type, f.id, v.featured, v.position, 'published', now()
  from (values
    ('eaeRZyb3w98', 'Teesside Karting', 'Social media advert', null, true, 1),
    ('RiQ3UHXzP4I', 'META x AEP', 'Event highlight', null, true, 2),
    ('nFNIrqO1Hx0', 'David Attenborough at 99', 'Short nature documentary', null, true, 3),
    ('r7p5Z3UCr-k', 'Lagos State Employment Trust Fund', 'Brand film', 'Commercial', false, 1),
    ('J0MPDAWu-NY', 'Triumph 30', 'Advert', 'Commercial', false, 2),
    ('W9me939oOBY', 'WEPROCESS', 'Advert', 'Commercial', false, 3),
    ('rZM3xqExv8w', 'Young & Free Conference', 'TV and social media advert', 'Commercial', false, 4),
    ('vFztXs7hxUY', 'FATE Foundation', '2021 montage', 'Commercial', false, 5),
    ('MYjNICT14aQ', 'Teesside Karting logo', 'Logo animation', 'Motion', false, 6),
    ('HmUzOaCy8eU', 'Playstack', 'YouTube intro', 'Motion', false, 7),
    ('fEh4K1xMsts', 'Celebration Church', 'Stream intro', 'Motion', false, 8),
    ('gQ7djdz4a4g', 'An Air of Silence', 'Short film', 'Film', false, 9),
    ('dL0_FF3NuM4', 'Trust The Process', 'Short film', 'Film', false, 10),
    ('h8iN2_9t64M', 'Holy Ghost, Emmanuel Iren x Sinach', 'Music', 'Music', false, 11)
  ) as v (youtube_id, title, type, filter, featured, position)
  left join public.filters f on f.name = v.filter;

  insert into public.clients (name, video_id, position)
  select c.name, v.id, c.position
  from (values
    ('Teesside Karting', 'eaeRZyb3w98', 1),
    ('Lagos State Employment Trust Fund', 'r7p5Z3UCr-k', 2),
    ('META x AEP', 'RiQ3UHXzP4I', 3),
    ('FATE Foundation', 'vFztXs7hxUY', 4),
    ('Playstack', 'HmUzOaCy8eU', 5),
    ('WEPROCESS', 'W9me939oOBY', 6),
    ('Celebration Church', 'fEh4K1xMsts', 7)
  ) as c (name, youtube_id, position)
  left join public.videos v on v.youtube_id = c.youtube_id;

  insert into public.site_content (headline, line, description, tools, clients_label, about_heading, about_text, contact_heading, contact_line, email, whatsapp, youtube_url, instagram_url, linkedin_url) values (
    'John Akinola',
    'I turn raw footage into stories that inspire, educate and hold attention.',
    'Adverts, brand films, event highlights, logo animation and documentaries, for clients including Teesside Karting, FATE Foundation and the Lagos State Employment Trust Fund.',
    'Premiere Pro / After Effects / DaVinci Resolve',
    'Brands I''ve edited for',
    'Hello, I''m John.',
    'I''m a video editor and documentary filmmaker. My work is driven by a love for people, nature, adventure and purpose. I draw inspiration from David Attenborough, and I made a short nature documentary to celebrate his 99th birthday.

I studied Mass Communication, focusing on broadcast journalism, then took a Master''s in Producing for Film and TV. I''ve spent five years telling stories through video, in Premiere Pro, After Effects, DaVinci Resolve, Audition, Final Cut and CapCut.

Away from the edit, I love a good adventure and a good film. The Godfather, Pride & Prejudice and The Lord of the Rings are favourites, and I''m a huge fan of Severance, Black Mirror, Brassic and The Office.',
    'Got footage?
Let''s talk.',
    'Tell me about your project, then send it to me on WhatsApp or by email.',
    'olubiyiakinola@gmail.com',
    '447562926497',
    'https://www.youtube.com/@johnolubiyi',
    'https://www.instagram.com/johnolubiyi.mp4/',
    'https://www.linkedin.com/in/limitlessjohn120'
  );
end;
$seed$;
