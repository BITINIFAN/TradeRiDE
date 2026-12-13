-- TradeRiDE · Supabase schema (Phase B, step 1). Safe to run more than once.
-- All times are timestamptz (stored UTC). Prices are numeric. RLS on, no anon/authenticated policies:
-- only the service_role key (kept in Apps Script PropertiesService) can read or write.

-- ---------- tables ----------
create table if not exists public.signals_log (
  id           text primary key,
  created_at   timestamptz not null,
  symbol       text not null,
  grp          text,
  timeframe    text,
  side         text,
  action       text,
  score        numeric,
  entry        numeric,
  sl           numeric,
  tp1          numeric,
  tp2          numeric,
  rr           text,
  reason       text,
  source       text,
  record_hash  text
);

create table if not exists public.system_trades (
  trade_id      text primary key,
  signal_id     text,
  opened_at     timestamptz not null,
  symbol        text not null,
  grp           text,
  timeframe     text,
  side          text not null,
  entry         numeric not null,
  sl            numeric not null,
  tp1           numeric,
  tp2           numeric,
  qty           numeric,
  leverage      numeric,
  status        text,
  exit_price    numeric,
  closed_at     timestamptz,
  result_r      numeric,
  pnl_usdt      numeric,
  fees_usdt     numeric,
  net_pnl_usdt  numeric,
  record_hash   text,
  is_test       boolean not null default false,
  updated_at    timestamptz not null default now()
);

create table if not exists public.my_trades (
  trade_id          text primary key,
  linked_signal_id  text,
  opened_at         timestamptz not null,
  symbol            text not null,
  side              text not null,
  entry             numeric not null,
  sl                numeric,
  tp1               numeric,
  tp2               numeric,
  qty               numeric,
  leverage          numeric,
  exchange          text,
  status            text,
  exit_price        numeric,
  closed_at         timestamptz,
  pnl_usdt          numeric,
  fees_usdt         numeric,
  net_pnl_usdt      numeric,
  result_r          numeric,
  followed_system   boolean,
  emotion_tag       text,
  notes             text,
  is_test           boolean not null default false,
  updated_at        timestamptz not null default now()
);

create table if not exists public.audit_log (
  id          bigserial primary key,
  at          timestamptz not null default now(),
  table_name  text not null,
  record_id   text not null,
  field       text not null,
  old_value   text,
  new_value   text,
  source      text
);

create index if not exists system_trades_closed_at_idx on public.system_trades (closed_at);
create index if not exists my_trades_opened_at_idx on public.my_trades (opened_at);
create index if not exists audit_log_record_idx on public.audit_log (record_id);
create index if not exists signals_log_created_idx on public.signals_log (created_at);

-- ---------- Row Level Security: on everywhere, no policies ----------
alter table public.signals_log   enable row level security;
alter table public.system_trades enable row level security;
alter table public.my_trades     enable row level security;
alter table public.audit_log     enable row level security;
revoke all on public.signals_log, public.system_trades, public.my_trades, public.audit_log from anon, authenticated;
revoke all on sequence public.audit_log_id_seq from anon, authenticated;

-- ---------- append-only: signals_log, audit_log ----------
-- Re-sending an identical row (upsert with merge-duplicates) is allowed; any real change or delete is refused.
create or replace function public.tr_append_only()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    raise exception '% is append-only: DELETE is not allowed', tg_table_name;
  end if;
  if new is distinct from old then
    raise exception '% is append-only: UPDATE is not allowed', tg_table_name;
  end if;
  return new;
end $$;

create or replace function public.tr_no_truncate()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception '% cannot be truncated', tg_table_name;
end $$;

drop trigger if exists signals_log_append_only on public.signals_log;
create trigger signals_log_append_only before update or delete on public.signals_log
  for each row execute function public.tr_append_only();
drop trigger if exists audit_log_append_only on public.audit_log;
create trigger audit_log_append_only before update or delete on public.audit_log
  for each row execute function public.tr_append_only();

-- ---------- system_trades: plan is fixed after insert, rows can never be deleted ----------
create or replace function public.tr_system_trades_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'system_trades rows cannot be deleted (trade %)', old.trade_id;
  end if;
  if new.entry is distinct from old.entry or new.sl is distinct from old.sl
     or new.tp1 is distinct from old.tp1 or new.tp2 is distinct from old.tp2
     or new.side is distinct from old.side or new.symbol is distinct from old.symbol
     or new.opened_at is distinct from old.opened_at
     -- the hash may be filled once (rows logged before hashing existed), never changed
     or (old.record_hash is not null and new.record_hash is distinct from old.record_hash) then
    raise exception 'system_trades %: entry/sl/tp1/tp2/side/symbol/opened_at/record_hash are fixed after insert', old.trade_id;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists system_trades_guard on public.system_trades;
create trigger system_trades_guard before update or delete on public.system_trades
  for each row execute function public.tr_system_trades_guard();

drop trigger if exists signals_log_no_truncate on public.signals_log;
create trigger signals_log_no_truncate before truncate on public.signals_log
  for each statement execute function public.tr_no_truncate();
drop trigger if exists audit_log_no_truncate on public.audit_log;
create trigger audit_log_no_truncate before truncate on public.audit_log
  for each statement execute function public.tr_no_truncate();
drop trigger if exists system_trades_no_truncate on public.system_trades;
create trigger system_trades_no_truncate before truncate on public.system_trades
  for each statement execute function public.tr_no_truncate();

-- ---------- public_monthly_stats: System (paper) only, R only, no qty/capital/USDT ----------
-- security_invoker = the reader's own rights apply (RLS), and it is not granted to anon yet.
-- Months by IST exit date. Breakeven = |R| <= 0.05 (same as the Sheet reports).
create or replace view public.public_monthly_stats with (security_invoker = true) as
select
  to_char(date_trunc('month', closed_at at time zone 'Asia/Kolkata'), 'YYYY-MM')        as month,
  count(*)                                                                                 as trades,
  count(*) filter (where result_r >  0.05)                                                 as wins,
  count(*) filter (where result_r < -0.05)                                                 as losses,
  count(*) filter (where abs(result_r) <= 0.05)                                            as breakevens,
  round(count(*) filter (where result_r > 0.05)::numeric / nullif(count(*), 0), 4)         as win_rate,
  round(sum(result_r), 3)                                                                  as total_r,
  round(avg(result_r), 3)                                                                  as avg_r,
  round(sum(result_r) filter (where result_r > 0)
        / nullif(-sum(result_r) filter (where result_r < 0), 0), 3)                        as profit_factor,
  max(result_r)                                                                            as best_r,
  min(result_r)                                                                            as worst_r
from public.system_trades
where not is_test and result_r is not null and closed_at is not null
group by 1
order by 1 desc;

revoke all on public.public_monthly_stats from anon, authenticated;
