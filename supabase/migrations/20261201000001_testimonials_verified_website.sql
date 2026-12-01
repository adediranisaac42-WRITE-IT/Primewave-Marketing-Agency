-- Trust signals for client reviews: an admin-set "Verified client" badge and an optional link to the client's website/store.
alter table public.testimonials add column if not exists is_verified boolean not null default false;
alter table public.testimonials add column if not exists website text check (website is null or char_length(website) <= 300);
