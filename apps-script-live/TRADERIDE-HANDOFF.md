# TradeRiDE Scanner — Handoff Note

_Last updated: 2026-12-09_

## 1. What it is
A Google Sheets + Apps Script market scanner ("TradeRiDE Scanner Engine") with a read-only JSON API and a
standalone web dashboard (`dashboard.html`). It scans crypto (Binance / KuCoin / OKX, XMR via Kraken),
gold, forex and NSE stocks (Yahoo) on 15m/30m/1h with an HTF filter, scores each symbol, and builds
paper trade plans (BUY NOW / SELL NOW / GET READY). **It never places orders.**

## 2. Where things live
| Item | Location |
|---|---|
| Live sheet | "TradeRiDE Scanner Engine" (owner account: the KS Rana trading Google account) |
| Bound Apps Script | script ID `1_9xcReohhbIG2nuiMgd0WUYhvA1Zx7wCJvkX6M-5lJbkArgX7_DbMFpF` |
| Local clone (clasp) | `C:\E-Data\TradeRiDE\apps-script-live\` (`Code.js`, `appsscript.json`) |
| Backups | `apps-script-live\backup-YYYY-MM-DD\` (read-only; excluded by `.claspignore`) |
| Dashboard | `C:\E-Data\TradeRiDE\dashboard.html` (open in a browser → Connect → paste /exec URL with `?key=`) |
| API web app deployment | `AKfycbxPnS5l5kGvm6MGT1dTL8MugrOt3POdD-ssZPm6d9RsAOKxrI7IPS7ujKMxx5Ie8sJo` |

`EMA-Dashboard.gs` in the project root is an old partial copy (no API block). Use `apps-script-live\Code.js`.

### Deployment rule (important)
Never create a new deployment — the dashboard's /exec URL must not change. After a `clasp push`, if
`doGet` or anything it reads changed, update the **same** deployment to a new version:

```
clasp deploy -i AKfycbxPnS5l5kGvm6MGT1dTL8MugrOt3POdD-ssZPm6d9RsAOKxrI7IPS7ujKMxx5Ie8sJo -d "<description>"
```
Secrets (API key, Telegram token, Twelve Data key) live only in the Settings tab / Script Properties —
never in code, docs or the API response.

## 3. Sheet tabs and menu (📈 EMA Scanner)
- **Dashboard, Signals, Watchlist, Settings, News** — scanner. Watchlist col E "Enabled for entries" switches entry plans per symbol.
- **Journal** — Phase B forward test (paper fills on later candle touch, SL first on a shared candle, 48h max).
- **Backtest** — Phase C. Latest 5,000 closed candles per crypto symbol, same rules, fee from
  Settings "Backtest fee % per side" (default 0.1), results net of fees, "Sample OK" = ≥ 30 trades.
- **Variant Results** (+ hidden **Variant Data**) — SL distance test (see §5).
- Menu: Run scan now · Refresh news · Start/Stop auto-scan (15m scan, 30m news) · 🧪 Run backtest ·
  🧪 Run backtest variants (SL test) · 🔑 Rotate API key. Long jobs batch and resume (run again on "Paused").

## 4. Phase status
| Phase | Status |
|---|---|
| A — entry signals, trade plans | live |
| B — forward-test journal + API journal summary | live (deployment v4) |
| C — backtest (5,000 candles, fees, Sample OK, XMR via Kraken) | live (pushed 2026-12-09) |
| D — dashboard ⚡ ENTRY NOW cards, ⏳ GET READY strip, Binance/TradingView links, Copy plan, Performance tab, entry sound/notification, Telegram entry format | live (pushed 2026-12-09 11:14, deployment @5) |
| SL distance test (variants) | done; owner chose 15m, Min SL 1.5%, ATR 1.5, Max SL 4% (pushed 2026-12-09; rows added on the next scan) |
| E — this note | written |
| F — "Journal" renamed "System Trades"; exit model (50/50, Full TP2, Full TP1), fee % per side, USDT P&L columns appended (X onward) | live (pushed 2026-12-09 11:14, deployment @5) |
| G — "My Trades" tab; doPost open_trade / close_trade / update_trade (same API key, writes only My Trades); view=my_trades | live (pushed 2026-12-09 11:14, deployment @5) |
| H — "Reports" tab (menu 📊 Refresh reports) + view=reports: month / quarter / all-time, System vs Me, breakdowns; TEST rows excluded | live (pushed 2026-12-09 11:14, deployment @5) |
| I — dashboard: ✅ I took this trade, My Trades page (live P&L, Close modal, history), Reports page (KPIs, charts, CSV), mobile tabs | live (pushed 2026-12-09 11:14, deployment @5) |

Known limits: XMR backtest is skipped (Kraken public OHLC returns only 720 candles). OKX `market/candles`
serves only recent history, so OKX-only symbols may not reach 5,000 candles.

## 5. Stop-loss rule and the SL test
Final SL distance = furthest of (10-bar swing, ATR × "SL ATR multiple", entry × "Min SL distance %"),
capped at "Max SL %". TP1/TP2 = 1.5R / 2.5R of the final distance. Owner's choice after the SL test
(2026-12-09): **15m base, Min SL 1.5%, ATR 1.5, Max SL 4%** (written to Settings on the next push). Local result for
that variant: 1,634 trades, win 45.3%, avg +0.12R, PF 1.22 net of 0.05% fees (current rule: PF 0.99).
"Run backtest variants" replays Min SL 0.5/0.8/1.0/1.5/2.0% (cap 4%) plus the current rule, on 15m (HTF 1h)
and 1h (HTF 4h), fee 0.05% per side, and marks ★ BEST = highest net profit factor with ≥ 100 trades.

## 6. Future: in-desk "Execute trade" button (design only — NOT built)
Goal: one click on an ENTRY NOW card sends that exact plan to the exchange, safely. Build only after the
backtest and forward test justify it, and only with the owner's explicit go-ahead.

**Where it runs**
- A small service on the owner's own PC or own server in India (e.g. Node/Python behind localhost or a
  private VPN). Never in Apps Script, never in `dashboard.html`, never on a shared host.
- The dashboard talks to it only over localhost/VPN; the Apps Script API stays read-only.

**Exchange account and key**
- Start on **Binance Spot Testnet / Futures Testnet (demo)**. Move to live only after a testnet period with
  results that match the journal, and only by changing one config flag that the owner sets by hand.
- Separate sub-account for bot trading, with a fixed small balance.
- API key permissions: **trade only**. **Withdrawals disabled.** Universal transfer disabled.
- **IP whitelist** = the server's fixed IP only. Key stored in an OS keychain or an encrypted env file on that
  machine — never in the sheet, the dashboard, browser storage, Git, or chat. Rotate on any doubt.

**Order flow**
1. Card button "Execute trade" → service receives the plan id (symbol, side, TF, signal time).
2. Service re-fetches the plan from the read-only API and rejects it if missing, expired (past
   `valid_until`), already executed, or changed.
3. **Confirmation popup** shows the full plan: side, symbol, entry, SL, TP1, TP2, qty, leverage, margin,
   risk in USDT and % of capital, fees estimate, testnet/live badge. The owner must type/confirm.
4. Service places entry + SL + TP orders (OCO / reduce-only on futures), never a market order without SL.

**Server-side risk limits (enforced in the service, not the browser)**
- Max risk per trade (e.g. 1% of the sub-account), computed from entry–SL distance; reject if exceeded.
- Max leverage, max open positions, max daily loss (stop trading for the day), max orders per hour.
- Symbol allow-list = Watchlist "Enabled for entries" plus backtest "Sample OK".
- Kill switch: one setting that blocks all new orders.
- Full audit log of every request, confirmation, order id and error; alerts to Telegram on fills/errors.

**Not in scope now:** no execution code, no exchange keys, no order placement anywhere in this project.

## Phase D redesign + Phase A (local only, NOT pushed yet — 2026-12-09)
- dashboard.html: premium exchange-style redesign (backup: ../dashboard.backup-2026-12-09.html). Labels "System (paper)" / "My Trades (real)" everywhere.
- Code.js backup before Phase A: backup-2026-12-09-before-phase-a/.
- Audit Log tab (append-only, protected to owner): Time, Trade ID, Book, Field, Old, New, Source. Logs created rows + every changed field on System Trades (scan) and My Trades (doPost). Skips per-scan housekeeping fields: Checked Through, Last Close, Data Status.
- System Trades column AI "Record Hash (SHA-256)" = sha256("TRADERIDE-V1|id|signal time UTC minute|symbol|side|entry|sl|tp1|tp2"), numbers at 12 significant digits. Old rows are backfilled once (Audit source "backfill").
- Private Telegram entry alert now ends with the hash.
- Settings rows (added on next scan): "Publish signals to Telegram channel" (checkbox, off) and "Telegram channel ID". Channel posts every BUY/SELL NOW and its final result, queue retried next scan (max 20 per scan).
- view=public&key=<public key>: System (paper) monthly stats + closed trades, R only (no qty/notional/USDT/My Trades). Key from menu "🌐 Create / rotate public key"; separate from the private API key.
- Tests: scratchpad phase_a_test.js 33 PASS; exit/dopost/reports tests still pass.

## Phase B step 1 — Supabase schema (done 2026-12-09)
- Project "traderide" (org TradeRiDE, Free, South Asia Mumbai ap-south-1), URL https://dsckjweeyshylbwazguq.supabase.co
- Schema: ../supabase/001_schema.sql (run by the owner in SQL Editor: Success). Check query: ../supabase/002_check.sql
- Verified: signals_log, system_trades, my_trades, audit_log with RLS on and 0 policies; triggers *_append_only / *_no_truncate / system_trades_guard; view public_monthly_stats (security_invoker, not granted to anon).
- Note: append-only triggers allow re-sending an identical row (upsert), refuse any real change or delete.

## Phase B step 2 — Sheet → Supabase sync (code local, NOT pushed yet — 2026-12-09)
- Backup before: backup-2026-12-09-before-phase-b/. Owner must run ../supabase/003_sync.sql (sheet_row jsonb columns, audit id sequence from 1e9, heartbeat table).
- Script Properties only: SUPABASE_URL, SUPABASE_SERVICE_KEY (set via menu "☁️ Connect Supabase"; checked against the API before saving; JWT must be role service_role; sb_secret_ keys sent as apikey only).
- "Synced At (IST)" column on System Trades (AJ), My Trades (AG), Audit Log (H). Blank = pending. Changed System/My rows clear it.
- Every scan end (time permitting, max 60 s) + every doPost (8 s, my_trades + audit) + menu "☁️ Sync now". Batches of 200.
  signals_log / audit_log: resolution=ignore-duplicates (append-only); system_trades / my_trades: merge-duplicates. audit_log.id = Audit Log sheet row number.
- Failures → "Sync Errors" tab; rows retried next run; Sheet never waits on Supabase.
- Menu: 🩺 Check database health (Sheet vs DB counts, unsynced, last sync/error), ♻️ Restore from Supabase (confirm; copies each tab "before restore" first; rebuilds rows from sheet_row exactly; acts on the spreadsheet you are in).
- Daily heartbeat row in public.heartbeat. Supabase is the system of record; a future backend should use the same tables (audit ids ≥ 1e9).
- Tests: phase_b_test.js (fake PostgREST with the same locks) 25 PASS.

## Phase B step 3 — extra backups (code local, NOT pushed yet — 2026-12-09)
- nightlyBackup(): CSV of signals_log, system_trades, my_trades, audit_log, heartbeat → Drive "TradeRiDE Backups/YYYY-MM-DD/" + backup_info.txt. Source Supabase; falls back to the Sheet tabs if Supabase cannot be read. Owner decision: keep ALL daily folders (BACKUP_KEEP_DAYS=0, no deletion).
- Menu "🗄️ Turn on nightly backup (Drive)" creates the 02:30 IST daily trigger and makes the first backup (also grants Drive permission).
- Weekly email: owner said YES (2026-12-09) → ON by default; menu "📧 Weekly email ON/OFF" (Mondays after the backup, to the owner's Google email).
- New permissions after push: Drive + send email. Owner must open the Sheet and run one menu item to re-authorise, or the web app / triggers stop until then.
- Tests: phase_b3_test.js 10 PASS.

## Phase B step 4 — hosting + cloud indicator (local, NOT pushed yet — 2026-12-09)
- API: every snapshot has cloud:{connected,last_sync,last_error_at} (times only; no URL/key).
- Dashboard: "☁️ Cloud synced: hh:mm" chip in the top bar (amber if the last try failed or >40 min old). Connect dialog has an opt-in "Remember on this device" (localStorage traderide:url; Disconnect clears it).
- Netlify Drop folder: ../netlify-dashboard/index.html (copy of dashboard.html; re-copy after every dashboard change). Guide: ../NETLIFY-GUIDE-HINDI.md. No keys in the HTML.

## PUSHED 2026-12-09 12:46 IST — deployment AKfycbxPnS…sJo @6 (same /exec URL)
- Contains: BINANCE_* formulas, Phase A (audit/hash/channel/public), Phase B steps 2–4 (Supabase sync, backups, weekly email on, cloud status in API).
- Backup of the previous live code: backup-2026-12-09-before-push3/. Live check: unauthenticated GET/public/POST → unauthorized (OK).
- Owner still to do: reload Sheet → 🗄️ Turn on nightly backup (Allow Drive + email) → ☁️ Connect Supabase → ☁️ Sync now → 🩺 health. Then Phase 5 verify.

- 2026-12-09 15:47 IST: pushed @7 — keep all daily backup folders (no deletion). Backup of @6: backup-2026-12-09-before-push4/.

## Phase 5 verify (2026-12-09)
- supabase/004_verify.sql: adds my_trades no-delete/no-truncate lock + one result table of 9 checks (all destructive tries rolled back).
- Supabase is the system of record; TEST trades = Test column 'TEST' -> is_test=true (excluded from public stats).
- Restore test must be done on File > Make a copy (copy has its own script: Connect Supabase again there).


## Netlify (2026-12-09)
- Live: https://traderide-dashboard.netlify.app (project 5223f6cd-9b2a-4741-ae94-e739bd2795d5, team ksrana1trade).
- Deploy folder: ../netlify-project/public/index.html (+ netlify.toml: no build). Update = copy dashboard.html there, then in netlify-project: netlify deploy --prod --no-build --dir public
- netlify init also added Netlify skills in "C:-Data\Brand using AI\.claude\skills" and a local Netlify MCP entry (remove: claude mcp remove --scope local netlify).

- 2026-12-09: pushed @8 (Backtest Lab outcomes in API + news_status). Backup of @7: backup-2026-12-09-before-push5/. Netlify redeployed (compact cards, Entries popup, live heatmap, news ticker, Crypto default, Stocks under construction, Backtest Lab).

- 2026-12-09: pushed @9: gold/silver scanner source = Binance USDⓈ-M perp XAUUSDT/XAGUSDT first (fallback Yahoo/Twelve/proxy). Backup: backup-2026-12-09-before-push6/. Netlify: My Positions page (live P&L), Gold live chart.

## Moved 2026-12-13
- Home folder is now `C:\E-Data\TradeRiDE` (own git repo, private GitHub `BITINIFAN/TradeRiDE`, branch main).
- Old copies under `C:\E-Data\Brand using AI` were removed after a checksum-verified copy. clasp and Netlify state moved with the folders (`.clasp.json`, `netlify-project/.netlify`).
- Secret guard: `.gitignore` + `tools/secret-guard.sh` via pre-commit / pre-push hooks (`sh tools/install-hooks.sh` after a fresh clone).
