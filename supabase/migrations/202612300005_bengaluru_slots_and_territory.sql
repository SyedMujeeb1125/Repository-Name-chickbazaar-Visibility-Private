-- ChickBazaar Bengaluru Launch: Territories, Delivery Slots & 5 AM Cutoff (Additive)
alter table if exists public.marketplace_requirements
  add column if not exists delivery_slot text,
  add column if not exists service_territory text;

alter table if exists public.marketplace_farm_inventory
  add column if not exists service_territory text;

-- Focus active launch exclusively on Bengaluru while keeping other cities staged
update public.market_zones
  set is_active = (zone_name = 'Bengaluru');
