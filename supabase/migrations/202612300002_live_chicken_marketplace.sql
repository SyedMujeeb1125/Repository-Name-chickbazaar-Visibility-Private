-- ChickBazaar Live Chicken Marketplace (Additive & Backward-Compatible)
-- Supports 1-click daily Farm Inventory updates, 1-click daily Retailer/Wholesaler
-- Requirement updates, Distributor vehicle claims from farm locations, and delivery tracking.

create table if not exists public.marketplace_farm_inventory (
  id text primary key default gen_random_uuid()::text,
  farm_id text,
  farm_name text not null,
  location text not null,
  city text not null default 'Bengaluru',
  available_date date not null default current_date,
  total_weight_kg numeric(12,2) not null check (total_weight_kg >= 0),
  claimed_weight_kg numeric(12,2) not null default 0 check (claimed_weight_kg >= 0),
  avg_bird_weight_kg numeric(6,2),
  indicative_rate_per_kg numeric(10,2),
  notes text not null default '',
  status text not null default 'available' check (status in ('available', 'partially_claimed', 'fully_claimed', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.marketplace_requirements (
  id text primary key default gen_random_uuid()::text,
  party_type text not null check (party_type in ('retailer', 'wholesaler', 'distributor')),
  party_id text,
  business_name text not null,
  contact_mobile text not null default '',
  location text not null,
  city text not null default 'Bengaluru',
  required_date date not null default current_date,
  required_weight_kg numeric(12,2) not null check (required_weight_kg > 0),
  fulfilled_weight_kg numeric(12,2) not null default 0 check (fulfilled_weight_kg >= 0),
  claimed_by_name text,
  vehicle_number text,
  source_inventory_id text references public.marketplace_farm_inventory(id) on delete set null,
  notes text not null default '',
  status text not null default 'open' check (status in ('open', 'claimed', 'picked_up', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.marketplace_loads (
  id text primary key default gen_random_uuid()::text,
  inventory_id text not null references public.marketplace_farm_inventory(id) on delete cascade,
  distributor_name text not null,
  vehicle_number text not null,
  claimed_weight_kg numeric(12,2) not null check (claimed_weight_kg > 0),
  status text not null default 'claimed' check (status in ('claimed', 'picked_up', 'delivering', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_mkt_farm_inv_date on public.marketplace_farm_inventory (available_date desc, status);
create index if not exists idx_mkt_req_date on public.marketplace_requirements (required_date desc, party_type, status);
create index if not exists idx_mkt_loads_inv on public.marketplace_loads (inventory_id, status);
