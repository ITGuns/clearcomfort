-- Let the website save a chat transcript alongside the lead it produced.
--
-- The bug this fixes: when a visitor completed a service request in the site's
-- comfort assistant, the LEAD saved (0002 allows that) but the transcript was
-- silently dropped — anon had no insert policy on `conversations`, so the write
-- failed and the dashboard's Conversations page stayed empty forever. Staff
-- lost the entire context of what the customer actually described.
--
-- Scoped as tightly as the lead policy, and one notch tighter: a transcript is
-- only accepted if it is attached to a lead that already exists, so this cannot
-- be used to write free-floating rows.

create policy "website can save a chat transcript" on conversations
  for insert to anon
  with check (
    -- INSERT only. anon still has no SELECT here, so nobody can read another
    -- customer's conversation back out.
    channel = 'chat'
    and status = 'open'
    -- Must belong to a real lead. Combined with the leads policy this means a
    -- transcript can only follow a genuine submission.
    and lead_id is not null
    and exists (select 1 from leads l where l.id = lead_id)
    and length(coalesce(subject, '')) <= 200
    -- Bound the payload: jsonb has no inherent size limit, and this column is
    -- writable by the public.
    and jsonb_typeof(messages) = 'array'
    and jsonb_array_length(messages) <= 200
    and length(messages::text) <= 100000
  );

-- Cap transcripts per lead. The client writes exactly one; anything beyond a
-- handful is a script, not a customer.
create or replace function conversations_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare recent int;
begin
  select count(*) into recent
  from conversations
  where lead_id = new.lead_id;

  if recent >= 5 then
    raise exception 'Too many conversations for this request.';
  end if;
  return new;
end $$;

drop trigger if exists conversations_rate_limit_trigger on conversations;
create trigger conversations_rate_limit_trigger
  before insert on conversations
  for each row execute function conversations_rate_limit();
