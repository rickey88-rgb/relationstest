-- Sandbox only. The processor matches test-mode journal rows.
begin;

create schema rv_conversion;
revoke all on schema rv_conversion from public, anon, authenticated;
create role rv_conversion_writer nologin noinherit;
grant usage on schema rv_conversion to rv_conversion_writer, rv_controlcenter_reader;

create table rv_conversion.browsers (
  code text primary key check (code ~ '^[0-9a-f]{64}$'),
  joined_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '168 hours',
  channel text check (channel in ('paid_search','organic_search','social','email','referral','unknown')),
  stage smallint not null default 0 check (stage between 0 and 5),
  offer text not null,
  paywall text not null,
  product text,
  currency text check (currency ~ '^[a-z]{3}$'),
  consent_version text,
  check (channel is null or consent_version is not null)
);
create index on rv_conversion.browsers (joined_at);

create table rv_conversion.checkouts (
  session_hash text primary key check (session_hash ~ '^[0-9a-f]{64}$'),
  price_hash text not null check (price_hash ~ '^[0-9a-f]{64}$'),
  browser text not null references rv_conversion.browsers(code) on delete cascade
);
create index on rv_conversion.checkouts (browser);

create table rv_conversion.weekly (
  week date not null,
  channel text not null,
  offer text not null,
  paywall text not null,
  product text not null,
  currency text not null,
  visits bigint not null check (visits >= 10),
  landings bigint,
  starts bigint,
  completions bigint,
  paywalls bigint,
  checkouts bigint,
  buyers bigint,
  orders bigint,
  gross_minor bigint,
  primary key (week, product, currency, channel, offer, paywall)
);

alter table rv_conversion.browsers enable row level security;
alter table rv_conversion.checkouts enable row level security;
alter table rv_conversion.weekly enable row level security;

create function rv_conversion.enroll(browser_code text, source text, offer_version text, paywall_version text, product_key text,
  currency_code text, terms_version text, consent_until timestamptz)
returns boolean language sql security definer set search_path = pg_catalog as $$
  insert into rv_conversion.browsers (code, channel, offer, paywall, product, currency, consent_version, expires_at)
  select browser_code, source, offer_version, paywall_version, product_key, currency_code, terms_version,
    least(now() + interval '168 hours', consent_until)
  where consent_until is null or consent_until > now()
  on conflict (code) do update set channel = browsers.channel
    where browsers.channel is not null and browsers.expires_at > now()
      and browsers.product = product_key and browsers.currency = currency_code
      and browsers.offer = offer_version and browsers.paywall = paywall_version and browsers.consent_version = terms_version
  returning true;
$$;

create function rv_conversion.advance(browser_code text, next_stage integer, product_key text)
returns boolean language sql security definer set search_path = pg_catalog as $$
  update rv_conversion.browsers set stage = greatest(stage, next_stage)
  where code = browser_code and product = product_key and channel is not null and expires_at > now()
    and next_stage between 1 and 4 and stage >= next_stage - 1
  returning true;
$$;

create function rv_conversion.withdraw(browser_code text, allow_tombstone boolean)
returns void language plpgsql security definer set search_path = pg_catalog as $$
begin
  -- The disabled hash expires with its cohort and prevents delayed requests reopening it.
  insert into rv_conversion.browsers (code, channel, offer, paywall)
  select browser_code, null, '', '' where allow_tombstone
  on conflict (code) do nothing;
  update rv_conversion.browsers
  set channel = null, stage = 0, offer = '', paywall = '', product = null, currency = null, consent_version = null
  where code = browser_code;
  delete from rv_conversion.checkouts where browser = browser_code;
end;
$$;

create function rv_conversion.checkout(browser_code text, session_digest text, price_digest text, product_key text, offer_version text, paywall_version text)
returns boolean language plpgsql security definer set search_path = pg_catalog as $$
begin
  perform 1 from rv_conversion.browsers
  where code = browser_code and channel is not null and expires_at > now() and stage >= 4
    and product = product_key and offer = offer_version and paywall = paywall_version
  for update;
  if not found then return false; end if;
  insert into rv_conversion.checkouts (session_hash, price_hash, browser)
  values (session_digest, price_digest, browser_code)
  on conflict (session_hash) do nothing;
  if not exists (
    select 1 from rv_conversion.checkouts where session_hash = session_digest and browser = browser_code and price_hash = price_digest
  ) then return false; end if;
  update rv_conversion.browsers set stage = 5 where code = browser_code;
  return true;
end;
$$;

create function rv_conversion.visible_count(part bigint, whole bigint)
returns bigint language sql immutable set search_path = pg_catalog as $$
  select case when whole >= 10 and (part = 0 or part >= 10)
    and (part = whole or whole - part >= 10) then part end;
$$;

create function rv_conversion.seal_weeks()
returns void language plpgsql set search_path = pg_catalog as $$
declare
  due_before timestamptz;
