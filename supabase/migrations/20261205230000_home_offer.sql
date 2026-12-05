-- Home-page offer popup. Public can read it with the rest of settings. Admins edit it.

alter table public.settings
  add column if not exists offer_enabled boolean not null default false,
  add column if not exists offer_eyebrow text not null default 'Today''s offer',
  add column if not exists offer_title text not null default 'Free delivery',
  add column if not exists offer_highlight text not null default 'On orders of ₹200 or more',
  add column if not exists offer_message text not null default 'Add a few more fresh items and we will deliver them with no delivery charge.',
  add column if not exists offer_button_label text not null default 'Shop now',
  add column if not exists offer_button_href text not null default '/';
