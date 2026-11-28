// Page markup for the deal finder: the list view, one deal's page, and the
// card each deal gets. All numbers on a card are computed from the deal's own
// price and usual price, so the discount shown always matches the two prices.

import { categories, stores, verdicts } from "./data.js";

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "").replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1,");
}

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return deal.was - deal.price;
}

export function verdictClass(verdict) {
  if (verdict === "TRUE LOW") return "verdict-low";
  if (verdict === "STRONG DEAL") return "verdict-strong";
  return "verdict-routine";
}

export function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  const day = d.getUTCDate();
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()];
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${day} ${month} 2026, ${hh}:${mm} UTC`;
}

function codeChip(deal) {
  if (!deal.code) return "";
  return `<p class="code">Code at checkout: <strong>${esc(deal.code)}</strong></p>`;
}

function listFlag(deal) {
  if (!deal.list) return "";
  return `<p class="list-note">Usual price shown is the maker's list price, not a recent street price.</p>`;
}

function metaLine(deal) {
  return `<p class="meta">Checked ${checkedLabel(deal.checked)} &middot; Source: ${esc(deal.source)}</p>`;
}

export function dealCard(deal) {
  return `<article class="card" data-id="${deal.id}">
    <p class="card-top"><span class="store">${esc(deal.store)}</span><span class="cat">${esc(deal.category)}</span><span class="verdict ${verdictClass(deal.verdict)}">${esc(deal.verdict)}</span></p>
    <h3><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
    <p class="prices"><span class="now">${money(deal.price)}</span> <s class="was">${money(deal.was)}</s> <span class="off">-${discountPct(deal)}%</span></p>
    <p class="save">You save ${money(saved(deal))}</p>
    <p class="evidence">${esc(deal.evidence)}</p>
    ${codeChip(deal)}
    ${listFlag(deal)}
    ${metaLine(deal)}
    <p class="buy"><a class="buy-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &rarr;</a></p>
  </article>`;
}

export function summaryStrip(all) {
  const totalSaved = all.reduce((sum, d) => sum + saved(d), 0);
  const trueLows = all.filter((d) => d.verdict === "TRUE LOW").length;
  const biggest = all.reduce((best, d) => (discountPct(d) > discountPct(best) ? d : best), all[0]);
  return `<section class="stats" aria-label="Sale summary">
    <div class="stat"><span class="stat-num">${all.length}</span><span class="stat-label">deals checked</span></div>
    <div class="stat"><span class="stat-num">${money(totalSaved)}</span><span class="stat-label">total saving if you bought them all</span></div>
    <div class="stat"><span class="stat-num">${trueLows}</span><span class="stat-label">true all-time lows</span></div>
    <div class="stat"><span class="stat-num">-${discountPct(biggest)}%</span><span class="stat-label">biggest cut: ${esc(biggest.title)}</span></div>
  </section>`;
}

function option(value, current, label) {
  return `<option value="${esc(value)}"${value === current ? " selected" : ""}>${esc(label)}</option>`;
}

export function controlsBar(state, counts) {
  return `<form class="controls" id="controls" action="#/" onsubmit="return false">
    <label class="search-label">Search <input id="q" type="search" placeholder="Search a product or brand&hellip;" value="${esc(state.q)}" autocomplete="off"></label>
    <label>Category <select id="category">
      ${option("", state.category, "All categories")}
      ${categoriesOptions(state.category)}
    </select></label>
    <label>Store <select id="store">
      ${option("", state.store, "All stores")}
      ${storesOptions(state.store)}
    </select></label>
    <label>Verdict <select id="verdict">
      ${option("", state.verdict, "Any verdict")}
      ${verdictOptions(state.verdict)}
    </select></label>
    <label>Min. discount <select id="mindisc">
      ${option("0", state.mindisc, "Any discount")}
      ${option("20", state.mindisc, "20% off or more")}
      ${option("30", state.mindisc, "30% off or more")}
      ${option("40", state.mindisc, "40% off or more")}
      ${option("50", state.mindisc, "50% off or more")}
    </select></label>
    <label>Sort <select id="sort">
      ${option("best", state.sort, "Best deals first")}
      ${option("saving", state.sort, "Biggest saving ($)")}
      ${option("pct", state.sort, "Highest discount %")}
      ${option("low", state.sort, "Lowest price")}
      ${option("high", state.sort, "Highest price")}
    </select></label>
    <p class="count" id="count">${counts.shown} of ${counts.total} deals</p>
  </form>`;
}

function categoriesOptions(current) {
  return categories.map((c) => option(c, current, c)).join("");
}

function storesOptions(current) {
  return stores.map((s) => option(s, current, s)).join("");
}

function verdictOptions(current) {
  return verdicts.map((v) => option(v, current, v)).join("");
}

export function listPage(shown, state, all) {
  const counts = { shown: shown.length, total: all.length };
  const cards = shown.length
    ? shown.map(dealCard).join("\n")
    : `<p class="empty">No deals match those filters. <a href="#/">Clear the filters</a> to see all ${all.length} deals.</p>`;
  return `${summaryStrip(all)}
  ${controlsBar(state, counts)}
  <section class="grid" aria-live="polite">${cards}</section>
  <p class="note">Every price was read at the named store or in the named source on 28 Nov 2026. Prices move during Black Friday weekend: the store's page is the final word.</p>`;
}

export function dealPage(deal, related) {
  const others = related.length
    ? `<section class="related"><h2>More ${esc(deal.category)} deals</h2><div class="grid">${related.map(dealCard).join("\n")}</div></section>`
    : "";
  return `<p class="back"><a href="#/">&larr; All ${esc(deal.category)} deals</a> &middot; <a href="#/">All deals</a></p>
  <article class="detail">
    <p class="card-top"><span class="store">${esc(deal.store)}</span><span class="cat">${esc(deal.category)}</span><span class="verdict ${verdictClass(deal.verdict)}">${esc(deal.verdict)}</span></p>
    <h2>${esc(deal.title)}</h2>
    <p class="prices big"><span class="now">${money(deal.price)}</span> <s class="was">${money(deal.was)}</s> <span class="off">-${discountPct(deal)}%</span></p>
    <p class="save big">You save ${money(saved(deal))} against the usual price of ${money(deal.was)}.</p>
    <h3>Is it really a deal?</h3>
    <p class="evidence big">${esc(deal.evidence)}</p>
    ${codeChip(deal)}
    ${listFlag(deal)}
    <h3>Where the price was read</h3>
    ${metaLine(deal)}
    <p class="buy"><a class="buy-link big" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &rarr;</a></p>
    <p class="fine">The link opens the store's search for this product. Prices change during the sale: check the store's page before you buy.</p>
  </article>
  ${others}`;
}

export function missingPage(id) {
  return `<p class="empty">No deal with the id “${esc(id)}” is on this site. <a href="#/">See all deals</a>.</p>`;
}
