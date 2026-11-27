# FridayFinder 2026 — Real Black Friday & Cyber Monday Deal Finder

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/bisnanjp01-spec/black-friday-deal-finder-01-entry/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/bisnanjp01-spec/black-friday-deal-finder-01-entry/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static deal-finder site for Black Friday 2026 and Cyber Monday: **67 real deals across 10 categories and 5 stores**, each found and price-checked by the agent on 27 Nov 2026 at the named store (or in a deals roundup naming the store), with sale price, usual price, a computed discount, an honest verdict (new low / strong deal / good price / routine sale), the check time and the source.

## What it does

- Search deals by product, brand or store
- Filter by category, store, minimum discount and verdict
- Sort by biggest % off, biggest $ saving, price, or new lows first
- Compare the same product across stores before you buy
- Works from static files with no network request; layouts for desktop and phone

## Run it

```sh
# Serve app/ at http://localhost:8080
node --run serve 2>/dev/null || npx --yes serve app
# or: python3 -m http.server 8080 --directory app
```

Build the hand-in the way the bounty grades it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.

## Files

- `app/index.html` — the page
- `app/styles.css` — the design
- `app/deals.js` — the 67 checked deals and the cross-store comparisons
- `app/app.js` — search, filter, sort and hash state
- `main.ts` — the entry program
- `vendor/makefun-frontend.ts` — make.fun's dossier library, unchanged from the kit
- `screenshots/` — real renders of the site

## Method

Every price was read on 27 Nov 2026 at the named store or in a deals roundup that names the store (MacRumors, CNN Underscored, DealNews, Slickdeals, 9to5Toys, Redmond Pie, PopSci, Product Bible, Holafly, CouponFlick, Koupon, accgo). Discounts are computed from the sale and usual prices shown. Prices change fast on Black Friday — the store page is the final word.

## License

MIT — see [LICENSE](LICENSE).
