create table if not exists public.client_users (
  id uuid primary key,
  full_name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz
);

create index if not exists idx_client_users_email on public.client_users (email);
create index if not exists idx_client_users_created_at on public.client_users (created_at desc);
