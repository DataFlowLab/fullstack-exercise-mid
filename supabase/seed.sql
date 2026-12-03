-- Local dev users: alice@test.local / bob@test.local, password Password123!

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
values
  ('00000000-0000-0000-0000-000000000000', 'a1a1a1a1-0000-4000-8000-000000000001', 'authenticated', 'authenticated',
   'alice@test.local', extensions.crypt('Password123!', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"name":"Alice"}', now(), now(),
   '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', 'b0b0b0b0-0000-4000-8000-000000000002', 'authenticated', 'authenticated',
   'bob@test.local', extensions.crypt('Password123!', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"name":"Bob"}', now(), now(),
   '', '', '', '', '', '', '', '');

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users u
where u.email in ('alice@test.local', 'bob@test.local');

insert into public.tasks (id, user_id, title, notes, due_date, priority, status, deleted_at)
values
  ('a1a1a1a1-1000-4000-8000-000000000001', 'a1a1a1a1-0000-4000-8000-000000000001',
   'Renew passport', 'Photos are in the desk drawer', '2026-12-15', 2, 'todo', null),
  ('a1a1a1a1-1000-4000-8000-000000000002', 'a1a1a1a1-0000-4000-8000-000000000001',
   'Book dentist appointment', null, null, 3, 'in_progress', null),
  ('a1a1a1a1-1000-4000-8000-000000000003', 'a1a1a1a1-0000-4000-8000-000000000001',
   'Old grocery list', 'Milk, eggs, bread', '2026-10-01', 4, 'todo', now() - interval '3 days'),
  ('b0b0b0b0-1000-4000-8000-000000000001', 'b0b0b0b0-0000-4000-8000-000000000002',
   'Quarterly report', 'Numbers from finance first', '2026-12-31', 1, 'in_progress', null),
  ('b0b0b0b0-1000-4000-8000-000000000002', 'b0b0b0b0-0000-4000-8000-000000000002',
   'Fix bike brakes', null, '2026-11-20', 4, 'done', null);
