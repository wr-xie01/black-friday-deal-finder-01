# Bargain Beacon — Black Friday 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/wr-xie01/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/wr-xie01/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday and Cyber Monday deal finder with 47 deals, every one of
them found and checked on 28 November 2026. Each deal shows its product,
its store, a link to the product at that store, its sale price, its usual
price, its discount, when its price was checked and where it was read —
plus an honest verdict on whether it is really a deal.

## What it does

- **Search and filters that work:** search by product, store or category;
  filter by category, store and minimum discount; sort by biggest
  discount, biggest saving, or price.
- **A "really a deal" signal on every deal:** a lowest-ever price named
  by a price-tracking source, a deep cut, a strong deal, a decent deal,
  or a routine sale — judged on the discount and the evidence, not on
  the store's own hype.
- **Same product, several stores:** where one product is on sale at more
  than one store, its detail page compares the stores side by side.
- **Phone layout:** the same finder, reflowed, at a phone's size.

## How the deals were checked

Every price was read on 28 November 2026 at the store itself or in a
deals source that names the store. The usual price is the store's list
price; the discount is computed from the two prices. A deal is listed
only when both prices could be verified — nothing is guessed. Prices
can move; the store link is the final word.

## How it is built

Plain static files under `app/` — no framework, no build step, no
network at run time. `main.ts` (Node 22, standard library only) copies
`app/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` (default `/output`)
and writes `dossier.json` with the vendored make.fun library.

Run it:

```sh
node serve.ts
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Then open http://localhost:8080.
