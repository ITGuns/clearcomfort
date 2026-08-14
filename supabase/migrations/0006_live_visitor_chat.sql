-- Two-way live chat between a website visitor and staff.
--
-- A thread is created as soon as a visitor sends their first message, so staff
-- see questions as they are asked and can join in before the visitor leaves —
-- rather than only after a service request is submitted.
--
-- The access model: a visitor is anonymous and has no login, so each thread
-- carries an unguessable `visitor_token`. The browser holds that token and it
-- is the sole capability to read or write that one thread. Everything goes
-- through the SECURITY DEFINER functions below, which take the token and touch
-- exactly one row — so `anon` needs no SELECT, INSERT or UPDATE on the table
-- itself, and one visitor can never read another's conversation.

alter table conversations
  add column if not exists visitor_token uuid unique default gen_random_uuid();

-- Lets staff sort by genuine activity, and makes abandoned threads easy to find.
alter table conversations
  add column if not exists last_message_at timestamptz not null default now();

-- Anon writes now go exclusively through the functions below, so the direct
-- insert route added in 0005 is no longer needed. Dropping it takes the
-- public's write surface on this table back to nothing.
drop policy if exists "website can save a chat transcript" on conversations;
drop trigger if exists conversations_rate_limit_trigger on conversations;
drop function if exists conversations_rate_limit();

-- ---------------------------------------------------------------------------
-- Start a thread. Returns {id, token}; the browser stores the token.
create or replace function public.start_visitor_chat(first_message text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  fresh public.conversations%rowtype;
  recent int;
begin
  if first_message is null or pg_catalog.length(pg_catalog.btrim(first_message)) = 0 then
    return null;
  end if;

  -- Bound abandoned-thread spam. A real site sees a handful an hour; this only
  -- trips on scripted abuse, and counts unclaimed threads so a busy day of
  -- genuine enquiries (which become leads) is never blocked.
  select pg_catalog.count(*) into recent
    from public.conversations
   where created_at > pg_catalog.now() - interval '1 hour'
     and lead_id is null;
  if recent >= 100 then
    raise exception 'Chat is temporarily unavailable. Please call us instead.';
  end if;

  insert into public.conversations (channel, subject, status, messages, last_message_at)
  values (
    'chat',
    'Website chat',
    'open',
    jsonb_build_array(jsonb_build_object(
      'at', to_char(pg_catalog.now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
      'from', 'customer',
      'text', pg_catalog.left(first_message, 2000)
    )),
    pg_catalog.now()
  )
  returning * into fresh;

  return jsonb_build_object('id', fresh.id, 'token', fresh.visitor_token);
end $$;

-- ---------------------------------------------------------------------------
-- Append a message to the visitor's own thread.
-- `sender` is restricted so a visitor cannot forge a message from the business.
create or replace function public.append_visitor_message(token uuid, body text, sender text default 'customer')
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.conversations%rowtype;
begin
  if token is null then return 'Missing token.'; end if;
  if sender is null or sender not in ('customer', 'assistant') then
    return 'Invalid sender.';
  end if;
  if body is null or pg_catalog.length(pg_catalog.btrim(body)) = 0 then
    return 'Empty message.';
  end if;

  select * into target from public.conversations where visitor_token = token;
  if target.id is null then return 'Conversation not found.'; end if;
  if target.status <> 'open' then return 'This conversation is closed.'; end if;
  if jsonb_array_length(target.messages) >= 300 then
    return 'This conversation has too many messages.';
  end if;

  update public.conversations
     set messages = messages || jsonb_build_array(jsonb_build_object(
           'at', to_char(pg_catalog.now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
           'from', sender,
           'text', pg_catalog.left(body, 2000)
         )),
         last_message_at = pg_catalog.now()
   where visitor_token = token;

  return null;
end $$;

-- ---------------------------------------------------------------------------
-- Read the visitor's own thread, so staff replies appear in their widget.
create or replace function public.fetch_visitor_messages(token uuid)
returns jsonb
language sql
security definer
set search_path = ''
stable
as $$
  select messages from public.conversations where visitor_token = token;
$$;

-- ---------------------------------------------------------------------------
-- Attach the thread to the lead it produced, once the visitor submits one.
create or replace function public.link_visitor_chat_to_lead(token uuid, lead uuid, new_subject text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if token is null or lead is null then return 'Missing token or lead.'; end if;
  if not exists (select 1 from public.leads where id = lead) then
    return 'Lead not found.';
  end if;

  update public.conversations
     set lead_id = lead,
         subject = coalesce(pg_catalog.left(new_subject, 200), subject)
   where visitor_token = token
     and lead_id is null;   -- a thread can only ever be claimed once

  return null;
end $$;

-- ---------------------------------------------------------------------------
-- The token IS the authorisation, so these are callable without a login. They
-- each touch exactly one row, selected by that token.
revoke all on function public.start_visitor_chat(text) from public;
revoke all on function public.append_visitor_message(uuid, text, text) from public;
revoke all on function public.fetch_visitor_messages(uuid) from public;
revoke all on function public.link_visitor_chat_to_lead(uuid, uuid, text) from public;

grant execute on function public.start_visitor_chat(text) to anon, authenticated;
grant execute on function public.append_visitor_message(uuid, text, text) to anon, authenticated;
grant execute on function public.fetch_visitor_messages(uuid) to anon, authenticated;
grant execute on function public.link_visitor_chat_to_lead(uuid, uuid, text) to anon, authenticated;

-- Housekeeping worth doing occasionally: threads nobody claimed and nobody
-- replied to are just noise in the inbox.
--   delete from conversations
--    where lead_id is null and last_message_at < now() - interval '30 days';
