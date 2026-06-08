create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  nickname text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.kits (
  id uuid primary key default gen_random_uuid(),
  kit_name text not null,
  creator_name text,
  kit_type text not null check (kit_type in ('tea', 'coffee', 'mixed')),
  description text,
  deadline date,
  reveal_policy text not null default 'after_submit' check (reveal_policy in ('after_submit', 'after_deadline', 'manual', 'private')),
  visibility_policy text not null default 'creator_only' check (visibility_policy in ('after_submit', 'after_deadline', 'creator_only', 'private')),
  identity_policy text not null default 'nickname' check (identity_policy in ('anonymous', 'nickname', 'creator_only_nickname')),
  status text not null default 'active' check (status in ('draft', 'active', 'closed')),
  entry_code text not null unique,
  entry_password_hash text not null,
  creator_result_slug text not null unique,
  creator_result_password_hash text not null,
  is_answer_revealed boolean not null default false,
  sample_count integer not null default 0 check (sample_count >= 0),
  code_mapping_storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  kit_id uuid not null references public.kits(id) on delete cascade,
  item_no integer not null,
  item_name_admin text not null,
  category text,
  origin text,
  cultivar text,
  processing text,
  roast_level text,
  quantity_per_sample text,
  sample_count integer not null default 1 check (sample_count > 0),
  answer_note text,
  created_at timestamptz not null default now(),
  unique (kit_id, item_no)
);

create table if not exists public.sample_codes (
  id uuid primary key default gen_random_uuid(),
  kit_id uuid not null references public.kits(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  sample_no integer not null,
  blind_code text not null unique check (blind_code ~ '^[0-9A-F]{6}$'),
  created_at timestamptz not null default now(),
  unique (kit_id, item_id, sample_no)
);

create table if not exists public.form_schemas (
  id uuid primary key default gen_random_uuid(),
  kit_id uuid not null references public.kits(id) on delete cascade,
  version integer not null default 1,
  fields_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (kit_id, version)
);

create table if not exists public.kit_memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kit_id uuid not null references public.kits(id) on delete cascade,
  registered_at timestamptz not null default now(),
  unique (user_id, kit_id)
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  kit_id uuid not null references public.kits(id) on delete cascade,
  sample_code_id uuid not null references public.sample_codes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname_snapshot text,
  answers_json jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now(),
  unique (user_id, sample_code_id)
);

create table if not exists public.admin_uploaded_files (
  id uuid primary key default gen_random_uuid(),
  kit_id uuid references public.kits(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  row_count integer,
  created_at timestamptz not null default now()
);

create table if not exists public.security_attempts (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  subject text,
  ip_hash text,
  user_id uuid,
  success boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace view public.blind_codes as
select
  sample_codes.id,
  sample_codes.kit_id,
  sample_codes.blind_code as code,
  sample_codes.item_id,
  sample_codes.sample_no,
  items.item_no,
  items.item_name_admin as item_name,
  jsonb_build_object(
    'origin', items.origin,
    'cultivar', items.cultivar,
    'processing', items.processing,
    'roast_level', items.roast_level,
    'answer_note', items.answer_note
  ) as item_meta,
  sample_codes.created_at
from public.sample_codes
join public.items on items.id = sample_codes.item_id;

create or replace view public.kit_registrations as
select id, user_id, kit_id, registered_at
from public.kit_memberships;

alter table public.profiles enable row level security;
alter table public.kits enable row level security;
alter table public.items enable row level security;
alter table public.sample_codes enable row level security;
alter table public.form_schemas enable row level security;
alter table public.kit_memberships enable row level security;
alter table public.submissions enable row level security;
alter table public.admin_uploaded_files enable row level security;
alter table public.security_attempts enable row level security;

create policy "profiles own read" on public.profiles for select using (auth.uid() = id);
create policy "profiles own insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles own update" on public.profiles for update using (auth.uid() = id);

create policy "members read active kits" on public.kits
  for select using (
    status = 'active'
    and exists (
      select 1 from public.kit_memberships
      where kit_memberships.kit_id = kits.id
        and kit_memberships.user_id = auth.uid()
    )
  );

create policy "members read own memberships" on public.kit_memberships
  for select using (auth.uid() = user_id);

create policy "members insert own memberships" on public.kit_memberships
  for insert with check (auth.uid() = user_id);

create policy "members read own submissions" on public.submissions
  for select using (auth.uid() = user_id);

create policy "members insert own submissions" on public.submissions
  for insert with check (auth.uid() = user_id);
