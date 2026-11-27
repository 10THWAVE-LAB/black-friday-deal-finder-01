// HTML for the finder, built from the deal data. Every value is escaped
// before it goes into the page. A deal card shows everything a shopper needs
// at a glance: product, store, sale price, usual price, discount, verdict
// with its evidence, the store link, and when the price was checked.

import { CHECKED_LABEL } from "./deals.js";
import { discountPct, savedAmount } from "./filters.js";
import { verdictClass, verdictNote } from "./verdict.js";
import { isBestPrice, priceGap, compareGroup } from "./compare.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export function card(d, best, saved) {
  const pct = discountPct(d);
  const bestTag = isBestPrice(d, best)
    ? `<span class="best">Best price</span>`
    : `<span class="gap">+$${priceGap(d, best).toFixed(2)} vs best</span>`;
  const heart = saved.includes(d.id) ? "Saved ★" : "Save ☆";
  return `<article class="card">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="pct">${pct}% off</span></p>
  <p class="saved">You save ${usd(savedAmount(d))} · ends ${escape(d.ends)}</p>
  <p class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)} — ${escape(d.reason)}</p>
  <p class="meta">Checked ${escape(CHECKED_LABEL)} · ${escape(d.source)}</p>
  <p class="actions"><a class="buy" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} →</a>
  <button type="button" data-save="${escape(d.id)}">${heart}</button></p>
  <p class="bestline">${bestTag}</p>
</article>`;
}

export function rows(shown, best, saved) {
  if (shown.length === 0) {
    return `<p class="empty">No deal matches. Try clearing a filter — every deal on this page is a real one, checked Nov 28, 2026.</p>`;
  }
  return shown.map((d) => card(d, best, saved)).join("");
}

export function detail(d, all, best, saved) {
  const pct = discountPct(d);
  const group = compareGroup(all, d.productKey);
  const compare = group.length > 1
    ? `<section class="compare"><h2>Same product, other stores</h2><ul>${group
        .map((g) => `<li>${escape(g.store)} — <strong>${usd(g.price)}</strong>${g === d ? " (this one)" : ""}${isBestPrice(g, best) ? " · best price" : ""}</li>`)
        .join("")}</ul></section>`
    : `<section class="compare"><h2>Same product, other stores</h2><p>No other store in this finder lists this exact product — this is the only price we checked.</p></section>`;
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <span class="pct">${pct}% off</span></p>
  <p class="saved">You save ${usd(savedAmount(d))} · sale ends ${escape(d.ends)}</p>
  <p class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)} — ${escape(d.reason)}</p>
  <p class="verdict-meaning">${escape(verdictNote(d.verdict))}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Checked</dt><dd>${escape(CHECKED_LABEL)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="actions"><a class="buy" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} →</a>
  <button type="button" data-save="${escape(d.id)}">${saved.includes(d.id) ? "Saved ★" : "Save ☆"}</button></p>
</article>
${compare}
<p class="note">Prices change fast on Black Friday. The store page is the final word — if it shows a different price, the deal has moved.</p>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
