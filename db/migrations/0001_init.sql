-- 0001_init — estimates and their line items.
--
-- Money is stored as BIGINT in the currency's MINOR UNIT (cents for USD,
-- whole won for KRW) together with the ISO-4217 code on the estimate.
-- Rationale: integers are exact, so no JavaScript floating-point drift, and
-- the model does not assume "two decimal places" the way NUMERIC(_,2) would.
--
-- Derived values (subtotal, VAT, cost, profit, margin, total) are NOT stored:
-- they are always recomputed from quantity/unit_price/cost, so they can never
-- disagree with the rows they came from.

create table if not exists estimates (
  id          uuid primary key default gen_random_uuid(),
  title       text        not null default '',
  client_name text        not null default '',
  notes       text        not null default '',
  -- ISO 4217. Keeps the schema currency-agnostic (USD, KRW, EUR, ...).
  currency    char(3)     not null default 'USD',
  include_vat boolean     not null default true,
  -- Fraction, e.g. 0.1000 = 10%. Stored so past estimates stay reproducible
  -- when the default rate changes.
  vat_rate    numeric(6, 4) not null default 0.1000 check (vat_rate >= 0 and vat_rate <= 1),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists estimate_items (
  id               uuid primary key default gen_random_uuid(),
  estimate_id      uuid not null references estimates (id) on delete cascade,
  item_name        text not null default '',
  -- Fractional quantities are common for freelancers (1.5 hours).
  quantity         numeric(12, 3) not null default 1 check (quantity >= 0),
  -- Price charged to the client, per unit, in minor units.
  unit_price_minor bigint not null default 0 check (unit_price_minor >= 0),
  -- Internal cost to deliver one unit, in minor units.
  cost_minor       bigint not null default 0 check (cost_minor >= 0),
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists estimate_items_estimate_id_sort_order_idx
  on estimate_items (estimate_id, sort_order);

-- Keep updated_at honest without relying on every caller to remember it.
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists estimates_set_updated_at on estimates;
create trigger estimates_set_updated_at
  before update on estimates
  for each row execute function set_updated_at();

drop trigger if exists estimate_items_set_updated_at on estimate_items;
create trigger estimate_items_set_updated_at
  before update on estimate_items
  for each row execute function set_updated_at();
