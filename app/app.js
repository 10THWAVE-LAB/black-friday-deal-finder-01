// Friday Verdict: boot, state and routing. The list lives at #/ and one
// deal at #/deal/<id>. Filters travel in the hash too, so a link like
// #/?q=airpods&store=Amazon opens the finder already filtered — that is
// how the screenshots show search and filters working.
//
//   #/                                the full list, best discounts first
//   #/deal/<id>                       one deal, with its store comparison
//   #/?q=tv&cat=TVs&store=Best+Buy&min=40&verdict=NEW+LOW&sort=saved
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES, CHECKED_LABEL } from "./deals.js";
import { applyFilters, applySort } from "./filters.js";
import { bestPrices } from "./compare.js";
import { loadSaved, toggleSaved } from "./storage.js";
import { rows, detail, missing } from "./views.js";

const app = document.getElementById("app");
const best = bestPrices(deals);
let saved = loadSaved();

const state = { q: "", category: "All", store: "All", minDiscount: 0, verdict: "All", sort: "discount" };

function readHash() {
  const raw = location.hash.replace(/^#\//, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query || "");
  state.q = params.get("q") || "";
  state.category = params.get("cat") || "All";
  state.store = params.get("store") || "All";
  state.minDiscount = Number(params.get("min")) || 0;
  state.verdict = params.get("verdict") || "All";
  state.sort = params.get("sort") || "discount";
  return path;
}

function writeHash() {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.verdict !== "All") params.set("verdict", state.verdict);
  if (state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", "#/" + (query ? `?${query}` : ""));
}

function options(values, current) {
  return values.map((v) => `<option value="${v}"${v === current ? " selected" : ""}>${v}</option>`).join("");
}

function listPage() {
  const filtered = applyFilters(deals, state);
  const shown = applySort(filtered, state.sort);
  const lowCount = deals.filter((d) => d.verdict === "NEW LOW").length;
  const topSaving = Math.max(...deals.map((d) => d.was - d.price));
  app.innerHTML = `
<section class="hero">
  <h1>Friday Verdict</h1>
  <p class="tagline">Real Black Friday deals, checked by hand — with an honest verdict on each one.</p>
  <p class="stats"><strong>${deals.length} deals</strong> · ${lowCount} new lows · biggest saving $${topSaving.toLocaleString("en-US")} · checked ${CHECKED_LABEL}</p>
  <p class="method">Every price was read Nov 28, 2026 at a named store or in a deals source that names the store. A store link opens that store's search for the exact product. Prices move — the store page is the final word.</p>
</section>
<section class="controls" aria-label="Find a deal">
  <label>Search <input id="q" type="search" value="${state.q.replace(/"/g, "&quot;")}" placeholder="Try airpods, OLED, LEGO…"></label>
  <label>Category <select id="cat"><option>All</option>${options(CATEGORIES, state.category)}</select></label>
  <label>Store <select id="store"><option>All</option>${options(STORES, state.store)}</select></label>
  <label>At least <select id="min">
    <option value="0"${state.minDiscount === 0 ? " selected" : ""}>Any discount</option>
    <option value="25"${state.minDiscount === 25 ? " selected" : ""}>25% off</option>
    <option value="40"${state.minDiscount === 40 ? " selected" : ""}>40% off</option>
    <option value="50"${state.minDiscount === 50 ? " selected" : ""}>50% off</option>
  </select></label>
  <label>Verdict <select id="verdict"><option>All</option><option${state.verdict === "NEW LOW" ? " selected" : ""}>NEW LOW</option><option${state.verdict === "STRONG DEAL" ? " selected" : ""}>STRONG DEAL</option><option${state.verdict === "ROUTINE" ? " selected" : ""}>ROUTINE</option></select></label>
  <label>Sort <select id="sort">
    <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest % off</option>
    <option value="saved"${state.sort === "saved" ? " selected" : ""}>Most $ saved</option>
    <option value="price-low"${state.sort === "price-low" ? " selected" : ""}>Price: low to high</option>
    <option value="price-high"${state.sort === "price-high" ? " selected" : ""}>Price: high to low</option>
  </select></label>
</section>
<p class="count">Showing <strong>${shown.length}</strong> of ${deals.length} deals${saved.length ? ` · ${saved.length} saved` : ""}</p>
<div class="grid">${rows(shown, best, saved)}</div>
<footer class="foot">
  <p>Sources: 9to5Toys, TradingView / Benzinga, TechResearchOnline, FINCHANNEL, AppleInsider, MacRumors, ProductBible, Target and Best Buy Black Friday ads, ClarkDeals, DealNews. All prices checked ${CHECKED_LABEL}. Cyber Monday is Nov 30.</p>
  <p>Friday Verdict is an independent finder. It is not Amazon, Best Buy, Walmart or Target, and it copies none of their text or images.</p>
</footer>`;

  const q = app.querySelector("#q");
  q.addEventListener("input", () => { state.q = q.value; writeHash(); rerenderGrid(); });
  app.querySelector("#cat").addEventListener("change", (e) => { state.category = e.target.value; writeHash(); rerenderGrid(); });
  app.querySelector("#store").addEventListener("change", (e) => { state.store = e.target.value; writeHash(); rerenderGrid(); });
  app.querySelector("#min").addEventListener("change", (e) => { state.minDiscount = Number(e.target.value); writeHash(); rerenderGrid(); });
  app.querySelector("#verdict").addEventListener("change", (e) => { state.verdict = e.target.value; writeHash(); rerenderGrid(); });
  app.querySelector("#sort").addEventListener("change", (e) => { state.sort = e.target.value; writeHash(); rerenderGrid(); });
  bindSaveButtons();
}

function rerenderGrid() {
  const filtered = applyFilters(deals, state);
  const shown = applySort(filtered, state.sort);
  const grid = app.querySelector(".grid");
  const count = app.querySelector(".count");
  if (grid) grid.innerHTML = rows(shown, best, saved);
  if (count) count.innerHTML = `Showing <strong>${shown.length}</strong> of ${deals.length} deals${saved.length ? ` · ${saved.length} saved` : ""}`;
  bindSaveButtons();
}

function bindSaveButtons() {
  app.querySelectorAll("[data-save]").forEach((btn) => {
    btn.addEventListener("click", () => {
      // Update the button in place instead of re-rendering the page, so
      // saving a deal never loses the shopper's scroll position or filters.
      saved = toggleSaved(saved, btn.dataset.save);
      btn.textContent = saved.includes(btn.dataset.save) ? "Saved ★" : "Save ☆";
      const count = app.querySelector(".count");
      if (count) {
        const shown = applySort(applyFilters(deals, state), state.sort).length;
        count.innerHTML = `Showing <strong>${shown}</strong> of ${deals.length} deals${saved.length ? ` · ${saved.length} saved` : ""}`;
      }
    });
  });
}

function render() {
  window.__shotReady = false;
  const path = readHash();
  const match = path.match(/^deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Friday Verdict`;
    app.innerHTML = found ? detail(found, deals, best, saved) : missing();
    bindSaveButtons();
  } else {
    document.title = "Friday Verdict — Real Black Friday Deals, Checked Today";
    listPage();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
