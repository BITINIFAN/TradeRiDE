# TradeRiDE — Smart Market Scanner (private)

Owner: K S Rana. This repository is **private**. Never make it public.

## What is here
| Folder / file | What it is |
|---|---|
| `apps-script-live/` | Live Google Apps Script scanner (clasp). See `apps-script-live/TRADERIDE-HANDOFF.md`. |
| `dashboard.html` | Dashboard source. Copy to `netlify-project/public/index.html` to deploy. |
| `netlify-project/` | Netlify deploy folder (https://traderide-dashboard.netlify.app). |
| `supabase/` | Database schema and checks. |
| `vendor/day-trader-skill/` | Third-party skill pack (git submodule, untouched). |
| `tools/` | Secret guard (blocks keys/tokens from being committed or pushed). |
| `PROJECT_NOTES.md` | How the scanner, data and dashboard fit together. |

## First time after cloning
```
git submodule update --init
sh tools/install-hooks.sh
```

## Secrets
API keys, the Supabase service key and the Telegram token live ONLY in the Sheet's Settings tab /
Apps Script Script Properties. Never in code, docs, the dashboard, `.env` files in Git, or chat.
`.gitignore` + the pre-commit / pre-push hooks enforce this.

## Attribution
This project includes **day-trader-skill** by Jake Schincariol
(https://github.com/Jakeschincariol/day-trader-skill), MIT License — see
`vendor/day-trader-skill/LICENSE`.

## TODO before selling access
Market data from Yahoo Finance and other free endpoints is for personal testing only.
Switch to a commercially licensed data feed before selling access.
