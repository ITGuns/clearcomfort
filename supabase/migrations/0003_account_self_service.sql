-- Let a staff member manage their own account from the dashboard.

-- ---------------------------------------------------------------------------
-- 1. A staff member may edit their OWN roster row (display name), nobody else's
-- ---------------------------------------------------------------------------
create policy "staff update own row" on staff
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- 2. Keep staff.email in step with the login email
-- ---------------------------------------------------------------------------
-- Changing a login email goes through Supabase Auth and lands in auth.users.
-- Without this the roster would keep showing the old address, so the dashboard
-- would disagree with what the person actually signs in with.
create or replace function sync_staff_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    update staff set email = new.email where id = new.id;
  end if;
  return new;
end $$;

create trigger sync_staff_email_trigger
  after update of email on auth.users
  for each row execute function sync_staff_email();
