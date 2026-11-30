-- Aggregate-only reporting surface. Provision a password for this role separately.
begin;

create role rv_controlcenter_reader nologin noinherit;
create schema rv_controlcenter;
revoke all on schema rv_controlcenter from public, anon, authenticated;

create view rv_controlcenter.sales_daily with (security_barrier = true) as
select (paid_at at time zone 'Europe/Stockholm')::date as day,
       product_key, currency, count(*) as orders, sum(amount_minor) as gross_minor,
       max(observed_at) as observed_at
from public.stripe_verified_payments
where livemode and paid_at is not null
group by 1, 2, 3;

create view rv_controlcenter.adjustments_daily with (security_barrier = true) as
select (a.created_at at time zone 'Europe/Stockholm')::date as day,
       p.product_key, a.currency, a.kind, a.status, count(*) as quantity, sum(a.amount_minor) as amount_minor
from public.stripe_verified_payments p
cross join lateral jsonb_to_recordset(p.adjustments)
  as a(kind text, amount_minor bigint, currency text, status text, created_at timestamptz)
where p.livemode
group by 1, 2, 3, 4, 5;

create view rv_controlcenter.price_evidence with (security_barrier = true) as
select product_key, currency, stripe_price_ids[1] as price_id,
       min((paid_at at time zone 'Europe/Stockholm')::date) as first_day, count(*) as orders
from public.stripe_verified_payments
where livemode and paid_at is not null and cardinality(stripe_price_ids) = 1
group by 1, 2, 3;

revoke all on all tables in schema rv_controlcenter from public, anon, authenticated;
grant usage on schema rv_controlcenter to rv_controlcenter_reader;
grant select on all tables in schema rv_controlcenter to rv_controlcenter_reader;

commit;
