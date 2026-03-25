create table if not exists public.client_users (
  id uuid primary key,
  full_name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz
);

alter table if exists public.client_users
  add column if not exists email_verified boolean not null default false;

create table if not exists public.client_account_tokens (
  id uuid primary key,
  user_id uuid not null references public.client_users(id) on delete cascade,
  token text not null unique,
  token_type text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  constraint client_account_tokens_type_check check (token_type in ('verify_email', 'reset_password'))
);

create index if not exists idx_client_account_tokens_user_type
  on public.client_account_tokens(user_id, token_type);

create index if not exists idx_client_account_tokens_expires_at
  on public.client_account_tokens(expires_at);
