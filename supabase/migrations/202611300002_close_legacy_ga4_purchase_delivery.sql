-- Apply after the replacement web and Edge builds have stopped collecting and dispatching old analytics.
begin;

alter table public.ga4_purchase_deliveries
  alter column ga4_client_id drop not null,
  alter column ga4_session_id drop not null,
  add column suppressed_at timestamptz;

update public.ga4_purchase_deliveries
set ga4_client_id = null,
    ga4_session_id = null,
    delivery_lease_token = null,
    delivery_lease_expires_at = null,
    suppressed_at = case when delivered_at is null then now() end;

drop index if exists public.ga4_purchase_deliveries_pending_idx;

update public.audhd_checkout_attempts
set ga4_client_id = null,
    ga4_session_id = null,
    ga4_attribution_captured_at = null
where ga4_client_id is not null or ga4_session_id is not null or ga4_attribution_captured_at is not null;

commit;
