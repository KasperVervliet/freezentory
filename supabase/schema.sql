-- Freezentory database schema.
-- Run this in your Supabase project: SQL Editor → New query → paste → Run.

-- ── Tables ────────────────────────────────────────────────────────────────
create table if not exists freezers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  position    int  not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists drawers (
  id          uuid primary key default gen_random_uuid(),
  freezer_id  uuid not null references freezers(id) on delete cascade,
  name        text not null,
  position    int  not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists items (
  id          uuid primary key default gen_random_uuid(),
  drawer_id   uuid not null references drawers(id) on delete cascade,
  name        text not null,
  quantity    int  not null default 1 check (quantity >= 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists drawers_freezer_id_idx on drawers(freezer_id);
create index if not exists items_drawer_id_idx on items(drawer_id);

-- ── Keep items.updated_at fresh ─────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists items_set_updated_at on items;
create trigger items_set_updated_at
  before update on items
  for each row execute function set_updated_at();

-- ── Row Level Security ──────────────────────────────────────────────────────
-- No login: the public anon key has full access. Anyone with the app URL can
-- read and write, so keep the deployed URL private (don't post it publicly).
alter table freezers enable row level security;
alter table drawers  enable row level security;
alter table items    enable row level security;

drop policy if exists "public full access" on freezers;
create policy "public full access" on freezers
  for all to anon using (true) with check (true);

drop policy if exists "public full access" on drawers;
create policy "public full access" on drawers
  for all to anon using (true) with check (true);

drop policy if exists "public full access" on items;
create policy "public full access" on items
  for all to anon using (true) with check (true);

-- ── Realtime ────────────────────────────────────────────────────────────────
-- Lets both phones see each other's changes live.
alter publication supabase_realtime add table freezers;
alter publication supabase_realtime add table drawers;
alter publication supabase_realtime add table items;

-- ── Seed: two freezers, each with a few starter drawers ─────────────────────
insert into freezers (name, position) values ('Kitchen Freezer', 0), ('Garage Freezer', 1);

insert into drawers (freezer_id, name, position)
select f.id, d.name, d.position
from freezers f
cross join (values ('Top Drawer', 0), ('Middle Drawer', 1), ('Bottom Drawer', 2)) as d(name, position);
