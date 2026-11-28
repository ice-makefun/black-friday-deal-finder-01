// Bargain Bell: the deal finder's wiring. Two routes, both on the hash so the
// page never reloads:
//
//   #/                 the deal list, with search, filters and sorting
//   #/deal/<id>        one deal, with its verdict and evidence
//
// Filter and sort choices live in the hash query too (#/?verdict=TRUE LOW),
// so a filtered view has a shareable address and the screenshots can open
// one directly. window.__shotReady is false while a page renders and true
// once it is on screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { dealPage, discountPct, listPage, missingPage, saved } from "./views.js";

const app = document.getElementById("app");

const VERDICT_RANK = { "TRUE LOW": 0, "STRONG DEAL": 1, "ROUTINE SALE": 2 };

function blankState() {
  return { q: "", category: "", store: "", verdict: "", mindisc: "0", sort: "best" };
}

function stateFromHash() {
  const state = blankState();
  const raw = location.hash.replace(/^#\/\?/, "");
  if (!location.hash.startsWith("#/?")) return state;
  for (const pair of raw.split("&")) {
    const [key, value] = pair.split("=");
    if (key === undefined || value === undefined) continue;
    const decoded = decodeURIComponent(value.replace(/\+/g, " "));
    if (key === "q") state.q = decoded;
    if (key === "category") state.category = decoded;
    if (key === "store") state.store = decoded;
    if (key === "verdict") state.verdict = decoded;
    if (key === "mindisc") state.mindisc = decoded;
    if (key === "sort") state.sort = decoded;
  }
  return state;
}

function stateToHash(state) {
  const parts = [];
  if (state.q) parts.push("q=" + encodeURIComponent(state.q));
  if (state.category) parts.push("category=" + encodeURIComponent(state.category));
  if (state.store) parts.push("store=" + encodeURIComponent(state.store));
  if (state.verdict) parts.push("verdict=" + encodeURIComponent(state.verdict));
  if (state.mindisc !== "0") parts.push("mindisc=" + encodeURIComponent(state.mindisc));
  if (state.sort !== "best") parts.push("sort=" + encodeURIComponent(state.sort));
  return parts.length ? "#/?" + parts.join("&") : "#/";
}

function matches(deal, state) {
  if (state.q) {
    const needle = state.q.toLowerCase();
    const hay = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
    if (!hay.includes(needle)) return false;
  }
  if (state.category && deal.category !== state.category) return false;
  if (state.store && deal.store !== state.store) return false;
  if (state.verdict && deal.verdict !== state.verdict) return false;
  if (discountPct(deal) < Number(state.mindisc)) return false;
  return true;
}

function sortDeals(shown, sort) {
  const bySaving = (a, b) => saved(b) - saved(a);
  const byPct = (a, b) => discountPct(b) - discountPct(a);
  const byLow = (a, b) => a.price - b.price;
  const byHigh = (a, b) => b.price - a.price;
  const byBest = (a, b) =>
    VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || saved(b) - saved(a);
  const key = { best: byBest, saving: bySaving, pct: byPct, low: byLow, high: byHigh }[sort] ?? byBest;
  return [...shown].sort(key);
}

function wireControls(state) {
  const form = document.getElementById("controls");
  if (!form) return;
  const read = () => ({
    q: document.getElementById("q").value,
    category: document.getElementById("category").value,
    store: document.getElementById("store").value,
    verdict: document.getElementById("verdict").value,
    mindisc: document.getElementById("mindisc").value,
    sort: document.getElementById("sort").value,
  });
  const apply = () => {
    const next = read();
    history.replaceState(null, "", stateToHash(next));
    render();
  };
  form.addEventListener("input", (event) => {
    if (event.target.id === "q") apply();
  });
  form.addEventListener("change", apply);
  form.addEventListener("submit", (event) => event.preventDefault());
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    const found = deals.find((d) => d.id === id);
    document.title = `${found ? found.title : "Not found"} | Bargain Bell`;
    if (found) {
      const related = deals
        .filter((d) => d.category === found.category && d.id !== found.id)
        .slice(0, 3);
      app.innerHTML = dealPage(found, related);
    } else {
      app.innerHTML = missingPage(id);
    }
  } else {
    const state = stateFromHash();
    const shown = sortDeals(deals.filter((d) => matches(d, state)), state.sort);
    document.title = "Bargain Bell — Black Friday Deal Finder 2026";
    app.innerHTML = listPage(shown, state, deals);
    wireControls(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
