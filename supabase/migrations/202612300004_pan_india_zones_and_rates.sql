-- ChickBazaar Pan-India Broiler Market Zones & Zone Daily Rates (Additive & Backward-Compatible)
-- Live chicken only, strictly per kg. Keeps existing daily_rates table intact.

create table if not exists public.market_zones (
  id text primary key default gen_random_uuid()::text,
  state_code text not null,
  state_name text not null,
  zone_name text not null,
  governing_body text not null default 'MANDI',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (state_code, zone_name)
);

create table if not exists public.zone_daily_rates (
  id text primary key default gen_random_uuid()::text,
  zone_id text not null references public.market_zones(id) on delete cascade,
  rate_date date not null default current_date,
  paper_rate numeric(8,2) not null check (paper_rate > 0),
  net_billing_rate numeric(8,2),
  delta_change numeric(6,2) not null default 0,
  source_type text not null default 'ADMIN_MANUAL' check (source_type in ('ADMIN_MANUAL', 'WHATSAPP_BOT', 'SCRAPER', 'REPORTER')),
  status text not null default 'verified' check (status in ('pending_review', 'verified', 'flagged')),
  flag_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (zone_id, rate_date)
);

create index if not exists idx_zone_daily_rates_date on public.zone_daily_rates (rate_date desc, status);

-- Seed India's major commercial broiler poultry belts (kg-only live chicken benchmarks)
insert into public.market_zones (state_code, state_name, zone_name, governing_body) values
  ('KA', 'Karnataka', 'Bengaluru', 'KPFBA'),
  ('KA', 'Karnataka', 'Mysuru', 'KPFBA'),
  ('KA', 'Karnataka', 'Kolar', 'KPFBA'),
  ('KA', 'Karnataka', 'Tumakuru', 'KPFBA'),
  ('KA', 'Karnataka', 'Hassan', 'KPFBA'),
  ('KA', 'Karnataka', 'Shivamogga', 'KPFBA'),
  ('KA', 'Karnataka', 'Hubballi', 'KPFBA'),
  ('KA', 'Karnataka', 'Belagavi', 'KPFBA'),
  ('TN', 'Tamil Nadu', 'Palladam', 'BCC'),
  ('TN', 'Tamil Nadu', 'Namakkal', 'BCC'),
  ('TS', 'Telangana', 'Hyderabad', 'TS_POULTRY'),
  ('TS', 'Telangana', 'Karimnagar', 'TS_POULTRY'),
  ('AP', 'Andhra Pradesh', 'Vijayawada', 'AP_POULTRY'),
  ('AP', 'Andhra Pradesh', 'West Godavari', 'AP_POULTRY'),
  ('MH', 'Maharashtra', 'Pune', 'PFBA'),
  ('MH', 'Maharashtra', 'Nashik', 'PFBA'),
  ('MH', 'Maharashtra', 'Mumbai', 'PFBA'),
  ('GJ', 'Gujarat', 'Anand', 'MANDI'),
  ('HR', 'Haryana', 'Barwala', 'MANDI'),
  ('PB', 'Punjab', 'Ludhiana', 'MANDI'),
  ('UP', 'Uttar Pradesh', 'Lucknow', 'MANDI'),
  ('WB', 'West Bengal', 'Kolkata', 'MANDI'),
  ('KL', 'Kerala', 'Thrissur', 'MANDI'),
  ('AS', 'Assam', 'Guwahati', 'MANDI')
on conflict (state_code, zone_name) do nothing;
