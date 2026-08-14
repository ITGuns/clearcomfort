-- Clear Comfort — initial schema
--
-- Design notes
--   * Every table carries Row Level Security. The anon key used by the browser
--     can read NOTHING here; customer data is readable only by signed-in staff.
--   * Website visitors never write directly. The public form posts to the
--     `submit-lead` Edge Function, which uses the service-role key. That keeps
--     spam and tampering out of the leads table.
--   * Enum values match the TypeScript unions in src/lib/types.ts exactly.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type lead_status as enum (
  'new', 'contacted', 'qualified', 'appointment_requested', 'appointment_confirmed',
  'in_progress', 'completed', 'review_requested', 'won', 'lost'
);

create type lead_source as enum (
  'website_form', 'phone_call', 'missed_call_textback', 'chat_assistant',
  'referral', 'google', 'facebook'
);

create type property_type as enum ('residential', 'commercial');

create type opportunity_stage as enum (
  'new', 'estimate_sent', 'negotiating', 'scheduled', 'won', 'lost'
);

create type conversation_channel as enum ('chat', 'sms', 'email', 'phone');

create type review_status as enum (
  'not_requested', 'sent', 'opened', 'completed', 'reminder_needed'
);

create type appointment_status as enum ('requested', 'confirmed', 'completed', 'cancelled');

create type content_status as enum ('draft', 'published', 'scheduled', 'archived');

-- ---------------------------------------------------------------------------
-- Staff — who is allowed to see customer data
-- ---------------------------------------------------------------------------
-- A row here grants dashboard access to that auth user. Adding a teammate is
-- "create the auth user, insert a row here" — no code change.
create table staff (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table staff enable row level security;

-- Used by every other policy. SECURITY DEFINER so the check itself is not
-- subject to RLS (which would otherwise recurse).
create or replace function is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from staff where id = auth.uid());
$$;

create policy "staff can read the roster" on staff
  for select to authenticated using (is_staff());

-- ---------------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------------
create table leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null default '',
  phone text not null default '',
  service text not null,
  property_type property_type,
  description text not null default '',
  preferred_time text not null default '',
  source lead_source not null default 'website_form',
  status lead_status not null default 'new',
  assigned_to text,
  tags text[] not null default '{}',
  notes jsonb not null default '[]'::jsonb,
  activity jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index leads_created_at_idx on leads (created_at desc);
create index leads_status_idx on leads (status);

-- ---------------------------------------------------------------------------
-- Opportunities
-- ---------------------------------------------------------------------------
create table opportunities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads (id) on delete cascade,
  service text not null,
  stage opportunity_stage not null default 'new',
  value numeric(10, 2) not null default 0,
  probability int not null default 0 check (probability between 0 and 100),
  notes text not null default '',
  next_action text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index opportunities_lead_id_idx on opportunities (lead_id);

-- ---------------------------------------------------------------------------
-- Conversations (messages kept as jsonb — always read as a whole thread)
-- ---------------------------------------------------------------------------
create table conversations (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads (id) on delete cascade,
  channel conversation_channel not null default 'chat',
  subject text not null default '',
  messages jsonb not null default '[]'::jsonb,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);

create index conversations_lead_id_idx on conversations (lead_id);

-- ---------------------------------------------------------------------------
-- Appointments
-- ---------------------------------------------------------------------------
create table appointments (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads (id) on delete cascade,
  customer_name text not null,
  service text not null,
  requested_date date,
  requested_time text not null default '',
  status appointment_status not null default 'requested',
  created_at timestamptz not null default now()
);

create index appointments_requested_date_idx on appointments (requested_date);

-- ---------------------------------------------------------------------------
-- Review requests
-- ---------------------------------------------------------------------------
create table review_requests (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads (id) on delete cascade,
  customer_name text not null,
  platform text not null default 'google' check (platform in ('google', 'facebook')),
  status review_status not null default 'not_requested',
  sent_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Content registry + automation rules (configuration, not customer data)
-- ---------------------------------------------------------------------------
create table content_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null,
  type text not null default 'blog',
  status content_status not null default 'draft',
  seo_title text not null default '',
  meta_description text not null default '',
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table automations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  trigger text not null,
  channel conversation_channel not null default 'email',
  delay text not null default '',
  template text not null default '',
  enabled boolean not null default false,
  requires_integration boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security — staff-only on everything
-- ---------------------------------------------------------------------------
-- Note: no policy is created for the `anon` role anywhere. With RLS enabled and
-- no matching policy, anon reads and writes are denied by default.
do $$
declare t text;
begin
  foreach t in array array[
    'leads', 'opportunities', 'conversations', 'appointments',
    'review_requests', 'content_items', 'automations'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format(
      'create policy "staff read %1$s" on %1$I for select to authenticated using (is_staff())', t);
    execute format(
      'create policy "staff insert %1$s" on %1$I for insert to authenticated with check (is_staff())', t);
    execute format(
      'create policy "staff update %1$s" on %1$I for update to authenticated using (is_staff()) with check (is_staff())', t);
    execute format(
      'create policy "staff delete %1$s" on %1$I for delete to authenticated using (is_staff())', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Keep updated_at honest
-- ---------------------------------------------------------------------------
create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger leads_touch before update on leads
  for each row execute function touch_updated_at();
create trigger opportunities_touch before update on opportunities
  for each row execute function touch_updated_at();

-- ---------------------------------------------------------------------------
-- Realtime — the dashboard subscribes so staff see each other's changes live
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table leads;
alter publication supabase_realtime add table opportunities;
alter publication supabase_realtime add table conversations;
alter publication supabase_realtime add table appointments;
alter publication supabase_realtime add table review_requests;
