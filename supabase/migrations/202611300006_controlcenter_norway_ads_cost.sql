begin;

create table rv_first_party.norway_ads_daily (
  day date primary key,
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  spend_minor bigint not null check (spend_minor >= 0),
  impressions bigint not null check (impressions >= 0),
  clicks bigint not null check (clicks between 0 and impressions),
  imported_at timestamptz not null default now(),
  partial boolean not null
);
alter table rv_first_party.norway_ads_daily enable row level security;
revoke all on rv_first_party.norway_ads_daily from public, anon, authenticated, rv_first_party_writer;

create view rv_first_party.norway_ads_report with (security_barrier = true) as
select day, currency, spend_minor, impressions, clicks, imported_at, partial
from rv_first_party.norway_ads_daily;

revoke all on rv_first_party.norway_ads_report from public, anon, authenticated;
grant select on rv_first_party.norway_ads_report to rv_controlcenter_reader;

commit;
