-- Additive, no alteration of customer reports or historical payments.
create table if not exists public.iq2_verified_sales (
  payment_intent_id text primary key,
  order_version text not null,
  presentation_version text not null,
  report_version text not null,
  paid_at timestamptz not null,
  amount_minor bigint not null check (amount_minor = 7900)
);
alter table public.iq2_verified_sales enable row level security;
revoke all on public.iq2_verified_sales from public, anon, authenticated;
create index if not exists iq2_verified_sales_paid_at_idx on public.iq2_verified_sales(paid_at);

create or replace view rv_controlcenter.iq2_version_sales_daily with (security_barrier=true) as
  select (paid_at at time zone 'Europe/Stockholm')::date as day, presentation_version,
    count(*)::bigint as orders, sum(amount_minor)::bigint as gross_minor
  from public.iq2_verified_sales group by 1,2;
revoke all on rv_controlcenter.iq2_version_sales_daily from public, anon, authenticated;
grant select on rv_controlcenter.iq2_version_sales_daily to rv_controlcenter_reader;

-- Preserve the existing allowlist exactly and widen it by one IQ2-only metric.
do $$
declare definition text;
begin
  select pg_get_constraintdef(oid) into definition from pg_constraint
  where conrelid='rv_first_party.product_day'::regclass and conname='product_day_metric_check';
  if definition is null then raise exception 'Missing product metric constraint'; end if;
  if position('iq2_qualified' in definition)=0 then
    execute 'alter table rv_first_party.product_day drop constraint product_day_metric_check';
    execute 'alter table rv_first_party.product_day add constraint product_day_metric_check check ((' || substring(definition from 8 for length(definition)-8) || ') or (product = ''iq2_test'' and metric = ''iq2_qualified''))';
  end if;
end $$;
