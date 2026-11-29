-- Independent reporting journal. Customer access and webhook delivery use their existing tables.
create table public.stripe_verified_payments (
  stripe_payment_intent_id text primary key,
  stripe_checkout_session_id text not null unique,
  stripe_charge_id text not null unique,
  stripe_price_ids text[] not null,
  product_key text not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null check (currency ~ '^[a-z]{3}$'),
  livemode boolean not null,
  checkout_created_at timestamptz not null,
  paid_at timestamptz,
  paid_time_source text check (paid_time_source in ('stripe_event', 'balance_transaction')),
  observed_at timestamptz not null,
  adjustments jsonb not null check (jsonb_typeof(adjustments) = 'array'),
  check ((paid_at is null) = (paid_time_source is null))
);

create index stripe_verified_payments_reporting_idx
  on public.stripe_verified_payments (livemode, paid_at);

alter table public.stripe_verified_payments enable row level security;
revoke all on public.stripe_verified_payments from public, anon, authenticated;

create view public.stripe_verified_payment_adjustments with (security_invoker = true) as
select p.stripe_payment_intent_id, p.livemode, p.product_key,
       a.id as stripe_adjustment_id, a.kind, a.amount_minor, a.currency, a.status,
       a.created_at as stripe_created_at
from public.stripe_verified_payments p
cross join lateral jsonb_to_recordset(p.adjustments)
  as a(id text, kind text, amount_minor bigint, currency text, status text, created_at timestamptz);

revoke all on public.stripe_verified_payment_adjustments from public, anon, authenticated;
