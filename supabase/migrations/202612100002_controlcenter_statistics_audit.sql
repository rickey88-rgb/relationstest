begin;

set local lock_timeout = '5s';
set local statement_timeout = '25s';

alter table rv_first_party.site_day
  drop constraint site_day_channel_check,
  add constraint site_day_channel_check check (
    channel in ('paid_search','organic_search','social','email','referral','unknown',
      'google_organic','google_ads','tiktok_organic','tiktok_promote','instagram','facebook','direct')
  );

alter table rv_first_party.product_day
  drop constraint product_day_metric_check,
  add constraint product_day_metric_check check (
    metric in ('test_start','test_complete','paywall_view','test_checkout',
      'product_landing_view','test_progress_25','test_progress_50','test_progress_75')
    or (metric in ('free_result_view','premium_offer_view')
      and product in ('adhd_test','autism_test','audhd_test','audhd_test_no'))
    or (metric = 'free_result_view' and product in ('healthy_relationship_test','red_flags_quickcheck'))
    or (metric = 'book_checkout_start'
      and product in ('adhd_deluxe','audhd_bok','autism_bok','overthinking_book','lite_autism_book','steinler_book','hjernen_i_kryssild'))
  );

create table rv_first_party.site_campaign_day (
  day date not null,
  campaign text not null check (campaign ~ '^[a-z][a-z0-9_-]{1,39}$'),
  visits bigint not null check (visits > 0),
  primary key (day, campaign)
);

alter table rv_first_party.site_campaign_day enable row level security;
revoke all on rv_first_party.site_campaign_day
  from public, anon, authenticated, service_role, rv_first_party_writer, rv_controlcenter_reader;

create function rv_first_party.record_site_campaign_view(landing_group text, source_group text, campaign_key text)
returns void
language sql
security definer
set search_path = pg_catalog
as $$
  select rv_first_party.record_site_view(landing_group, source_group);
  insert into rv_first_party.site_campaign_day (day, campaign, visits)
  values ((now() at time zone 'Europe/Stockholm')::date, campaign_key, 1)
  on conflict (day, campaign) do update set visits = site_campaign_day.visits + 1;
$$;

revoke all on function rv_first_party.record_site_campaign_view(text,text,text)
  from public, anon, authenticated, service_role, rv_controlcenter_reader;
grant execute on function rv_first_party.record_site_campaign_view(text,text,text)
  to rv_first_party_writer;

create or replace view rv_first_party.site_traffic with (security_barrier = true) as
select day, 'landing'::text as dimension, landing as category, sum(visits) as visits
from rv_first_party.site_day
where day >= (now() at time zone 'Europe/Stockholm')::date - 365
group by day, landing having sum(visits) >= 5
union all
select day, 'channel'::text, channel, sum(visits)
from rv_first_party.site_day
where day >= (now() at time zone 'Europe/Stockholm')::date - 365
group by day, channel having sum(visits) >= 5
union all
select day, 'campaign'::text, campaign, visits::numeric
from rv_first_party.site_campaign_day
where day >= (now() at time zone 'Europe/Stockholm')::date - 365 and visits >= 10;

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
  delete from rv_first_party.site_campaign_day where day < (now() at time zone 'Europe/Stockholm')::date - 365;
  delete from rv_first_party.product_day where day < (now() at time zone 'Europe/Stockholm')::date - 365;
$$;

commit;
