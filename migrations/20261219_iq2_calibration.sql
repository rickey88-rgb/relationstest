-- Apply only after the IQ calibration retention/consent release review.
create table if not exists public.iq2_calibration_samples (
 id uuid primary key,
 ciphertext text not null,
 expires_at timestamptz not null
);
alter table public.iq2_calibration_samples enable row level security;
revoke all on public.iq2_calibration_samples from anon, authenticated;
create index if not exists iq2_calibration_expiry on public.iq2_calibration_samples(expires_at);
