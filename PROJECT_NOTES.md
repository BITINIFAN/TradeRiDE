# TradeRiDE — Project Notes (inspection, 2026-12-13)

## What exists today
| Part | Where | Notes |
|---|---|---|
| Scanner engine (live) | `apps-script-live/Code.js` (~200 KB, clasp) bound to the "TradeRiDE Scanner Engine" Sheet | The real code. `EMA-Dashboard.gs` in the root is an old partial copy (no API) — not used. |
| Dashboard | `dashboard.html` (single file, ~180 KB) | Copied to `netlify-project/public/index.html` → https://traderide-dashboard.netlify.app |
| Database | Supabase project "traderide" (Mumbai); schema in `supabase/001–004*.sql` | Append-only tables, RLS on, no anon policies. Service key lives ONLY in Apps Script Script Properties. |
| Handoff / history | `apps-script-live/TRADERIDE-HANDOFF.md`, `TRADERIDE-QA-CHECKLIST.md` | Phase A–I history, deployment rule. |

## How the scanner works
- Settings: Fast EMA 8, Slow EMA 50, base TF 15m, plus an HTF trend filter (1h), EMA 200, RSI 14, volume ratio, ATR 14.
- Sources: crypto Binance → KuCoin / OKX fallback (XMR via Kraken); gold/silver Binance USDⓈ-M perp XAUUSDT/XAGUSDT first, then Yahoo / Twelve Data; forex + NSE stocks via Yahoo.
- Signal = BUY/SELL NOW only when the cross is ≤ 2 candles old AND HTF matches AND EMA 200 + RSI confirm AND price within 1.5 % of EMA 8 (crypto alts also need BTC HTF not opposed). GET READY = converging gap ≤ 0.3 %.
- Score 0–100 (rules in `LOGIC` constant in Code.js).
- Trade plan (`buildEntryPlan_`): SL = furthest of 10-bar swing, ATR × 1.5, 1.5 % min, capped at 4 %; TP1/TP2 = 1.5R / 2.5R. Qty/margin from Settings "Capital (USDT)", "Risk per trade %" (1), "Leverage".
- Already built: Backtest (latest 5,000 closed candles per crypto symbol, fees, "Sample OK" ≥ 30 trades), SL-variant test, System Trades (paper forward-test journal), My Trades (real, via doPost), Reports (month / quarter / all-time), Audit Log + SHA-256 record hash, Telegram alerts, News tab, nightly Drive backup, Supabase sync.

## How the dashboard gets data
- Browser → Apps Script web app `/exec?key=…` (read-only JSON views: snapshot, journal, my_trades, reports, backtest) and `doPost` (open/close/update My Trades only).
- Deployment rule: never create a new deployment; redeploy the SAME id so the /exec URL never changes.
- No Supabase key or sheet link in the browser.

## day-trader-skill (vendor/day-trader-skill, commit 3d0f4ef, MIT)
- 11 stdlib-Python skills; original test suite: **315 tests, all OK** (Python 3.11.9, 2026-12-13).
- Built for **US stocks, NYSE session, long-only, intraday**: Time Machine resamples 78 five-minute NYSE bars per session; Exit = opening-range midpoint; Risk blocks crypto and shorts by default; Budget = whole shares; Broker = Alpaca tickets.
- So for 24/7 crypto, SELL signals, forex and NSE, its logic cannot be called as-is — only its methods (Monte-Carlo resampling, plain verdicts, risk checklist) can be re-implemented on TradeRiDE's own rules.
