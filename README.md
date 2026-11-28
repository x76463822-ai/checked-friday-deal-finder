# checked-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/x76463822-ai/checked-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/x76463822-ai/checked-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Checked Friday — a static site that lists 48 real Black Friday deals, each with its store, sale price, usual price, discount, an honest verdict on whether it is really a deal, and the source and time its price was checked.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

## What it does

- **Deal grid** — 48 deals in 7 categories across 6 stores. Every card shows the product, store, sale price, usual price, discount badge, verdict badge, check time, deal end date, and a link to the store.
- **Search and filters** — search by product or store; filter by category, store, and discount band (50%+ / 40–49% / 20–39%); a toggle for NEW LOW deals only; sort by biggest discount, most money saved, lowest price, or latest check.
- **Deal pages** — hash routes (`#/deal/<id>`) with the full price story, why the verdict says what it says, and the same product compared across every store that carries it (AirPods Pro 3 at 4 stores, Dyson V9 at 3, Beats Studio Pro at 2, DualSense at 2).
- **Honest verdicts** — NEW LOW (lowest price ever recorded), STRONG (40%+ off or $100+ saved), SOLID (20–39% off), ROUTINE (under 20% off). Two ROUTINE deals are kept on purpose: a small cut is still shown, and labelled as one.

## Where the prices come from

Every price was read on Nov 28, 2026 (09:30 CST) from the deals source named on each deal — The Shortcut, TradingView / Benzinga, Hunt4Freebies, 9to5Google, Amazon's Black Friday roundup, and others. Each deal page names its source. "Was" is the usual/list price the source states. Prices are the store's own and can change — always check the store page before you buy.

No build step, no framework, no network requests: every script, stylesheet, and piece of content is a file under `app/`. Store links are plain `<a href>` links to the store's own search for the product.

## Layout

```
app/
  index.html   page shell: header, footer, app mount
  main.js      entry point: hash routing, filter controls
  data.js      the 48 deals, verdicts, check time
  filters.js   search, filter and sort (pure functions)
  views.js     list page, deal cards, deal page HTML
  style.css    deep green + amber design
main.ts        copies app/ + screenshots/ to /output, writes dossier.json
serve.ts       development static server
screenshots/  renders of the site (see shots.json)
```

## License

MIT — see LICENSE.

---

<sub>Entered on [make.fun](https://make.fun/?ref=t37mgx7d&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
