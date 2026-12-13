-- TradeRiDE Phase 5 check. Run the whole file once in Supabase > SQL Editor.
-- Part 1 adds one safety lock: rows in my_trades can be updated (trades get closed) but never deleted.
-- Part 2 tries to delete / change data. Every try runs inside a sub-transaction that is always
-- rolled back, so NOTHING is deleted even if a lock were missing. The result table tells you.

-- ---------- Part 1: my_trades — no delete, no truncate ----------
create or replace function public.tr_no_delete()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception '% rows cannot be deleted (record of trades)', tg_table_name;
end $$;

drop trigger if exists my_trades_no_delete on public.my_trades;
create trigger my_trades_no_delete before delete on public.my_trades
  for each row execute function public.tr_no_delete();
drop trigger if exists my_trades_no_truncate on public.my_trades;
create trigger my_trades_no_truncate before truncate on public.my_trades
  for each statement execute function public.tr_no_truncate();

-- ---------- Part 2: the checks ----------
-- Each try is its own statement. "⚪ nothing to test" means no matching row exists yet (not a failure).
create or replace function pg_temp.try_change(q text) returns text language plpgsql as $$
declare n bigint;
begin
  execute q;
  get diagnostics n = row_count;
  raise exception 'NOT_BLOCKED %', n;
exception when others then
  if sqlerrm like 'NOT_BLOCKED %' then
    return case when split_part(sqlerrm,' ',2) = '0' and q not like 'truncate%'
                then '⚪ nothing to test (no matching row yet)'
                else '❌ NOT blocked (was rolled back, nothing lost)' end;
  end if;
  return '✅ blocked: ' || sqlerrm;
end $$;

create temp table if not exists tr_check (n int, check_name text, result text);
truncate tr_check;
insert into tr_check select 0, '0. Rows now: system / my / audit / signals',
  (select count(*) from public.system_trades)::text || ' / ' || (select count(*) from public.my_trades)::text || ' / ' ||
  (select count(*) from public.audit_log)::text || ' / ' || (select count(*) from public.signals_log)::text;
insert into tr_check select 1, '1. TEST trades in Supabase',
  (select count(*) from public.my_trades where is_test)::text || '  ' ||
  coalesce((select string_agg(trade_id, ', ') from public.my_trades where is_test), '');
insert into tr_check select 2, '2. Audit rows for TEST trades',
  (select count(*) from public.audit_log a join public.my_trades m on m.trade_id = a.record_id and m.is_test)::text;
insert into tr_check select 3, '3. Delete TEST trade (my_trades)',
  pg_temp.try_change('delete from public.my_trades where is_test');
insert into tr_check select 4, '4. Delete one audit row',
  pg_temp.try_change('delete from public.audit_log where id = (select min(id) from public.audit_log)');
insert into tr_check select 5, '5. Delete a System trade',
  pg_temp.try_change('delete from public.system_trades where trade_id = (select min(trade_id) from public.system_trades)');
insert into tr_check select 6, '6. Change a System trade entry price',
  pg_temp.try_change('update public.system_trades set entry = entry + 1 where trade_id = (select min(trade_id) from public.system_trades)');
insert into tr_check select 7, '7. Delete one signal',
  pg_temp.try_change('delete from public.signals_log where ctid = (select min(ctid) from public.signals_log)');
insert into tr_check select 8, '8. Empty audit_log (truncate)', pg_temp.try_change('truncate public.audit_log');
insert into tr_check select 9, '9. Empty my_trades (truncate)', pg_temp.try_change('truncate public.my_trades');
insert into tr_check select 10, '10. Empty system_trades (truncate)', pg_temp.try_change('truncate public.system_trades');
select check_name, result from tr_check order by n;
