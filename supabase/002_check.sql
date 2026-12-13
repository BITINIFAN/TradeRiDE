-- TradeRiDE check: tables, RLS, policies, triggers
select c.relname as table_name,
       case c.relkind when 'v' then 'view' else 'table' end as kind,
       c.relrowsecurity as rls_on,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies,
       (select string_agg(t.tgname, ', ' order by t.tgname) from pg_trigger t where t.tgrelid = c.oid and not t.tgisinternal) as triggers
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname in ('signals_log','system_trades','my_trades','audit_log','public_monthly_stats')
order by kind, table_name;
