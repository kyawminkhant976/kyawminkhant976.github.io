-- Run in Supabase SQL Editor after creating the jade-product-photos private bucket.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null default '',
  origin text not null default '',
  material text not null default '',
  quality text not null default '',
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_photos (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null unique,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  id text primary key check (id = 'main'),
  about_heading text not null default 'Discover the character of Burmese jade.',
  about_text text not null default '',
  contact_intro text not null default '',
  consultation_heading text not null default 'Private Consultation',
  consultation_text text not null default '',
  phone text not null default '',
  phone_uri text not null default '',
  wechat text not null default '',
  email text not null default '',
  address text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.site_content (id) values ('main') on conflict (id) do nothing;

create index if not exists product_photos_product_order_idx
  on public.product_photos(product_id, sort_order);
create index if not exists products_published_order_idx
  on public.products(is_published, sort_order);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.product_photos enable row level security;
alter table public.site_content enable row level security;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users au where au.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

grant select on public.products, public.product_photos, public.site_content to anon, authenticated;
grant insert, update, delete on public.products, public.product_photos, public.site_content to authenticated;
grant select on public.admin_users to authenticated;

create policy "Admins may verify their own allowlist membership"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Anyone may read published products; admins may read all"
  on public.products for select to anon, authenticated
  using (is_published or (select public.is_site_admin()));
create policy "Admins insert products"
  on public.products for insert to authenticated
  with check ((select public.is_site_admin()));
create policy "Admins update products"
  on public.products for update to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));
create policy "Admins delete products"
  on public.products for delete to authenticated
  using ((select public.is_site_admin()));

create policy "Read photos for published products or as admin"
  on public.product_photos for select to anon, authenticated
  using (
    (select public.is_site_admin()) or exists (
      select 1 from public.products p
      where p.id = product_id and p.is_published
    )
  );
create policy "Admins insert product photos"
  on public.product_photos for insert to authenticated
  with check ((select public.is_site_admin()));
create policy "Admins update product photos"
  on public.product_photos for update to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));
create policy "Admins delete product photos"
  on public.product_photos for delete to authenticated
  using ((select public.is_site_admin()));

create policy "Anyone may read main site content"
  on public.site_content for select to anon, authenticated using (id = 'main');
create policy "Admins update main site content"
  on public.site_content for update to authenticated
  using (id = 'main' and (select public.is_site_admin()))
  with check (id = 'main' and (select public.is_site_admin()));

-- Product assets remain private; public visitors can download images only
-- when their product is published. Every write is administrator-only.
create policy "Read published product images or images as admin"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'jade-product-photos' and (
      (select public.is_site_admin()) or exists (
        select 1 from public.product_photos ph
        join public.products p on p.id = ph.product_id
        where ph.storage_path = name and p.is_published
      )
    )
  );
create policy "Admins upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'jade-product-photos' and (select public.is_site_admin()));
create policy "Admins update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'jade-product-photos' and (select public.is_site_admin()))
  with check (bucket_id = 'jade-product-photos' and (select public.is_site_admin()));
create policy "Admins delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'jade-product-photos' and (select public.is_site_admin()));

-- First admin bootstrap (replace with the Auth user UUID after creating it):
-- insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');
