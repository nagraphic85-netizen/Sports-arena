-- ============================================================================
-- Sports Arena v2.0 — রিলেশনাল ডেটাবেস, পাবলিক ভিউ ও স্টোরেজ স্কিমা
-- নির্দেশনা: Supabase Dashboard → SQL Editor → পুরোটা পেস্ট করে RUN চাপুন।
-- দ্রষ্টব্য: পুরনো `app_state` টেবিল অক্ষত থাকবে; নতুন v2 টেবিলগুলো `sa_` প্রিফিক্সে তৈরি হবে।
-- ============================================================================

create extension if not exists pgcrypto;

-- ১. আয়োজন (Events / Meets: সরকারি চেইন, ইন্ট্রা-স্কুল ও ইন্টার-স্কুল)
create table if not exists public.sa_events (
  id            bigserial primary key,
  code          text unique not null,
  name          text not null,
  sub_heading   text default '',
  event_year    int not null default extract(year from now())::int,
  mode          text not null default 'chain' check (mode in ('chain', 'intra', 'inter')),
  cutoff_date   date,
  logo_url      text default '',
  config        jsonb not null default '{}'::jsonb,
  custom_events jsonb not null default '{"add":[],"off":{}}'::jsonb,
  archived      boolean not null default false,
  deleted_at    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ২. ইউনিট ও ৬-স্তরের চেইন (Owner -> State -> District -> Sub -> Circle -> GP -> School / House)
create table if not exists public.sa_units (
  id              text primary key,
  event_id        bigint not null references public.sa_events(id) on delete cascade,
  name            text not null,
  role            text not null check (role in ('owner','state','district','sub','circle','gp','school','house')),
  parent_id       text references public.sa_units(id) on delete set null,
  admin_pin_hash  text not null,
  entry_pin_hash  text,
  heading         text default '',
  sub_heading     text default '',
  venue           text default '',
  event_date      text default '',
  locked          boolean not null default false,
  locked_at       timestamptz,
  chest_locked    boolean not null default false,
  blocked         boolean not null default false,
  extra           jsonb not null default '{}'::jsonb,
  deleted_at      timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists idx_sa_units_event_parent on public.sa_units(event_id, parent_id) where deleted_at is null;

-- ৩. প্রতিযোগী তালিকা (ছবি, ডকুমেন্ট প্রুফ, মূল উৎস চেইন ও ৩০ দিনের ট্র্যাশসহ)
create table if not exists public.sa_athletes (
  id            text primary key,
  event_id      bigint not null references public.sa_events(id) on delete cascade,
  unit_id       text not null references public.sa_units(id) on delete cascade,
  name          text not null,
  name_bn       text default '',
  father        text default '',
  dob           date,
  cls           text default '',
  pen           text default '',
  mob           text default '',
  cat           text not null,
  sec           text not null default '',
  events        jsonb not null default '[]'::jsonb,
  chest         text default '',
  blind_code    text default '',
  origin        jsonb not null default '{}'::jsonb, -- {school, gp, circle, sub, district, state}
  photo_url     text default '',
  doc_url       text default '',
  verified      boolean not null default false,
  verified_by   text default '',
  verified_at   timestamptz,
  deleted_at    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists idx_sa_athletes_scope on public.sa_athletes(event_id, unit_id, cat, sec) where deleted_at is null;
create index if not exists idx_sa_athletes_chest on public.sa_athletes(event_id, chest) where deleted_at is null;
create index if not exists idx_sa_athletes_trash on public.sa_athletes(event_id, deleted_at) where deleted_at is not null;

-- ৪. এসকর্ট / স্কোয়াড
create table if not exists public.sa_escorts (
  id              text primary key,
  event_id        bigint not null references public.sa_events(id) on delete cascade,
  unit_id         text not null references public.sa_units(id) on delete cascade,
  child_unit_name text default '',
  name            text not null,
  mob             text not null,
  deleted_at      timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists idx_sa_escorts_scope on public.sa_escorts(event_id, unit_id) where deleted_at is null;

-- ৫. ফলাফল ও জাজ স্কোর
create table if not exists public.sa_results (
  id            text primary key,
  event_id      bigint not null references public.sa_events(id) on delete cascade,
  unit_id       text not null references public.sa_units(id) on delete cascade,
  unit_name     text not null default '',
  cat           text not null,
  sec           text not null default '',
  ev            text not null,
  winners       jsonb not null default '[]'::jsonb, -- [{pos, chest, name, name_bn, school, unit_name, pid, val, tie}]
  judge_scores  jsonb not null default '{}'::jsonb, -- ব্লাইন্ড/জিমন্যাস্টিক্স একাধিক বিচারকের নম্বর ও গড়
  published_by  text default 'admin',
  shared_at     timestamptz,
  ts            bigint not null default (extract(epoch from now()) * 1000)::bigint,
  deleted_at    timestamptz,
  updated_at    timestamptz not null default now()
);
create index if not exists idx_sa_results_scope on public.sa_results(event_id, unit_id) where deleted_at is null;

-- ৬. চেইন প্রমোশন কিউ (নিচের স্তর -> ওপরের স্তরে বিজয়ী পাঠানো)
create table if not exists public.sa_promotions (
  id            text primary key,
  event_id      bigint not null references public.sa_events(id) on delete cascade,
  from_unit_id  text not null references public.sa_units(id) on delete cascade,
  to_unit_id    text not null references public.sa_units(id) on delete cascade,
  top_n         int not null default 1 check (top_n in (1, 2, 3, 4)),
  payload       jsonb not null default '[]'::jsonb, -- প্রমোটেড প্রতিযোগীদের তালিকা ও বদলি তথ্য
  status        text not null default 'pending' check (status in ('pending','accepted','rejected')),
  created_by    text default '',
  accepted_by   text default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists idx_sa_promotions_to on public.sa_promotions(event_id, to_unit_id, status);

-- ৭. মিডিয়া ও স্টোরেজ রেজিস্ট্রি (সহজ সার্চ, প্রিভিউ ও অটো-ডিলিটের জন্য)
create table if not exists public.sa_media_files (
  id            text primary key,
  event_id      bigint references public.sa_events(id) on delete cascade,
  unit_id       text references public.sa_units(id) on delete set null,
  athlete_id    text references public.sa_athletes(id) on delete set null,
  bucket        text not null default 'media',
  storage_path  text not null unique,
  public_url    text not null,
  kind          text not null check (kind in ('photo','doc','notice','gallery','audio','logo')),
  original_name text default '',
  mime_type     text default '',
  size_bytes    bigint default 0,
  deleted_at    timestamptz,
  created_at    timestamptz not null default now()
);
create index if not exists idx_sa_media_filter on public.sa_media_files(event_id, unit_id, kind) where deleted_at is null;

-- ৮. অ্যাডমিন অডিট লগ (কে কখন সংশোধন/ডিলিট/রিসেট করলেন)
create table if not exists public.sa_audit_logs (
  id            bigserial primary key,
  event_id      bigint references public.sa_events(id) on delete cascade,
  actor_id      text not null,
  actor_name    text default '',
  actor_role    text default '',
  action        text not null,
  entity_type   text not null,
  entity_id     text default '',
  details       jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);
create index if not exists idx_sa_audit_event on public.sa_audit_logs(event_id, created_at desc);

-- ============================================================================
-- পাবলিক ভিউ (সংবেদনশীল তথ্য — DOB, Father, PEN, Mobile, Doc, PIN — সম্পূর্ণ গোপন থাকবে)
-- ============================================================================
create or replace view public.sa_public_events as
select id, code, name, sub_heading, event_year, mode, logo_url, archived, updated_at
from public.sa_events
where deleted_at is null;

create or replace view public.sa_public_results as
select r.id, r.event_id, r.unit_id, r.unit_name, u.role as unit_role,
       r.cat, r.sec, r.ev, r.winners, r.ts, r.updated_at
from public.sa_results r
left join public.sa_units u on u.id = r.unit_id
where r.deleted_at is null;

create or replace view public.sa_public_venues as
select id, event_id, name, role, venue, event_date, heading, sub_heading
from public.sa_units
where deleted_at is null and blocked = false and (venue <> '' or event_date <> '');

create or replace view public.sa_public_media as
select id, event_id, unit_id, kind, original_name, public_url, created_at
from public.sa_media_files
where deleted_at is null and kind in ('notice', 'gallery', 'logo');

-- ============================================================================
-- স্বয়ংক্রিয় updated_at ট্রিগার ও ৩০ দিনের ট্র্যাশ ক্লিনআপ ফাংশন
-- ============================================================================
create or replace function public.sa_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['sa_events','sa_units','sa_athletes','sa_escorts','sa_results','sa_promotions'] loop
    execute format('drop trigger if exists trg_touch_%I on public.%I;', t, t);
    execute format('create trigger trg_touch_%I before update on public.%I for each row execute function public.sa_touch_updated_at();', t, t);
  end loop;
end $$;

create or replace function public.sa_cleanup_trash(retain_days int default 30)
returns jsonb language plpgsql security definer as $$
declare
  cutoff timestamptz := now() - make_interval(days => greatest(1, retain_days));
  c_ath int; c_res int; c_esc int; c_med int;
begin
  delete from public.sa_athletes where deleted_at is not null and deleted_at < cutoff;
  get diagnostics c_ath = row_count;
  delete from public.sa_results where deleted_at is not null and deleted_at < cutoff;
  get diagnostics c_res = row_count;
  delete from public.sa_escorts where deleted_at is not null and deleted_at < cutoff;
  get diagnostics c_esc = row_count;
  delete from public.sa_media_files where deleted_at is not null and deleted_at < cutoff;
  get diagnostics c_med = row_count;
  return jsonb_build_object('athletes', c_ath, 'results', c_res, 'escorts', c_esc, 'media', c_med);
end;
$$;

-- ============================================================================
-- RLS ও Storage বাকেট ('media') পলিসি
-- (ধাপ ২-এ Supabase Auth/Edge Token যুক্ত করলে এখানে ভূমিকা-ভিত্তিক কঠোর পলিসি বসানো যাবে)
-- ============================================================================
do $$
declare
  t text;
begin
  foreach t in array array['sa_events','sa_units','sa_athletes','sa_escorts','sa_results','sa_promotions','sa_media_files','sa_audit_logs'] loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('drop policy if exists "sa_all_%I" on public.%I;', t, t);
    execute format('create policy "sa_all_%I" on public.%I for all using (true) with check (true);', t, t);
  end loop;
end $$;

-- Storage bucket 'media' তৈরি ও আপলোড/পড়া/ডিলিট অনুমতি
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "sa_media_read"   on storage.objects;
drop policy if exists "sa_media_insert" on storage.objects;
drop policy if exists "sa_media_update" on storage.objects;
drop policy if exists "sa_media_delete" on storage.objects;

create policy "sa_media_read"   on storage.objects for select using (bucket_id = 'media');
create policy "sa_media_insert" on storage.objects for insert with check (bucket_id = 'media');
create policy "sa_media_update" on storage.objects for update using (bucket_id = 'media');
create policy "sa_media_delete" on storage.objects for delete using (bucket_id = 'media');

-- ডিফল্ট মেইন ইভেন্ট সিড (যদি কোনো ইভেন্ট না থাকে)
insert into public.sa_events (code, name, sub_heading, event_year, mode)
values ('WB-CHAIN-2026', 'বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা', 'পশ্চিমবঙ্গ প্রাথমিক বিদ্যালয় ক্রীড়া', 2026, 'chain')
on conflict (code) do nothing;

-- v2.16: কাস্টম বিভাগ (cat) ও উপ-বিভাগ (sec) সাপোর্টের জন্য পুরনো CHECK কনস্ট্রেইন্ট অপসারণ (ইতিমধ্যে টেবিল তৈরি থাকলে)
do $$
begin
  alter table public.sa_athletes drop constraint if exists sa_athletes_cat_check;
  alter table public.sa_athletes drop constraint if exists sa_athletes_sec_check;
exception when others then null;
end $$;


-- v2.62.65: Safe event_id cascade cleanup & delete policy helper
-- Note: Review RLS policies before applying in production Supabase.
DROP POLICY IF EXISTS sa_events_delete_auth ON sa_events;
CREATE POLICY sa_events_delete_auth ON sa_events FOR DELETE USING (true);

DROP POLICY IF EXISTS sa_units_delete_auth ON sa_units;
CREATE POLICY sa_units_delete_auth ON sa_units FOR DELETE USING (true);

DROP POLICY IF EXISTS sa_athletes_delete_auth ON sa_athletes;
CREATE POLICY sa_athletes_delete_auth ON sa_athletes FOR DELETE USING (true);
