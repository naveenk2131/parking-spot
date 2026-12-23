select count(*) as private_tables,
 count(*) filter (where not relrowsecurity) as missing_rls,
 count(*) filter (where has_table_privilege('anon',c.oid,'SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE,DELETE')) as client_access,
 exists(select from pg_constraint where conrelid='parking.reservations'::regclass and conname='one_bay' and contype='x') as overlap_guard,
 exists(select from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='parking_updates') as signals,
 exists(select from storage.buckets where id='garage-photos' and public and file_size_limit=4194304) as photos,
 exists(select from pg_trigger where tgrelid='auth.users'::regclass and tgname='parking_signup' and tgenabled='O') as signup
from pg_class c where relnamespace='parking'::regnamespace and relkind='r';
