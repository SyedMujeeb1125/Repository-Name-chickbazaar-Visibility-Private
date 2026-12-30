-- ChickBazaar Ecosystem Expansion Migration (Additive & Backward-Compatible)
-- Supports: multi-city operations, product catalogue (chicken & eggs),
-- enterprise procurement, company-owned farms, egg production, chilled processing,
-- batch traceability (Farm -> Pickup -> Processing -> QC -> Chilled Storage -> Vehicle -> Customer),
-- city-level fleet & workforce planning, RBAC audit logs, pricing history, and notifications.
-- Safe to run on existing databases; does not drop or modify existing data.

-- 1. Schema compatibility guards for existing production tables
alter table if exists public.otps
  add column if not exists failed_attempts integer not null default 0;

alter table if exists public.daily_rates
  add column if not exists effective_date date;

update public.daily_rates
  set effective_date = rate_date
  where effective_date is null and rate_date is not null;

-- 2. Multi-City Expansion
create table if not exists public.cities (
  id text primary key default gen_random_uuid()::text,
  code text not null unique,
  name text not null,
  state text not null,
  timezone text not null default 'Asia/Kolkata',
  is_active boolean not null default false,
  launch_stage text not null default 'planned' check (launch_stage in ('planned', 'pilot', 'active', 'paused')),
  order_cutoff_time time not null default '10:00:00',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.city_zones (
  id text primary key default gen_random_uuid()::text,
  city_id text not null references public.cities(id) on delete cascade,
  zone_code text not null,
  name text not null,
  is_active boolean not null default true,
  delivery_charge numeric(10,2) not null default 0 check (delivery_charge >= 0),
  created_at timestamptz not null default now(),
  unique (city_id, zone_code)
);

-- 3. Product Catalogue (Live Chicken, Chilled Poultry, Eggs)
create table if not exists public.product_categories (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  domain text not null check (domain in ('chicken_live', 'chicken_chilled', 'eggs', 'other_poultry')),
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  category_id text not null references public.product_categories(id) on delete restrict,
  sku text not null unique,
  name text not null,
  description text not null default '',
  unit text not null check (unit in ('kg', 'bird', 'tray', 'crate', 'pack', 'unit')),
  sold_by_actual_weight boolean not null default false,
  min_order_quantity numeric(10,3) not null default 1 check (min_order_quantity > 0),
  weight_tolerance_pct numeric(5,2) not null default 5 check (weight_tolerance_pct >= 0),
  is_chilled boolean not null default false,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.city_product_availability (
  id text primary key default gen_random_uuid()::text,
  city_id text not null references public.cities(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  is_available boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (city_id, product_id)
);

-- 4. Pricing Engine & Margin History
create table if not exists public.pricing_rules (
  id text primary key default gen_random_uuid()::text,
  city_id text references public.cities(id) on delete cascade,
  product_id text references public.products(id) on delete cascade,
  customer_tier text not null default 'retailer' check (customer_tier in ('retailer', 'wholesale', 'enterprise')),
  effective_date date not null,
  procurement_cost numeric(12,2) not null default 0 check (procurement_cost >= 0),
  processing_cost numeric(12,2) not null default 0 check (processing_cost >= 0),
  packaging_cost numeric(12,2) not null default 0 check (packaging_cost >= 0),
  logistics_cost numeric(12,2) not null default 0 check (logistics_cost >= 0),
  selling_price numeric(12,2) not null check (selling_price >= 0),
  tax_rate_pct numeric(5,2) not null default 0 check (tax_rate_pct >= 0),
  discount_amount numeric(12,2) not null default 0 check (discount_amount >= 0),
  created_by text,
  created_at timestamptz not null default now()
);

-- 5. Enterprise Accounts (Hotels, Restaurants, Caterers, Institutions)
create table if not exists public.enterprise_accounts (
  id text primary key default gen_random_uuid()::text,
  business_name text not null,
  segment text not null check (segment in ('hotel', 'restaurant', 'caterer', 'event_company', 'cloud_kitchen', 'hospital', 'school', 'college', 'corporate_cafeteria', 'distributor', 'supermarket', 'institution')),
  gst_number text,
  contact_name text not null,
  contact_mobile text not null,
  contact_email text not null,
  credit_limit numeric(14,2) not null default 0 check (credit_limit >= 0),
  credit_days integer not null default 0 check (credit_days >= 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'suspended', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enterprise_locations (
  id text primary key default gen_random_uuid()::text,
  enterprise_account_id text not null references public.enterprise_accounts(id) on delete cascade,
  city_id text references public.cities(id) on delete set null,
  location_name text not null,
  address text not null,
  contact_person text,
  contact_mobile text,
  latitude numeric(10,7),
  longitude numeric(10,7),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.enterprise_contracts (
  id text primary key default gen_random_uuid()::text,
  enterprise_account_id text not null references public.enterprise_accounts(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  contract_rate numeric(12,2) not null check (contract_rate >= 0),
  min_monthly_volume numeric(12,2) not null default 0 check (min_monthly_volume >= 0),
  valid_from date not null,
  valid_until date,
  status text not null default 'draft' check (status in ('draft', 'active', 'expired', 'terminated')),
  created_at timestamptz not null default now()
);

-- 6. Farm Ownership Classification & Company-Owned Farm Operations
alter table if exists public.farm_partners
  add column if not exists ownership_type text not null default 'partner' check (ownership_type in ('partner', 'company_owned'));

create table if not exists public.owned_farm_batches (
  id text primary key default gen_random_uuid()::text,
  farm_id text not null references public.farm_partners(id) on delete restrict,
  batch_code text not null unique,
  breed text not null,
  chick_count integer not null check (chick_count > 0),
  placement_date date not null,
  expected_harvest_date date,
  mortality_count integer not null default 0 check (mortality_count >= 0),
  current_avg_weight_kg numeric(6,3),
  feed_consumed_kg numeric(12,2) not null default 0 check (feed_consumed_kg >= 0),
  vaccination_notes text not null default '',
  total_cost numeric(14,2) not null default 0 check (total_cost >= 0),
  status text not null default 'active' check (status in ('planned', 'active', 'harvested', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.farm_expenses (
  id text primary key default gen_random_uuid()::text,
  farm_id text not null references public.farm_partners(id) on delete restrict,
  batch_id text references public.owned_farm_batches(id) on delete set null,
  category text not null check (category in ('chicks', 'feed', 'medicine', 'vaccination', 'labour', 'utilities', 'maintenance', 'other')),
  amount numeric(14,2) not null check (amount >= 0),
  expense_date date not null,
  remarks text not null default '',
  created_at timestamptz not null default now()
);

-- 7. Egg Production & Inventory (Separate Domain Category)
create table if not exists public.egg_production_logs (
  id text primary key default gen_random_uuid()::text,
  farm_id text not null references public.farm_partners(id) on delete restrict,
  production_date date not null,
  grade text not null check (grade in ('A', 'B', 'commercial', 'broken')),
  size_class text not null check (size_class in ('small', 'medium', 'large', 'jumbo')),
  quantity_eggs integer not null check (quantity_eggs >= 0),
  packaging_type text not null default 'tray_30',
  quality_notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.egg_inventory (
  id text primary key default gen_random_uuid()::text,
  city_id text references public.cities(id) on delete set null,
  grade text not null,
  size_class text not null,
  available_trays integer not null default 0 check (available_trays >= 0),
  reserved_trays integer not null default 0 check (reserved_trays >= 0),
  wholesale_price_per_tray numeric(10,2) not null default 0 check (wholesale_price_per_tray >= 0),
  retail_price_per_tray numeric(10,2) not null default 0 check (retail_price_per_tray >= 0),
  updated_at timestamptz not null default now()
);

-- 8. Processing, Chilled Storage (Non-Frozen, FEFO) & End-to-End Traceability
create table if not exists public.processing_batches (
  id text primary key default gen_random_uuid()::text,
  batch_code text not null unique,
  source_farm_id text references public.farm_partners(id) on delete set null,
  intake_weight_kg numeric(12,3) not null check (intake_weight_kg >= 0),
  output_weight_kg numeric(12,3) not null default 0 check (output_weight_kg >= 0),
  waste_weight_kg numeric(12,3) not null default 0 check (waste_weight_kg >= 0),
  qc_status text not null default 'pending' check (qc_status in ('pending', 'passed', 'hold', 'rejected')),
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.chilled_storage_inventory (
  id text primary key default gen_random_uuid()::text,
  city_id text references public.cities(id) on delete set null,
  processing_batch_id text not null references public.processing_batches(id) on delete restrict,
  product_id text references public.products(id) on delete set null,
  storage_location text not null,
  quantity_kg numeric(12,3) not null check (quantity_kg >= 0),
  current_temp_celsius numeric(5,2),
  target_min_temp_celsius numeric(5,2) not null default 0,
  target_max_temp_celsius numeric(5,2) not null default 4,
  use_by_date date not null,
  status text not null default 'available' check (status in ('available', 'reserved', 'dispatched', 'quarantined', 'expired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.temperature_logs (
  id bigint generated always as identity primary key,
  chilled_inventory_id text references public.chilled_storage_inventory(id) on delete cascade,
  vehicle_id text references public.vehicles(id) on delete set null,
  recorded_temp_celsius numeric(5,2) not null,
  excursion_alert boolean not null default false,
  recorded_at timestamptz not null default now()
);

create table if not exists public.batch_traceability_events (
  id bigint generated always as identity primary key,
  batch_code text not null,
  stage text not null check (stage in ('farm', 'pickup', 'processing', 'quality_check', 'chilled_storage', 'vehicle', 'customer')),
  reference_id text,
  order_id text references public.orders(id) on delete set null,
  actor_id text,
  notes text not null default '',
  occurred_at timestamptz not null default now()
);

-- 9. City-Level Fleet & Workforce Planning
create table if not exists public.city_fleet_plans (
  id text primary key default gen_random_uuid()::text,
  city_id text not null references public.cities(id) on delete cascade,
  plan_date date not null,
  projected_order_volume_kg numeric(12,2) not null default 0 check (projected_order_volume_kg >= 0),
  avg_vehicle_capacity_kg numeric(10,2) not null check (avg_vehicle_capacity_kg > 0),
  trips_per_vehicle_per_day numeric(5,2) not null default 1 check (trips_per_vehicle_per_day > 0),
  calculated_vehicles_required integer not null default 0 check (calculated_vehicles_required >= 0),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.workforce_members (
  id text primary key default gen_random_uuid()::text,
  city_id text references public.cities(id) on delete set null,
  full_name text not null,
  mobile text not null,
  role text not null check (role in ('driver', 'loader', 'unloader', 'warehouse_staff', 'farm_pickup', 'processing_staff', 'city_manager', 'supervisor')),
  shift text not null default 'morning',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. RBAC Audit & Notification Logs
create table if not exists public.admin_audit_logs (
  id bigint generated always as identity primary key,
  actor_id text not null,
  actor_role text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  previous_state jsonb,
  new_state jsonb,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.notification_logs (
  id bigint generated always as identity primary key,
  recipient text not null,
  channel text not null check (channel in ('push', 'email', 'sms', 'whatsapp')),
  event_type text not null,
  provider text,
  status text not null check (status in ('queued', 'sent', 'delivered', 'failed', 'unconfigured')),
  error_message text,
  created_at timestamptz not null default now()
);

-- Seed base product categories (inactive except live broiler until operationally activated)
insert into public.product_categories (slug, name, domain, is_active, sort_order)
values
  ('live-broiler', 'Live Broiler Chicken', 'chicken_live', true, 1),
  ('chilled-dressed', 'Whole Dressed Chicken (Chilled)', 'chicken_chilled', false, 2),
  ('chilled-cuts', 'Skinless, Curry-Cut & Boneless (Chilled)', 'chicken_chilled', false, 3),
  ('eggs', 'Table Eggs', 'eggs', false, 4)
on conflict (slug) do nothing;

-- Indexes for performance
create index if not exists idx_batch_traceability_batch on public.batch_traceability_events (batch_code, occurred_at desc);
create index if not exists idx_chilled_fefo on public.chilled_storage_inventory (status, use_by_date asc);
create index if not exists idx_pricing_lookup on public.pricing_rules (city_id, product_id, customer_tier, effective_date desc);
create index if not exists idx_admin_audit_created on public.admin_audit_logs (created_at desc);
create index if not exists idx_notification_logs_created on public.notification_logs (created_at desc);
