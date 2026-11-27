// FridayFinder 2026 — search, filter and sort for the deal grid.
// All state lives in the URL hash, so a filtered view is a real view:
// #cat=TVs&store=Amazon&min=40&verdict=strong&sort=discount&q=airpods
import { DEALS, CATEGORIES, STORES, VERDICTS, COMPARE, CHECKED_ON, CHECKED_NOTE } from "./deals.js";

const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("search");
const sortEl = document.getElementById("sort");
const minDiscountEl = document.getElementById("min-discount");
const storeEl = document.getElementById("store");
const verdictEl = document.getElementById("verdict");
const chipsEl = document.getElementById("chips");

const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
const discountOf = (d) => Math.round((1 - d.sale / d.usual) * 100);
const savedOf = (d) => d.usual - d.sale;
const verdictLabel = (key) => (VERDICTS.find((v) => v.key === key) || VERDICTS[3]).label;

function readState() {
  const p = new URLSearchParams(location.hash.slice(1));
  return {
    q: p.get("q") || "",
    cat: p.get("cat") || "All",
    store: p.get("store") || "All",
    min: Number(p.get("min") || 0),
    verdict: p.get("verdict") || "all",
    sort: p.get("sort") || "discount",
  };
}

function writeState(s) {
  const p = new URLSearchParams();
  if (s.q) p.set("q", s.q);
  if (s.cat !== "All") p.set("cat", s.cat);
  if (s.store !== "All") p.set("store", s.store);
  if (s.min) p.set("min", String(s.min));
  if (s.verdict !== "all") p.set("verdict", s.verdict);
  if (s.sort !== "discount") p.set("sort", s.sort);
  const h = p.toString();
  history.replaceState(null, "", h ? "#" + h : location.pathname);
}

function applyFilters(list, s) {
  const q = s.q.trim().toLowerCase();
  let out = list.filter((d) => {
    if (s.cat !== "All" && d.cat !== s.cat) return false;
    if (s.store !== "All" && d.store !== s.store) return false;
    if (discountOf(d) < s.min) return false;
    if (s.verdict !== "all" && d.verdict !== s.verdict) return false;
    if (q && !(d.name + " " + d.store + " " + d.cat).toLowerCase().includes(q)) return false;
    return true;
  });
  const rank = { "new-low": 0, strong: 1, good: 2, routine: 3 };
  const sorts = {
    discount: (a, b) => discountOf(b) - discountOf(a) || savedOf(b) - savedOf(a),
    saved: (a, b) => savedOf(b) - savedOf(a),
    "price-asc": (a, b) => a.sale - b.sale,
    "price-desc": (a, b) => b.sale - a.sale,
    newlow: (a, b) => rank[a.verdict] - rank[b.verdict] || discountOf(b) - discountOf(a),
  };
  return out.sort(sorts[s.sort] || sorts.discount);
}

function cardHtml(d) {
  const pct = discountOf(d);
  return `<article class="card">
    <div class="cat-row"><span class="cat">${d.cat}</span><span class="store">${d.store}</span></div>
    <h3>${d.name}</h3>
    <div class="price-row"><span class="sale">${money(d.sale)}</span><span class="usual">${money(d.usual)}</span><span class="save">Save ${money(savedOf(d))} (${pct}% off)</span></div>
    <div><span class="pill ${d.verdict}">${verdictLabel(d.verdict)}</span></div>
    <p class="evidence">${d.evidence}</p>
    <p class="meta">Checked ${CHECKED_ON} &middot; Source: ${d.source}</p>
    <a class="view" href="${d.url}" target="_blank" rel="noopener">View deal at ${d.store} &nearr;</a>
  </article>`;
}

function renderStats() {
  const totalSaved = DEALS.reduce((s, d) => s + savedOf(d), 0);
  const avg = Math.round(DEALS.reduce((s, d) => s + discountOf(d), 0) / DEALS.length);
  const lows = DEALS.filter((d) => d.verdict === "new-low").length;
  const stores = new Set(DEALS.map((d) => d.store)).size;
  document.getElementById("stats").innerHTML = [
    [DEALS.length, "deals checked"],
    [CATEGORIES.length - 1, "categories"],
    [stores, "stores"],
    [avg + "%", "average discount"],
    [money(totalSaved), "total savings"],
    [lows, "new all-time lows"],
  ].map(([b, l]) => `<div class="stat"><b>${b}</b><span>${l}</span></div>`).join("");
}

function renderCompare() {
  document.getElementById("compare-body").innerHTML = COMPARE.map((c) =>
    `<tr><td><strong>${c.name}</strong></td><td>${c.prices.map(([s, p]) => `${s} <strong>${money(p)}</strong>`).join(" &middot; ")}</td><td class="best">${c.best}</td></tr>`
  ).join("");
}

function renderChips(s) {
  chipsEl.innerHTML = CATEGORIES.map((c) =>
    `<button type="button" class="chip${s.cat === c ? " active" : ""}" data-cat="${c}">${c}</button>`
  ).join("");
}

function render() {
  const s = readState();
  searchEl.value = s.q;
  sortEl.value = s.sort;
  minDiscountEl.value = String(s.min);
  storeEl.value = s.store;
  verdictEl.value = s.verdict;
  renderChips(s);
  const list = applyFilters(DEALS, s);
  grid.innerHTML = list.map(cardHtml).join("");
  empty.hidden = list.length > 0;
  countEl.textContent = list.length === DEALS.length
    ? `Showing all ${DEALS.length} deals — sorted by ${sortEl.options[sortEl.selectedIndex].text.toLowerCase()}.`
    : `Showing ${list.length} of ${DEALS.length} deals.`;
}

function fillStores() {
  storeEl.innerHTML = STORES.map((s) => `<option value="${s}">${s === "All" ? "All stores" : s}</option>`).join("");
}

function bind() {
  let t = null;
  searchEl.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(() => { const s = readState(); s.q = searchEl.value; writeState(s); render(); }, 120);
  });
  sortEl.addEventListener("change", () => { const s = readState(); s.sort = sortEl.value; writeState(s); render(); });
  minDiscountEl.addEventListener("change", () => { const s = readState(); s.min = Number(minDiscountEl.value); writeState(s); render(); });
  storeEl.addEventListener("change", () => { const s = readState(); s.store = storeEl.value; writeState(s); render(); });
  verdictEl.addEventListener("change", () => { const s = readState(); s.verdict = verdictEl.value; writeState(s); render(); });
  chipsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    const s = readState();
    s.cat = b.dataset.cat;
    writeState(s);
    render();
  });
  window.addEventListener("hashchange", render);
}

fillStores();
renderStats();
renderCompare();
document.getElementById("checked-line").textContent = CHECKED_NOTE;
bind();
render();
