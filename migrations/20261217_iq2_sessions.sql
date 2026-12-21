-- Apply through the existing EU account database release process. No changes to historical reports.
create table if not exists public.iq2_sessions (
 id uuid primary key,
 browser_hash text not null,
 ciphertext text not null,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null
);
alter table public.iq2_sessions enable row level security;
revoke all on public.iq2_sessions from anon, authenticated;
create index if not exists iq2_sessions_expiry on public.iq2_sessions(expires_at);
create table if not exists public.iq2_receipt_deliveries (
 attempt_id uuid primary key references public.test_account_attempts(id) on delete cascade,
 ciphertext text,
 token_hash text not null,
 token_expires_at timestamptz not null,
 browser_hash text not null,
 delivered_at timestamptz
);
alter table public.iq2_receipt_deliveries enable row level security;
revoke all on public.iq2_receipt_deliveries from anon, authenticated;
-- Retention: add DELETE FROM public.iq2_sessions WHERE expires_at < now() to the
-- existing daily account cleanup job before enabling production collection.
