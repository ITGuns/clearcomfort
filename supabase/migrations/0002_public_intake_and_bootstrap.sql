-- Public lead intake + first-staff bootstrap.

-- ---------------------------------------------------------------------------
-- 1. Let the website submit a lead — and nothing else.
-- ---------------------------------------------------------------------------
-- The ideal path is the `submit-lead` Edge Function (service-role, validated
-- server-side). Until that is deployed, this policy lets the public form work
-- directly, tightly scoped:
--   * INSERT only — anon still has no SELECT/UPDATE/DELETE, so nobody can read
--     a single customer record back out.
--   * Only the two sources the website can legitimately produce.
--   * Status is forced to 'new'; a submitter cannot inject a won deal.
--   * Assignment, notes and tags must be empty on the way in.
create policy "website can submit a lead" on leads
  for insert to anon
  with check (
    status = 'new'
    and source in ('website_form', 'chat_assistant')
    and assigned_to is null
    and tags = '{}'
    and notes = '[]'::jsonb
    and length(name) between 2 and 120
    and length(phone) between 7 and 40
    and length(coalesce(email, '')) <= 200
    and length(coalesce(description, '')) <= 2000
    and length(service) <= 80
  );

-- Cheap flood protection: cap how many leads one phone number can create per
-- hour. Legitimate customers submit once; a script gets stopped early.
create or replace function leads_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare recent int;
begin
  select count(*) into recent
  from leads
  where phone = new.phone
    and created_at > now() - interval '1 hour';

  if recent >= 5 then
    raise exception 'Too many requests from this number — please call us instead.'
      using errcode = 'check_violation';
  end if;
  return new;
end $$;

create trigger leads_rate_limit_trigger
  before insert on leads
  for each row execute function leads_rate_limit();

-- ---------------------------------------------------------------------------
-- 2. Bootstrap the first staff account
-- ---------------------------------------------------------------------------
-- The very first person to sign up becomes staff, so the dashboard is reachable
-- without hand-editing the database. Every later signup lands with no access
-- until an existing admin adds them.
--
-- AFTER YOU SIGN UP: turn off public signups in
-- Supabase → Authentication → Providers → Email → "Allow new users to sign up".
create or replace function promote_first_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from staff) then
    insert into staff (id, email, full_name, is_admin)
    values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', new.email), true);
  end if;
  return new;
end $$;

create trigger promote_first_user_trigger
  after insert on auth.users
  for each row execute function promote_first_user();

-- Add a teammate later with:
--   insert into staff (id, email, full_name)
--   select id, email, email from auth.users where email = 'tech@example.com';
