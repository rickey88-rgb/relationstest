begin;

create view rv_controlcenter.price_sales_daily with (security_barrier = true) as
select (paid_at at time zone 'Europe/Stockholm')::date as day,
       product_key, currency, stripe_price_ids[1] as price_id,
       count(*) as orders, sum(amount_minor) as gross_minor
from public.stripe_verified_payments
where livemode and paid_at is not null and cardinality(stripe_price_ids) = 1
  and currency = 'sek' and product_key in ('adhd_test', 'autism_test')
group by 1, 2, 3, 4;

revoke all on rv_controlcenter.price_sales_daily from public, anon, authenticated;
grant select on rv_controlcenter.price_sales_daily to rv_controlcenter_reader;

commit;
