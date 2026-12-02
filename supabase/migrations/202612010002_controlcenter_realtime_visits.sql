begin;

-- A single lower bound for today's consented visits on neutral landing pages.
create view rv_first_party.today_public_visits with (security_barrier = true) as
select case when sum(visits) >= 10 then (floor(sum(visits) / 10) * 10)::bigint end as minimum_visits
from rv_first_party.traffic_daily
where day = (now() at time zone 'Europe/Stockholm')::date
  and landing in ('home_sv', 'home_no', 'book_index');

revoke all on rv_first_party.today_public_visits from public, anon, authenticated, service_role;
grant select on rv_first_party.today_public_visits to rv_controlcenter_reader;

commit;
