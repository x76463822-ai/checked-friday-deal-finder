// HTML for the list page and the deal page, built from the deal data.
// Every value from the data is escaped before it goes into the page.

import { CHECKED_LABEL, VERDICT_TEXT } from "./data.js";
import { BANDS, SORTS, discountPercent, dollarsSaved } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
// Money saved is shown as whole dollars (Save $228, not $228.01); sale and
// usual prices keep their exact values.
const usdWhole = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
const shortDate = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const verdictClass = (verdict) => `badge verdict-${verdict.toLowerCase().replace(" ", "-")}`;

// Urgency label from the deal's end date, relative to today (Nov 28, 2026).
// Display only — no deal data changes. Returns null when a deal has no
// end date, so no label is shown for it.
const TODAY = "2026-11-28";
function endsLabel(ends) {
  if (!ends) return null;
  if (ends === TODAY) return { text: "Ends today", urgent: true };
  if (ends === "2026-11-29") return { text: "Ends tomorrow", urgent: false };
  return { text: `Ends ${shortDate(ends)}`, urgent: false };
}
const endsHtml = (ends) => {
  const label = endsLabel(ends);
  if (!label) return "";
  return label.urgent ? `<span class="ends-today">${escape(label.text)}</span>` : escape(label.text);
};

function option(value, label, selected) {
  return `<option value="${escape(value)}"${selected ? " selected" : ""}>${escape(label)}</option>`;
}

// One deal card: title, store, sale price, usual price, discount badge,
// verdict badge, check time and the store link — everything a shopper
// needs to size up the deal without opening it.
export function dealCard(deal) {
  const pct = discountPercent(deal);
  const saved = dollarsSaved(deal);
  return `<article class="card">
  <div class="card-badges"><span class="${verdictClass(deal.verdict)}">${escape(deal.verdict)}</span><span class="badge discount">−${pct}%</span></div>
  <h3 class="card-title"><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h3>
  <p class="card-store">${escape(deal.store)} · ${escape(deal.category)}</p>
  <p class="card-price"><span class="price">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s></p>
  <p class="card-save">Save ${usdWhole(saved)} (${pct}% off)</p>
  <p class="card-meta">Checked Nov 28, 2026${endsLabel(deal.ends) ? ` · ${endsHtml(deal.ends)}` : ""}</p>
  <a class="card-go" href="${escape(deal.url)}" target="_blank" rel="noopener">Go to store →</a>
</article>`;
}

// Short count line on small phones so it fits on one or two lines
// ("48 deals · Checked Nov 28, 09:30 CST"); the desktop wording stays long.
export function countLabel(shown, total) {
  if (typeof window !== "undefined" && window.matchMedia("(max-width: 480px)").matches) {
    return `${shown} deals · Checked Nov 28, 09:30 CST`;
  }
  return `Showing ${shown} of ${total} deals · ${CHECKED_LABEL}`;
}

function filterBar(filters, categories, stores, total, shown) {
  const categoryOptions = [`<option value="all">All categories</option>`]
    .concat(categories.map((c) => option(c, c, filters.category === c)))
    .join("");
  const storeOptions = [`<option value="all">All stores</option>`]
    .concat(stores.map((s) => option(s, s, filters.store === s)))
    .join("");
  const bandOptions = Object.entries(BANDS)
    .map(([value, label]) => option(value, label, filters.band === value))
    .join("");
  const sortOptions = Object.entries(SORTS)
    .map(([value, label]) => option(value, label, filters.sort === value))
    .join("");
  return `<section class="filters" aria-label="Search and filters">
  <div class="filter-row">
    <label class="filter-search">Search <input id="search" type="search" placeholder="Product or store…" value="${escape(filters.query)}"></label>
    <label>Category <select id="filter-category">${categoryOptions}</select></label>
    <label>Store <select id="filter-store">${storeOptions}</select></label>
    <label>Discount <select id="filter-band">${bandOptions}</select></label>
    <label>Sort by <select id="filter-sort">${sortOptions}</select></label>
    <label class="filter-check"><input id="filter-newlow" type="checkbox"${filters.newLowOnly ? " checked" : ""}> Only NEW LOW</label>
  </div>
  <p class="filter-count" id="result-count">${escape(countLabel(shown, total))}</p>
</section>`;
}

export function listPage(deals, filters, categories, stores, total) {
  const cards = deals.map(dealCard).join("\n");
  const grid = deals.length === 0
    ? `<p class="empty">No deal matches these filters. <a href="#/">Clear the filters</a> to see all ${total} deals.</p>`
    : `<div class="grid">${cards}</div>`;
  return `${filterBar(filters, categories, stores, total, deals.length)}
${grid}`;
}

// The deal page: the full price story, why the verdict says what it says,
// where the price was read, and the same product at every other store.
export function dealPage(deal, siblings) {
  const pct = discountPercent(deal);
  const saved = dollarsSaved(deal);
  const others = siblings.filter((s) => s.id !== deal.id);
  const compareRows = siblings
    .map((s) => {
      const best = s.price === Math.min(...siblings.map((x) => x.price));
      return `<tr${s.id === deal.id ? ' class="current-row"' : ""}>
  <td>${escape(s.store)}</td>
  <td class="num">${usd(s.price)}</td>
  <td class="num"><s>${usd(s.was)}</s></td>
  <td class="num">−${discountPercent(s)}%</td>
  <td>${best ? '<span class="badge best">Best price</span>' : ""}</td>
  <td><a href="${escape(s.url)}" target="_blank" rel="noopener">Go to store →</a></td>
</tr>`;
    })
    .join("\n");
  const compare = siblings.length > 1
    ? `<section class="compare">
  <h2>Same product at other stores</h2>
  <table>
    <thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th></th><th></th></tr></thead>
    <tbody>${compareRows}</tbody>
  </table>
  <p class="compare-note">${siblings.length} stores carry this product. Prices checked Nov 28, 2026.</p>
</section>`
    : "";
  const otherDeals = others.length > 0
    ? `<p class="deal-note">Also listed at ${others.map((s) => escape(s.store)).join(", ")} — see the comparison above.</p>`
    : "";
  const ends = endsLabel(deal.ends);
  const endsFact = !ends
    ? "—"
    : ends.urgent
      ? `<span class="ends-today">${escape(ends.text)}</span> — ${shortDate(deal.ends)}, 2026`
      : ends.text === "Ends tomorrow"
        ? `${escape(ends.text)} — ${shortDate(deal.ends)}, 2026`
        : `${escape(ends.text)}, 2026`;
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="detail">
  <div class="card-badges"><span class="${verdictClass(deal.verdict)}">${escape(deal.verdict)}</span><span class="badge discount">−${pct}%</span></div>
  <h1>${escape(deal.title)}</h1>
  <p class="detail-store">${escape(deal.store)} · ${escape(deal.category)}</p>
  <p class="detail-price"><span class="price">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="detail-save">Save ${usdWhole(saved)}</span></p>
  ${compare}
  <p class="verdict-why"><strong>Why ${escape(deal.verdict)}:</strong> ${escape(deal.verdictWhy)}</p>
  <p class="verdict-def">${escape(VERDICT_TEXT[deal.verdict])}</p>
  ${otherDeals}
  <dl class="facts">
    <dt>Price checked</dt><dd>${escape(CHECKED_LABEL)}</dd>
    <dt>Price read in</dt><dd>${escape(deal.source)}</dd>
    <dt>Deal ends</dt><dd>${endsFact}</dd>
  </dl>
  <p><a class="card-go big-go" href="${escape(deal.url)}" target="_blank" rel="noopener">Go to ${escape(deal.store)} →</a></p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
