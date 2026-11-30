begin;

create table rv_first_party.traffic_daily (
  day date not null,
  landing text not null check (landing in ('home_sv','home_no','book_index','unknown')),
  channel text not null check (channel in ('paid_search','organic_search','social','email','referral','unknown')),
  visits bigint not null check (visits > 0),
  primary key (day, landing, channel),
  check (landing <> 'unknown' or channel = 'unknown')
);

create table rv_first_party.test_funnel_daily (
  day date not null,
  market text not null check (market in ('sv','no')),
  started bigint not null check (started > 0),
  completed bigint not null default 0,
  checkout bigint not null default 0,
  primary key (day, market),
  check (started >= completed and completed >= checkout and checkout >= 0)
);

create table rv_first_party.test_flow_receipts (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  start_day date not null,
  market text not null check (market in ('sv','no')),
  expires_at timestamptz not null,
  stage smallint not null check (stage between 1 and 3)
);
create index on rv_first_party.test_flow_receipts (expires_at);

alter table rv_first_party.traffic_daily enable row level security;
alter table rv_first_party.test_funnel_daily enable row level security;
alter table rv_first_party.test_flow_receipts enable row level security;
revoke all on rv_first_party.traffic_daily, rv_first_party.test_funnel_daily, rv_first_party.test_flow_receipts
  from public, anon, authenticated;

create function rv_first_party.record_visit(landing_group text, source_group text)
returns void
language sql
security definer
set search_path = pg_catalog
as $$
  insert into rv_first_party.traffic_daily (day, landing, channel, visits)
  values ((now() at time zone 'Europe/Stockholm')::date, landing_group, source_group, 1)
  on conflict (day, landing, channel) do update set visits = traffic_daily.visits + 1;
$$;

create function rv_first_party.record_test_step(receipt_hash text, next_stage integer, market_code text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  receipt rv_first_party.test_flow_receipts%rowtype;
  start_date date := (now() at time zone 'Europe/Stockholm')::date;
begin
  if next_stage = 1 then
    insert into rv_first_party.test_flow_receipts (token_hash, start_day, market, expires_at, stage)
    values (receipt_hash, start_date, market_code, now() + interval '2 hours', 1)
    on conflict (token_hash) do nothing returning * into receipt;
    if found then
      insert into rv_first_party.test_funnel_daily (day, market, started) values (receipt.start_day, receipt.market, 1)
      on conflict (day, market) do update set started = test_funnel_daily.started + 1;
      perform rv_first_party.record_count('test_start', receipt.market);
      return true;
    end if;
  elsif next_stage in (2, 3) then
    update rv_first_party.test_flow_receipts set stage = next_stage
    where token_hash = receipt_hash and stage = next_stage - 1 and market = market_code and expires_at > now()
    returning * into receipt;
    if found then
      update rv_first_party.test_funnel_daily
      set completed = completed + (next_stage = 2)::int, checkout = checkout + (next_stage = 3)::int
      where day = receipt.start_day and market = receipt.market;
      perform rv_first_party.record_count(case when next_stage = 2 then 'test_complete' else 'test_checkout' end, receipt.market);
      return true;
    end if;
  else
    return false;
  end if;
  return exists (
    select 1 from rv_first_party.test_flow_receipts
    where token_hash = receipt_hash and stage >= next_stage and market = market_code and expires_at > now()
  );
end;
$$;

create function rv_first_party.purge_expired()
returns void
language sql
set search_path = pg_catalog
as $$
  delete from rv_first_party.test_flow_receipts where expires_at <= now();
  delete from rv_first_party.traffic_daily where day < (now() at time zone 'Europe/Stockholm')::date - 365;
  delete from rv_first_party.test_funnel_daily where day < (now() at time zone 'Europe/Stockholm')::date - 365;
  delete from rv_first_party.daily_counts where day < (now() at time zone 'Europe/Stockholm')::date - 365;
$$;

revoke all on function rv_first_party.record_visit(text,text), rv_first_party.record_test_step(text,integer,text),
  rv_first_party.purge_expired() from public, anon, authenticated;
grant execute on function rv_first_party.record_visit(text,text), rv_first_party.record_test_step(text,integer,text)
  to rv_first_party_writer;

create view rv_first_party.closed_week_visits with (security_barrier = true) as
select date_trunc('week', day::timestamp)::date as week_start, landing, channel, sum(visits) as visits
from rv_first_party.traffic_daily
where day < date_trunc('week', now() at time zone 'Europe/Stockholm')::date
  and day >= date_trunc('week', (now() at time zone 'Europe/Stockholm') - interval '365 days')::date + 7
group by 1, 2, 3 having sum(visits) >= 10;

create view rv_first_party.closed_week_test_funnel with (security_barrier = true) as
with cohorts as (
  select date_trunc('week', day::timestamp)::date as week_start, market,
    sum(started) as started, sum(completed) as completed, sum(checkout) as checkout
  from rv_first_party.test_funnel_daily
  where day < date_trunc('week', (now() - interval '2 hours') at time zone 'Europe/Stockholm')::date
    and day >= date_trunc('week', (now() at time zone 'Europe/Stockholm') - interval '365 days')::date + 7
  group by 1, 2 having sum(started) >= 10
)
select week_start, market, started,
  case when completed >= 10 and (started - completed >= 10 or started = completed) then completed end as completed,
  case when checkout >= 10 and (completed - checkout >= 10 or completed = checkout)
    and completed >= 10 and (started - completed >= 10 or started = completed) then checkout end as checkout
from cohorts;

revoke all on rv_first_party.closed_week_visits, rv_first_party.closed_week_test_funnel from public, anon, authenticated;
grant select on rv_first_party.closed_week_visits, rv_first_party.closed_week_test_funnel to rv_controlcenter_reader;

do $$
begin
  if to_regnamespace('cron') is not null then
    perform cron.schedule('rv-first-party-retention', '*/15 * * * *', 'select rv_first_party.purge_expired()');
  end if;
end;
$$;

commit;
