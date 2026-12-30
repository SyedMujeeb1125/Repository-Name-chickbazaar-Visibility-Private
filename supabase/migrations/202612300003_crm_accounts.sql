-- ChickBazaar Unified CRM Accounts & Role-Based Sessions (Additive & Backward-Compatible)
-- Supports separate logins for: retailer, wholesaler, distributor, farm_owner, admin.

create table if not exists public.crm_accounts (
  id text primary key default gen_random_uuid()::text,
  role text not null check (role in ('retailer', 'wholesaler', 'distributor', 'farm_owner', 'admin')),
  business_name text not null,
  owner_name text not null,
  email text not null,
  mobile text not null,
  password_hash text not null,
  city text not null default 'Bengaluru',
  location text not null default '',
  vehicle_number text,
  vehicle_capacity_kg numeric(10,2),
  gst_number text,
  status text not null default 'active' check (status in ('active', 'pending', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (role, email),
  unique (role, mobile)
);

create index if not exists idx_crm_accounts_role on public.crm_accounts (role, status);
create index if not exists idx_crm_accounts_email on public.crm_accounts (lower(email));
