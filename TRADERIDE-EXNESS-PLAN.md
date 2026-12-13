# TradeRiDE: Exness gold trading from the dashboard (plan, 2026-12-10)

Owner decision 2026-12-10: build it as a "trade & analyse tool" with Terms & Conditions. Each user connects their own Exness account at their own responsibility.

## What the Exness Trader API gives (from exness-api.com docs, v1.0.2)
- Auth: Ed25519 signature on every request. Headers: EXN-API-KEY, EXN-TIMESTAMP, EXN-DATA (base64url JSON), EXN-SIGN, EXN-SIGN-VERSION=1, EXN-IDEMPOTENCY-KEY.
- A user can register **their own Ed25519 public key** in Key Management. The private key never has to leave their device.
- Host: Gateway host from Key Management → GET /v1/trading/access-point?account_id= → access_point (cache it).
- Open position: POST /v1/trading/accounts/{id}/positions {"instrument":"XAUUSD","side":"buy","volume":"0.01"}. The result is asynchronous (operation_id, then a transaction event).
- Live: WebSocket /v1/server-events/accounts/{id}/ws/ticks and /ws/events (transactions, account_state).
- Candles: GET /v1/market-data/accounts/{id}/candles (M1…H1+).
- Limits per key: GET /v1/configuration/accounts/{id}/limits. Do not hardcode.
- Needs Full KYC. "Full access" key = exactly 1 trading account. Demo support: not stated.
- Still to read: SL/TP fields, close/modify endpoints, instrument list (OpenAPI YAML /openapi/trading.public.yaml).

## Design (safest)
1. **Private key lives only in the user's browser.**
   - The dashboard generates an Ed25519 key with WebCrypto as **non-extractable**, stored in IndexedDB.
   - The user copies only the PUBLIC key into Exness Key Management.
   - No one, including us and our server, can read the private key.
2. **Relay (Netlify Function, free tier).**
   - Browsers cannot set the EXN-* headers on a WebSocket, and CORS is unknown.
   - The browser signs the request; the relay only forwards it to Exness. The relay stores nothing and logs no headers.
3. **Live data: REST polling through the relay** at the per-key limit.
   - Positions, account state and price every 2–3 s while the page is open.
   - P&L uses the **Exness price**, not Binance, so it never mismatches the user's own Exness app.
4. **Trade ticket on the gold page:** Buy/Sell, lot size, SL, TP, with "Confirm" each time.
   - The user presses every order. No auto-trading.
5. **Positions page:** live P&L, SL/TP, modify SL/TP, Close button. Close-all is not included in v1.
6. **Terms & Conditions + risk acceptance** checkbox before connecting. Kept in the Audit Log with time.
7. **Kill switch:** "Disconnect" deletes the browser key. The user can also revoke the key in Exness.

## Steps
- [ ] A. Owner: open Exness Key Management → screenshot of the create-key form (no keys). Check: own public key option? Expiry / IP fields? Demo account?
- [ ] B. Read the OpenAPI YAML for exact SL/TP / close / modify fields.
- [ ] C. Build: key generation + signer in the browser, Netlify relay, discovery, account state.
- [ ] D. Read-only test on the owner's account (balance, positions, XAUUSD price vs Exness app).
- [ ] E. Ticket and close on demo (or 0.01 lot real if no demo), owner presses.
- [ ] F. T&C page, then release to users.
