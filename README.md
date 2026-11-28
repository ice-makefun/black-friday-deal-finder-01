# Bargain Bell — Black Friday Deal Finder 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/ice-makefun/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/ice-makefun/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Bargain Bell is a static Black Friday and Cyber Monday deal finder: 36 deals, each checked at its store on 28 Nov 2026, searchable and filterable by category, store, verdict and discount, with a page for every deal. Every deal shows its product, store, sale price, usual price, discount, store link, check time and source — plus an honest verdict on whether it is really a deal.

## The verdicts

- **TRUE LOW** — an all-time low price (8 deals, including AirPods Pro 3 at $149 and AirTag 2 at $18).
- **STRONG DEAL** — a genuine, deep cut (22 deals, including the Ring bundle at 67% off).
- **ROUTINE SALE** — a real discount, but one that comes around often (6 deals, kept on the page on purpose: a finder that hides its weak deals is not honest).

Where the "usual price" is the maker's list price rather than a recent street price (LG C6, Dyson V9), the site says so on the deal instead of presenting the saving as a street saving. Deals that need a promo code show the code (Ouai shampoo: `OUAIWC`).

## How to run

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The site is plain static files under `app/` — no build step, no network requests, system fonts only. It works the same on a phone.

## How it is built

- `app/data.js` — the 36 deals, one line each, with price, usual price, store link, check time, source, verdict and evidence.
- `app/main.js` — routing (`#/` list, `#/deal/<id>` detail) and the search, filter and sort state, which lives in the hash so a filtered view has a shareable address.
- `app/views.js` — the list page, the deal page and the deal card; every discount is computed from the deal's two prices.
- `app/index.html`, `app/style.css` — the page shell and the paper-and-ink design.
- `main.ts` — the hand-in program (Node 22, standard library only): copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `shots.json` — which views the screenshots in `screenshots/` were taken of.

## Screenshots

The four screenshots in `screenshots/` are real renders of this site in a headless browser: the deal list on desktop, one deal's page, the list on a phone (390×844), and the list filtered to true lows only.
