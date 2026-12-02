begin;

create table rv_first_party.site_day (
  day date not null,
  landing text not null check (landing in ('home_sv','home_no','book_index','book_pages','tools','other_public','unknown')),
  channel text not null check (channel in ('paid_search','organic_search','social','email','referral','unknown')),
  views bigint not null check (views >= 1),
  visits bigint not null check (visits between 0 and views),
  primary key (day, landing, channel),
  check (landing <> 'unknown' or channel = 'unknown')
);

create table rv_first_party.site_minute (
  bucket timestamptz primary key,
  views bigint not null check (views >= 1),
  visits bigint not null check (visits between 0 and views)
);

create table rv_first_party.product_day (
  day date not null,
  product text not null check (product ~ '^[a-z][a-z0-9_]{2,45}$'),
  metric text not null check (metric in ('test_start','test_complete','paywall_view','test_checkout')),
  total bigint not null check (total >= 1),
  primary key (day, product, metric)
);

alter table rv_first_party.site_day enable row level security;
alter table rv_first_party.site_minute enable row level security;
alter table rv_first_party.product_day enable row level security;
revoke all on rv_first_party.site_day, rv_first_party.site_minute, rv_first_party.product_day
  from public, anon, authenticated, service_role, rv_first_party_writer, rv_controlcenter_reader;

create function rv_first_party.record_site_view(landing_group text, source_group text)
returns void
language sql
security definer
set search_path = pg_catalog
as $$
  insert into rv_first_party.site_day (day, landing, channel, views, visits)
  values ((now() at time zone 'Europe/Stockholm')::date, coalesce(landing_group, 'unknown'), coalesce(source_group, 'unknown'), 1, (landing_group is not null)::int)
  on conflict (day, landing, channel) do update set views = site_day.views + 1, visits = site_day.visits + excluded.visits;

  insert into rv_first_party.site_minute (bucket, views, visits)
  values (date_trunc('minute', now()), 1, (landing_group is not null)::int)
  on conflict (bucket) do update set views = site_minute.views + 1, visits = site_minute.visits + excluded.visits;
$$;

create function rv_first_party.record_product_metric(product_key text, metric_name text)
returns void
language sql
security definer
set search_path = pg_catalog
as $$
  insert into rv_first_party.product_day (day, product, metric, total)
  values ((now() at time zone 'Europe/Stockholm')::date, product_key, metric_name, 1)
  on conflict (day, product, metric) do update set total = product_day.total + 1;
$$;

revoke all on function rv_first_party.record_site_view(text,text), rv_first_party.record_product_metric(text,text)
  from public, anon, authenticated, service_role, rv_controlcenter_reader;
grant execute on function rv_first_party.record_site_view(text,text), rv_first_party.record_product_metric(text,text)
  to rv_first_party_writer;
revoke execute on function rv_first_party.record_visit(text,text), rv_first_party.record_test_step(text,integer,text)
  from rv_first_party_writer;

create or replace function rv_first_party.purge_expired()
returns void
language sql
set search_path = pg_catalog
as $$
  delete from rv_first_party.test_flow_receipts where expires_at <= now();
  delete from rv_first_party.traffic_daily where day < (now() at time zone 'Europe/Stockholm')::date - 365;
  delete from rv_first_party.test_funnel_daily where day < (now() at time zone 'Europe/Stockholm')::date - 365;
  delete from rv_first_party.daily_counts where day < (now() at time zone 'Europe/Stockholm')::date - 365;
  delete from rv_first_party.site_minute where bucket < now() - interval '2 days';
  delete from rv_first_party.site_day where day < (now() at time zone 'Europe/Stockholm')::date - 365;
  delete from rv_first_party.product_day where day < (now() at time zone 'Europe/Stockholm')::date - 365;
$$;

create view rv_first_party.site_days with (security_barrier = true) as
select day, sum(views) as views, sum(visits) as visits
from rv_first_party.site_day
where day >= (now() at time zone 'Europe/Stockholm')::date - 365
group by day;

create view rv_first_party.site_traffic with (security_barrier = true) as
select day, 'landing'::text as dimension, landing as category, sum(visits) as visits
from rv_first_party.site_day
where day >= (now() at time zone 'Europe/Stockholm')::date - 365
group by day, landing having sum(visits) >= 5
union all
select day, 'channel'::text, channel, sum(visits)
from rv_first_party.site_day
where day >= (now() at time zone 'Europe/Stockholm')::date - 365
group by day, channel having sum(visits) >= 5;

create view rv_first_party.site_live with (security_barrier = true) as
select window_minutes,
  (floor(coalesce(sum(views), 0) / 5) * 5)::bigint as minimum_views,
  (floor(coalesce(sum(visits), 0) / 5) * 5)::bigint as minimum_visits
from (values (5), (15), (30), (60)) as windows(window_minutes)
left join rv_first_party.site_minute
  on bucket > date_trunc('minute', now()) - make_interval(mins => window_minutes)
  and bucket <= date_trunc('minute', now())
group by window_minutes;

create view rv_first_party.product_weeks with (security_barrier = true) as
select date_trunc('week', day::timestamp)::date as week_start, product, metric, sum(total) as total
from rv_first_party.product_day
where day < date_trunc('week', now() at time zone 'Europe/Stockholm')::date
  and day >= date_trunc('week', (now() at time zone 'Europe/Stockholm') - interval '365 days')::date + 7
group by 1, 2, 3 having sum(total) >= 10;

revoke all on rv_first_party.site_days, rv_first_party.site_traffic, rv_first_party.site_live, rv_first_party.product_weeks
  from public, anon, authenticated, service_role, rv_first_party_writer;
grant select on rv_first_party.site_days, rv_first_party.site_traffic, rv_first_party.site_live, rv_first_party.product_weeks
  to rv_controlcenter_reader;

commit;
