// Search, filter and sort for the deal list. Pure functions: they take the
// deal array and a filter state and return a new array, so the view layer
// only ever renders what these return.

// Discount of a deal as a whole percent, rounded the way the card shows it.
export function discountPercent(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

// Dollars saved on a deal, rounded to the cent (avoids float dust like
// $1,700.0000000000002 showing up in the card).
export function dollarsSaved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// Which discount band a deal falls in: "50+", "40-49", "20-39" or "under20".
export function discountBand(deal) {
  const pct = discountPercent(deal);
  if (pct >= 50) return "50+";
  if (pct >= 40) return "40-49";
  if (pct >= 20) return "20-39";
  return "under20";
}

export const SORTS = {
  discount: "Biggest discount",
  savings: "Most money saved",
  price: "Lowest price",
  newest: "Latest check",
};

export const BANDS = {
  all: "Any discount",
  "50+": "50% off or more",
  "40-49": "40–49% off",
  "20-39": "20–39% off",
};

export function defaultFilters() {
  return {
    query: "",
    category: "all",
    store: "all",
    band: "all",
    newLowOnly: false,
    sort: "discount",
  };
}

// Apply search text, category, store, discount band and the NEW LOW toggle.
export function filterDeals(deals, filters) {
  const q = filters.query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (q !== "") {
      const haystack = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (filters.category !== "all" && deal.category !== filters.category) return false;
    if (filters.store !== "all" && deal.store !== filters.store) return false;
    if (filters.band !== "all" && discountBand(deal) !== filters.band) return false;
    if (filters.newLowOnly && deal.verdict !== "NEW LOW") return false;
    return true;
  });
}

// Order the filtered deals by the chosen sort key. Ties break by discount,
// then by dollars saved, so the order is stable and the best deals stay up.
export function sortDeals(deals, sort) {
  const ranked = [...deals];
  const tiebreak = (a, b) =>
    discountPercent(b) - discountPercent(a) || dollarsSaved(b) - dollarsSaved(a);
  if (sort === "discount") ranked.sort((a, b) => tiebreak(a, b));
  if (sort === "savings") ranked.sort((a, b) => dollarsSaved(b) - dollarsSaved(a) || tiebreak(a, b));
  if (sort === "price") ranked.sort((a, b) => a.price - b.price || tiebreak(a, b));
  if (sort === "newest") ranked.sort((a, b) => b.ends.localeCompare(a.ends) || tiebreak(a, b));
  return ranked;
}

// One call for the list page: filter, then sort.
export function visibleDeals(deals, filters) {
  return sortDeals(filterDeals(deals, filters), filters.sort);
}

// All listings of one product, cheapest first, for the cross-store table.
export function compareAcrossStores(deals, product) {
  return deals
    .filter((deal) => deal.product === product)
    .sort((a, b) => a.price - b.price || a.store.localeCompare(b.store));
}
