-- TradeRiDE · Phase B step 2 additions. Safe to run more than once.
-- 1) Full Sheet row snapshot so "Restore from Supabase" rebuilds every column exactly
--    (fill time, valid until, source, instrument, notes ...), not only the summary columns.
alter table public.system_trades add column if not exists sheet_row jsonb;
alter table public.my_trades     add column if not exists sheet_row jsonb;

-- 2) audit_log ids: rows from the Sheet use their Audit Log row number as id (so a retry never
--    creates a duplicate). Any other writer (a future backend) gets ids from 1,000,000,000 up.
select setval('public.audit_log_id_seq',
              greatest(1000000000, (select coalesce(max(id), 0) + 1 from public.audit_log)), false);

-- 3) daily heartbeat (Phase 3 also uses it): append-only, service_role only.
create table if not exists public.heartbeat (
  id      bigserial primary key,
  at      timestamptz not null default now(),
  source  text,
  note    text
);
alter table public.heartbeat enable row level security;
revoke all on public.heartbeat from anon, authenticated;
drop trigger if exists heartbeat_append_only on public.heartbeat;
create trigger heartbeat_append_only before update or delete on public.heartbeat
  for each row execute function public.tr_append_only();

select 'ok' as result;
