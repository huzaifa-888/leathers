-- The Eagle Leather: Supabase schema.
-- Run this once in: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to run again: everything uses IF NOT EXISTS / OR REPLACE.

-- ---------- tables ----------
create table if not exists categories (
  name       text primary key,
  image      text,
  sort       bigint generated always as identity,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id             text primary key,
  name           text not null,
  category       text not null references categories(name) on update cascade on delete restrict,
  price          integer not null check (price > 0),
  sale           integer check (sale is null or (sale > 0 and sale < price)),
  sizes          text[],
  colors         text[] not null default '{}',
  is_new         boolean not null default false,
  best           boolean not null default false,
  sold_out       boolean not null default false,
  sold_out_sizes text[] not null default '{}',
  images         text[] not null default '{}',
  description    text not null default '',
  details        text[] not null default '{}',
  sort           bigint generated always as identity,
  created_at     timestamptz not null default now()
);
create index if not exists products_category_idx on products(category);

create table if not exists orders (
  id         text primary key,
  created_at timestamptz not null default now(),
  status     text not null default 'new' check (status in ('new','confirmed','shipped','delivered','cancelled')),
  payment    text not null default 'COD',
  customer   jsonb not null,
  items      jsonb not null,
  subtotal   integer not null,
  shipping   integer not null,
  total      integer not null
);
create index if not exists orders_created_idx on orders(created_at);

create table if not exists subscribers (
  email      text primary key,
  created_at timestamptz not null default now()
);

create table if not exists rate_limits (
  key          text primary key,
  count        integer not null,
  window_start timestamptz not null
);

-- ---------- security ----------
-- The website talks to Supabase only from the server using the service_role key.
-- Row Level Security is ON with NO policies, so the public anon key can read/write nothing.
alter table categories  enable row level security;
alter table products    enable row level security;
alter table orders      enable row level security;
alter table subscribers enable row level security;
alter table rate_limits enable row level security;

-- ---------- rate limiting (shared across all server instances) ----------
create or replace function rate_limit_hit(p_key text, p_limit int, p_window int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare r rate_limits;
begin
  if random() < 0.01 then
    delete from rate_limits where window_start < now() - interval '1 day';
  end if;

  insert into rate_limits as t (key, count, window_start)
  values (p_key, 1, now())
  on conflict (key) do update set
    count        = case when t.window_start < now() - make_interval(secs => p_window) then 1 else t.count + 1 end,
    window_start = case when t.window_start < now() - make_interval(secs => p_window) then now() else t.window_start end
  returning * into r;

  return r.count <= p_limit;
end;
$$;
revoke all on function rate_limit_hit(text, int, int) from public, anon, authenticated;
grant execute on function rate_limit_hit(text, int, int) to service_role;

-- ---------- photo storage ----------
-- Public bucket: product photos are meant to be seen by everyone. Uploads/deletes happen only via the service_role key.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- The server (service_role) needs table access. The public "anon" role gets none.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  public.categories, public.products, public.orders, public.subscribers, public.rate_limits
to service_role;
