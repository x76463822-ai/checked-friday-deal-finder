// Entry point: hash routing and the filter controls.
//
//   #/              the deal list, with search and filters
//   #/deal/<id>     one deal, with the same product at other stores
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, DEALS, STORES } from "./data.js";
import { defaultFilters, visibleDeals, compareAcrossStores } from "./filters.js";
import { dealPage, listPage, missingPage, countLabel } from "./views.js";

const app = document.getElementById("app");
const filters = defaultFilters();

// Re-applies the short/long count wording when the viewport crosses the
// 480px breakpoint (bound once; renderList runs on every navigation).
let countResizeBound = false;
function refreshCount() {
  const count = document.getElementById("result-count");
  if (count) count.textContent = countLabel(visibleDeals(DEALS, filters).length, DEALS.length);
}

function renderList() {
  const shown = visibleDeals(DEALS, filters);
  document.title = "Checked Friday — Black Friday deal finder";
  app.innerHTML = listPage(shown, filters, CATEGORIES, STORES, DEALS.length);
  const search = document.getElementById("search");
  const category = document.getElementById("filter-category");
  const store = document.getElementById("filter-store");
  const band = document.getElementById("filter-band");
  const sort = document.getElementById("filter-sort");
  const newLow = document.getElementById("filter-newlow");
  const count = document.getElementById("result-count");
  const rerender = () => {
    const updated = visibleDeals(DEALS, filters);
    const grid = app.querySelector(".grid");
    const empty = app.querySelector(".empty");
    if (updated.length === 0) {
      if (grid) grid.outerHTML = `<p class="empty">No deal matches these filters. <a href="#/">Clear the filters</a> to see all ${DEALS.length} deals.</p>`;
    } else if (grid) {
      // Re-render only the grid; the controls keep focus while typing.
      const fresh = document.createElement("div");
      fresh.innerHTML = listPage(updated, filters, CATEGORIES, STORES, DEALS.length);
      grid.replaceWith(fresh.querySelector(".grid"));
    } else if (empty) {
      const fresh = document.createElement("div");
      fresh.innerHTML = listPage(updated, filters, CATEGORIES, STORES, DEALS.length);
      empty.replaceWith(fresh.querySelector(".grid"));
    }
    count.textContent = countLabel(updated.length, DEALS.length);
  };
  if (!countResizeBound) {
    window.addEventListener("resize", refreshCount);
    countResizeBound = true;
  }
  search.addEventListener("input", () => {
    filters.query = search.value;
    rerender();
  });
  category.addEventListener("change", () => {
    filters.category = category.value;
    rerender();
  });
  store.addEventListener("change", () => {
    filters.store = store.value;
    rerender();
  });
  band.addEventListener("change", () => {
    filters.band = band.value;
    rerender();
  });
  sort.addEventListener("change", () => {
    filters.sort = sort.value;
    rerender();
  });
  newLow.addEventListener("change", () => {
    filters.newLowOnly = newLow.checked;
    rerender();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = DEALS.find((d) => d.id === decodeURIComponent(match[1]));
    if (found) {
      document.title = `${found.title} — ${found.store} ${found.price} | Checked Friday`;
      app.innerHTML = dealPage(found, compareAcrossStores(DEALS, found.product));
    } else {
      document.title = "Deal not found | Checked Friday";
      app.innerHTML = missingPage();
    }
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
