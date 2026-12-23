-- Run only in the restricted SQL editor after confirming the person's identity.
-- Replace the placeholder with the verified user's UUID from Authentication > Users.
-- An unchanged placeholder aborts. An existing administrator blocks bootstrapping.
do $$
declare target uuid := 'REPLACE_WITH_VERIFIED_USER_UUID';
begin
 lock table parking.profiles in share row exclusive mode;
 if exists(select from parking.profiles where doc->>'role'='admin') then
   raise exception 'An administrator already exists';
 end if;
 update parking.profiles p set doc=p.doc||'{"role":"admin"}'::jsonb
 from auth.users u where u.id=target and p.id=u.id and u.email_confirmed_at is not null
 and p.doc->>'isActive'='true' and p.doc->>'role'='commuter'
 and not exists(select from parking.reservations where commuter_id=target);
 if not found then raise exception 'Use a confirmed, dedicated commuter account'; end if;
 insert into parking.audit_log(doc) values(jsonb_build_object('actor',target,'operation','sql_bootstrap_admin'));
end $$;
