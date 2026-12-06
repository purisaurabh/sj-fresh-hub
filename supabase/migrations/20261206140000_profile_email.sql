-- Real inbox used for password reset. Login stays on the mobile number.
alter table public.profiles
  add column if not exists email text;

create unique index if not exists profiles_email_unique
  on public.profiles (lower(email))
  where email is not null;
