-- Change the sign-in email in-app, instantly, with no confirmation emails.
--
-- Why: Supabase's own email-change flow depends on outbound email (SMTP) and
-- on the project's Site URL / redirect list being right. Neither is configured
-- here, and this site is handed to a non-technical owner — so that flow dies
-- silently and the "change email" card looks broken. The password change works
-- precisely because it never leaves the app; this brings the email change to
-- the same model.
--
-- What replaces the two confirmation links' protection:
--   * proof-of-ownership of the new address  -> dropped deliberately; the UI
--     asks for the address twice to catch typos instead. An unreachable typo'd
--     address can still be fixed from the Supabase dashboard (Authentication →
--     Users), which needs no email at all.
--   * anti-takeover (the old-address link)   -> the current password, checked
--     in the database against the stored hash. A walk-up attacker at a
--     signed-in machine cannot change the email without it.

-- ---------------------------------------------------------------------------
-- Clear any half-finished email change left by the old flow, so a stale
-- pending state can't shadow the new one.
update auth.users
   set email_change = '',
       email_change_token_new = '',
       email_change_token_current = '',
       email_change_confirm_status = 0,
       email_change_sent_at = null
 where coalesce(email_change, '') <> '';

-- ---------------------------------------------------------------------------
-- Returns null on success, or a human-readable error message. SECURITY DEFINER
-- because it must write auth.users; search_path is pinned empty and every
-- reference schema-qualified, so nothing can be hijacked via a crafted path.
create or replace function public.change_sign_in_email(new_email text, current_password text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  target text := lower(trim(new_email));
  stored text;
begin
  if uid is null then
    return 'You are not signed in.';
  end if;

  -- Staff only. Not strictly required (a non-staff user could only rename
  -- their own useless account), but there is no reason to offer it.
  if not exists (select 1 from public.staff where id = uid) then
    return 'Only staff accounts can change their sign-in email.';
  end if;

  -- Null-safety matters here: in SQL, a comparison against NULL yields NULL,
  -- and `if NULL then` silently takes the false branch — so a caller passing
  -- JSON null for either argument would sail PAST these guards instead of
  -- being stopped by them. Every check below must therefore be null-proof.
  -- auth.users.email is varchar(255); without this cap a longer address passes
  -- validation and dies in the UPDATE with a raw Postgres error, breaking this
  -- function's contract of always returning friendly text.
  if target is null
     or pg_catalog.length(target) > 255
     or target !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    return 'Enter a valid email address.';
  end if;

  -- Serialize password attempts per account. Without this the delay below is
  -- per-connection, so an attacker holding a stolen staff session just issues
  -- guesses concurrently — each sleeping its own pooled connection — and gets
  -- roughly pool-size guesses per second instead of one, while also starving
  -- the dashboard of connections. The lock is transaction-scoped, so it covers
  -- the sleep and releases automatically however this function exits.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(uid::text));

  -- The takeover gate: verify the caller knows the current password by
  -- checking it against the stored bcrypt hash. A stolen session alone is not
  -- enough to redirect the account's recovery channel. `is distinct from`
  -- (never NULL) rather than `<>` for the reason above.
  select u.encrypted_password into stored from auth.users u where u.id = uid;
  if current_password is null
     or stored is null
     or stored = ''
     or extensions.crypt(current_password, stored) is distinct from stored then
    -- Reaching here needs a valid staff session, so this never touches GoTrue's
    -- own rate limiting. Log it: nothing else records these attempts.
    raise log 'change_sign_in_email: wrong password for user %', uid;
    perform pg_catalog.pg_sleep(1);
    return 'Your current password is not correct.';
  end if;

  if exists (select 1 from auth.users u where lower(u.email) = target and u.id <> uid) then
    return 'That email is already in use by another account.';
  end if;
  if (select lower(u.email) from auth.users u where u.id = uid) = target then
    return 'That is already your sign-in email.';
  end if;

  -- Both writes together: the uniqueness check above can lose a race against a
  -- concurrent change to the same address, and the raw constraint violation
  -- would otherwise escape as an unreadable error.
  begin
    -- GoTrue signs users in by auth.users.email; keeping email_confirmed_at
    -- non-null is what keeps sign-in allowed while confirmations are required.
    update auth.users
       set email = target,
           email_confirmed_at = coalesce(email_confirmed_at, now()),
           email_change = '',
           email_change_token_new = '',
           email_change_token_current = '',
           email_change_confirm_status = 0,
           email_change_sent_at = null,
           updated_at = now()
     where id = uid;

    -- auth.identities.email is generated from identity_data, so the jsonb is
    -- the thing to update. Without this the old address lingers in the identity.
    update auth.identities
       set identity_data = identity_data || jsonb_build_object('email', target),
           updated_at = now()
     where user_id = uid and provider = 'email';
  exception
    when unique_violation then
      return 'That email is already in use by another account.';
  end;

  -- public.staff.email is kept in step by sync_staff_email_trigger
  -- (0003_account_self_service.sql), which fires on the auth.users update.
  return null;
end $$;

comment on function public.change_sign_in_email(text, text) is
  'In-app sign-in email change: staff only, verified by current password, no confirmation emails. Returns null on success or an error message.';

-- Default execute is granted to PUBLIC on creation, and Supabase's default
-- privileges also grant anon/authenticated/service_role — so all three are
-- revoked explicitly and only `authenticated` is granted back. service_role
-- gains nothing from this function anyway (auth.uid() is null for it, so it
-- exits at the first guard), but the ACL should say what it means.
revoke all on function public.change_sign_in_email(text, text) from public;
revoke all on function public.change_sign_in_email(text, text) from anon;
revoke all on function public.change_sign_in_email(text, text) from service_role;
grant execute on function public.change_sign_in_email(text, text) to authenticated;
