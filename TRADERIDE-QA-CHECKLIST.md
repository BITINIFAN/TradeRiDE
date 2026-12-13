# TradeRiDE — data accuracy audit (senior developer checklist)

Goal: no buyer should ever see a wrong or mismatched number. Run this before every release and before any marketing.

## Found on 2026-12-09

| # | Issue | Status |
|---|---|---|
| 1 | Dashboard showed Binance GBPUSDT 1.18 / AUDUSDT 0.725 (dead pairs, 1 trade/24h) instead of real GBPUSD 1.30 / AUDUSD 0.659 | FIXED + deployed (forex no longer mapped to Binance) |
| 2 | Sheet XAUUSD = 3801.40 = exactly GC=F (gold futures proxy); real spot/perp ≈ 3781. Label says "Gold Spot" | OPEN — check Source column after next scan; if Binance perp is blocked from Google servers, add another spot source (OKX XAUT/PAXG or Twelve Data key) and label proxies on screen |
| 3 | Forex price precision: EURUSD 1.09, GBPUSD 1.30 (2 decimals) while AUDUSD 0.65920 (5 decimals) | OPEN — forex needs 5 decimals (JPY 3) everywhere: Sheet, cards, ladders, SL/TP |
| 4 | GC=F and XAUUSD both appear as separate rows with identical data = duplicate signal | OPEN — show one gold row; hide proxy duplicate or label it |

## Audit to do (morning of 2026-12-10)

- [ ] Every symbol: Sheet price vs dashboard price vs exchange price within 0.3 %
- [ ] Crypto, Gold, Forex, Stocks never mixed in one list (cards, heatmap, Get Ready, marquee, top setups)
- [ ] Gold & FX tab: dedicated sub-buttons (Gold · Forex), forex pairs with correct precision and source label
- [ ] Market-closed handling for forex on weekends (no fake "Bullish" on stale Friday data)
- [ ] Each card shows data age ("updated 3 min ago") and source; stale > 30 min = grey "stale" badge
- [ ] Entry / SL / TP math uses the same price source as the live dot
- [ ] Positions P&L uses the same live price as the cards
- [ ] Backtest numbers on screen = numbers in Sheet Backtest tab
- [ ] Mobile 375 px: no cut text, no horizontal scroll
- [ ] Empty states say why (market closed, no setup, not connected) — never a blank box

## Audit run 2026-12-10 (morning)

Reference prices at the time (IST ~09:45): gold spot (gold-api) 3784.17 · Binance XAUUSDT perp 3790.52 (+0.17 %) · COMEX GC=F 3804.60 (+0.54 %) · PAXG 3762.98 (-0.56 %) · XAUT 3767 (-0.45 %). Forex (Yahoo / ECB): EURUSD 1.0886, GBPUSD 1.3038, AUDUSD 0.6592, USDJPY 161.10. Live Sheet not read (Chrome extension not connected).

| # | Finding | Fix |
|---|---|---|
| 5 | Root cause of #2: Code.js tries fapi.binance.com from Google's servers (US). Binance futures blocks US IPs (HTTP 451), Yahoo XAUUSD=X returns no data, no Twelve Data key, so the chain falls to GC=F. | Needs a gold spot candle feed reachable from Google: Twelve Data free key (XAU/USD). Confirm by the XAUUSD row's Source column. Code.js change, owner OK needed. |
| 6 | MISMATCH: dashboard gave XAUUSD and GC=F rows the perp live price (3790) while their Entry/SL/TP came from GC=F (3801). The ladder and P&L compared two instruments. | LIVE on Netlify 2026-12-10: perp live price only when the row itself came from Binance Futures; otherwise the card says "Scanner price · source". |
| 7 | Precision: one rule (>=1 → 2 decimals) across Sheet, dashboard, Telegram, channel. | LIVE on Netlify 2026-12-10: priceDp() → >=100:2, >=10:3, >=0.1:4, >=0.01:5, else 6/8. Code.js same rule pending push. |
| 8 | Duplicate GC=F / SI=F rows beside XAUUSD / XAGUSD. | LIVE on Netlify 2026-12-10: proxy row hidden when the spot row exists. Code.js watchlist still lists GC=F. |
| 9 | Top marquee mixes BTC, ETH, SOL, XAUUSD, NIFTY in one strip. | Open: owner decision (keep as market overview, or crypto-only on the Crypto tab). |
| 10 | PAXG (gold token) is treated as crypto for live prices but sits in the Gold group. | OK as is: PAXG is not shown as gold spot; label it "Gold token". |

### Update 2026-12-10 (owner screenshot of Sheet)
- #5 theory was WRONG: Sheet XAUUSD now 3790.30 (perp scale), GC=F row 3812.50 separate. Binance Futures works from Google; the 3801 seen on 12-09 was from a scan before @9. Twelve Data key NOT needed. #2 = FIXED.
- Still open in Sheet: forex 2 decimals (GBPUSD 1.30, ATOM 1.02) and GC=F row still in watchlist. Code.js push needs owner OK.
