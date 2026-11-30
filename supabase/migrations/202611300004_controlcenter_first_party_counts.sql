begin;

create role rv_first_party_writer nologin noinherit;
create schema rv_first_party;
revoke all on schema rv_first_party from public, anon, authenticated;

create table rv_first_party.daily_counts (
  day date not null,
  event text not null check (event in ('public_view','book_view','book_checkout','test_start','test_complete','test_checkout')),
  market text not null check (market in ('sv','no')),
  count bigint not null check (count > 0),
  primary key (day, event, market)
);

alter table rv_first_party.daily_counts enable row level security;
revoke all on rv_first_party.daily_counts from public, anon, authenticated;

create function rv_first_party.record_count(event_name text, market_code text)
returns void
language sql
security definer
set search_path = pg_catalog
as $$
  delete from rv_first_party.daily_counts
  where day < (now() at time zone 'Europe/Stockholm')::date - 365;

  insert into rv_first_party.daily_counts (day, event, market, count)
  values ((now() at time zone 'Europe/Stockholm')::date, event_name, market_code, 1)
  on conflict (day, event, market)
  do update set count = daily_counts.count + 1;
$$;

revoke all on function rv_first_party.record_count(text, text) from public, anon, authenticated;
grant usage on schema rv_first_party to rv_first_party_writer, rv_controlcenter_reader;
grant execute on function rv_first_party.record_count(text, text) to rv_first_party_writer;

create view rv_first_party.closed_week_counts with (security_barrier = true) as
select date_trunc('week', day::timestamp)::date as week_start,
       market, event, sum(count) as count
from rv_first_party.daily_counts
where day < date_trunc('week', now() at time zone 'Europe/Stockholm')::date
  and day >= date_trunc('week', (now() at time zone 'Europe/Stockholm') - interval '365 days')::date + 7
group by 1, 2, 3
having sum(count) >= 10;
revoke all on rv_first_party.closed_week_counts from public, anon, authenticated;
grant select on rv_first_party.closed_week_counts to rv_controlcenter_reader;

commit;
