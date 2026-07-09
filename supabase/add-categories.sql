-- ─────────────────────────────────────────────────────────────────────────
-- RIMA BERG — categories table (migration)
-- ─────────────────────────────────────────────────────────────────────────
-- Run once in the Supabase SQL editor. Idempotent — safe to re-run; the seed
-- uses ON CONFLICT DO NOTHING so it never clobbers edits made in /admin.
--
-- Moves the catalogue categories out of the hardcoded TS list and into a table
-- the /admin panel can manage: add new categories, rename them (EN/LT), choose
-- which ones surface on the home page, and reorder the nav.
--
-- Access model mirrors `products`: anon key reads published rows; the /admin
-- panel writes with the service role key (bypasses RLS) from server actions.
-- ─────────────────────────────────────────────────────────────────────────

create table if not exists public.categories (
  slug          text primary key,               -- url slug + product.category value
  name_en       text not null default '',
  name_lt       text not null default '',
  image         text not null default '',        -- home tile photo (path or url)
  sort_order    integer not null default 0,      -- nav + home ordering
  show_on_home  boolean not null default false,  -- appears in the home category tiles
  show_in_nav   boolean not null default true,   -- appears in the category filter nav
  published     boolean not null default true,   -- category is active/browsable
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists categories_sort_idx on public.categories (sort_order);

-- ── updated_at trigger (reuses public.touch_updated_at from schema.sql) ──────
drop trigger if exists categories_touch on public.categories;
create trigger categories_touch before update on public.categories
  for each row execute function public.touch_updated_at();

-- ── Row Level Security ──────────────────────────────────────────────────────
alter table public.categories enable row level security;

drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories
  for select using (published = true);

-- ── Seed the existing categories + the new "bracelets" ──────────────────────
-- ON CONFLICT DO NOTHING: keeps any edits already made in /admin.
-- NOTE: "carrousel" is intentionally NOT a category here. It's a system
-- collection that powers the home hero only (pieces live in
-- src/data/products.manual.ts and are excluded from the catalogue by code) —
-- it must not appear in the /admin categories list as a browsable rubric.
insert into public.categories (slug, name_en, name_lt, image, sort_order, show_on_home, show_in_nav, published) values
  ('earrings',   'Earrings',   'Auskarai',    '/products/NYOT6592.JPG', 1, true,  true,  true),
  ('rings',      'Rings',      'Žiedai',       '/products/POMT3567.JPG', 2, true,  true,  true),
  ('pendants',   'Pendants',   'Pakabukai',    '/products/DKIV8831.JPEG', 3, true,  true,  true),
  ('engagement', 'Engagement', 'Sužadėtuvių',  '/products/ERGF9671.JPG', 4, true,  true,  true),
  ('bracelets',  'Bracelets',  'Apyrankės',    '',                       5, false, true,  true)
on conflict (slug) do nothing;