begin
  -- Close on a Stockholm week boundary after the seven-day attribution window
  -- and two additional days for the payment journal.
  due_before := date_trunc('week', (now() at time zone 'Europe/Stockholm') - interval '9 days')
    at time zone 'Europe/Stockholm';
  lock table rv_conversion.browsers in exclusive mode;
  with browser_facts as (
    select b.code, date_trunc('week', b.joined_at at time zone 'Europe/Stockholm')::date as week,
      b.channel, b.offer, b.paywall, b.product, b.currency, b.stage,
      count(p.stripe_checkout_session_id) as orders, coalesce(sum(p.amount_minor), 0)::bigint as gross
    from rv_conversion.browsers b
    left join rv_conversion.checkouts c on c.browser = b.code
    left join public.stripe_verified_payments p
      on p.livemode = false and p.product_key = b.product and p.currency = b.currency
      and p.paid_at >= b.joined_at and p.paid_at < b.expires_at and cardinality(p.stripe_price_ids) = 1
      and encode(sha256(convert_to(p.stripe_checkout_session_id, 'UTF8')), 'hex') = c.session_hash
      and encode(sha256(convert_to(p.stripe_price_ids[1], 'UTF8')), 'hex') = c.price_hash
    where b.joined_at < due_before and b.channel is not null
    group by b.code
  ), grouped as (
    select week, coalesce(channel, 'all') as channel, offer, paywall, product, currency, count(*) as visits,
      count(*) filter (where stage >= 1) as landings, count(*) filter (where stage >= 2) as starts,
      count(*) filter (where stage >= 3) as completions, count(*) filter (where stage >= 4) as paywalls,
      count(*) filter (where stage = 5) as checkouts, count(*) filter (where orders > 0) as buyers,
      sum(orders)::bigint as orders, sum(gross)::bigint as gross
    from browser_facts
    group by grouping sets ((week, product, currency, offer, paywall), (week, product, currency, offer, paywall, channel))
  ), screened as (
    select grouped.*, bool_and(visits >= 10 and rv_conversion.visible_count(buyers, visits) is not null)
      filter (where channel <> 'all') over (partition by week, product, currency, offer, paywall) as all_channels_visible
    from grouped
  ), stages as (
    select *, rv_conversion.visible_count(landings, visits) as shown_landing,
      rv_conversion.visible_count(starts, landings) as shown_start,
      rv_conversion.visible_count(completions, starts) as shown_completion,
      rv_conversion.visible_count(paywalls, completions) as shown_paywall,
      rv_conversion.visible_count(checkouts, paywalls) as shown_checkout,
      rv_conversion.visible_count(buyers, checkouts) as shown_buyers_at_checkout
    from screened
  ), protected as (
    select *, case when channel <> 'all' or not exists (
      select 1 from unnest(array[shown_landing, shown_start, shown_completion, shown_paywall]) as denominator
      where denominator - buyers between 1 and 9
    ) then rv_conversion.visible_count(buyers, visits) end as shown_buyer
    from stages
  ), released as (
    select *, bool_and(shown_buyer is not null) filter (where channel = 'all')
      over (partition by week, product, currency, offer, paywall) as all_buyer_total_visible
    from protected
  )
  insert into rv_conversion.weekly
  select week, channel, offer, paywall, product, currency, visits,
    case when channel = 'all' then shown_landing end,
    case when channel = 'all' and shown_landing is not null then shown_start end,
    case when channel = 'all' and shown_landing is not null and shown_start is not null then shown_completion end,
    case when channel = 'all' and shown_landing is not null and shown_start is not null and shown_completion is not null then shown_paywall end,
    case when channel = 'all' and shown_landing is not null and shown_start is not null and shown_completion is not null
      and shown_paywall is not null and shown_buyers_at_checkout is not null then shown_checkout end,
    shown_buyer,
    case when shown_buyer is not null then orders end,
    case when shown_buyer is not null then gross end
  from released where visits >= 10 and (channel = 'all' or (all_channels_visible and all_buyer_total_visible))
  on conflict (week, product, currency, channel, offer, paywall) do nothing;
  delete from rv_conversion.browsers where joined_at < due_before;
  delete from rv_conversion.weekly where week < (now() at time zone 'Europe/Stockholm')::date - 180;
end;
$$;

create view rv_conversion.report with (security_barrier = true) as
select * from rv_conversion.weekly;
revoke all on all tables in schema rv_conversion from public, anon, authenticated;
revoke all on all functions in schema rv_conversion from public, anon, authenticated;
grant select on rv_conversion.report to rv_controlcenter_reader;
grant execute on function rv_conversion.enroll(text,text,text,text,text,text,text,timestamptz), rv_conversion.advance(text,integer,text),
  rv_conversion.withdraw(text,boolean), rv_conversion.checkout(text,text,text,text,text,text) to rv_conversion_writer;

do $$
begin
  if to_regnamespace('cron') is not null then
    perform cron.schedule('rv-conversion-sandbox-retention', '24 * * * *', 'select rv_conversion.seal_weeks()');
  end if;
end;
$$;

commit;
