// Bargain Beacon boot and routing: hash routes, search, filters and sorting.
// Routes: #/ (all deals), #/category/<slug>, #/store/<store>, #/deal/<id>.
// Filter state also lives in the header controls; changing a control
// re-renders the list, and picking a category chip updates the hash.

import { deals } from "./data.js";
import { discountOf, savingOf, renderList, renderDetail } from "./views.js";

const root = document.getElementById("app");
const searchInput = document.getElementById("search");
const chipsBox = document.getElementById("category-chips");
const storeFilter = document.getElementById("store-filter");
const discountFilter = document.getElementById("discount-filter");
const sortFilter = document.getElementById("sort-filter");

const categories = [...new Set(deals.map(function (d) { return d.category; }))].sort();
const stores = [...new Set(deals.map(function (d) { return d.store; }))].sort();

const state = { query: "", category: "All", store: "All", minOff: 0, sort: "discount" };

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function buildChips() {
  const all = ["All", ...categories];
  chipsBox.innerHTML = all.map(function (c) {
    return '<button type="button" class="chip" data-category="' + c + '" aria-pressed="' +
      (state.category === c ? "true" : "false") + '">' + c + '</button>';
  }).join("");
  chipsBox.querySelectorAll(".chip").forEach(function (b) {
    b.addEventListener("click", function () {
      const c = b.getAttribute("data-category");
      location.hash = c === "All" ? "#/" : "#/category/" + slug(c);
    });
  });
}

function buildStoreOptions() {
  storeFilter.innerHTML = ["All", ...stores].map(function (s) {
    return '<option value="' + s + '"' + (state.store === s ? " selected" : "") + '>' +
      (s === "All" ? "All stores" : s) + '</option>';
  }).join("");
}

function visibleDeals() {
  const q = state.query.trim().toLowerCase();
  let list = deals.filter(function (d) {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountOf(d) < state.minOff) return false;
    if (q && (d.title + " " + d.store + " " + d.category).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  const by = {
    discount: function (a, b) { return discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a); },
    "price-asc": function (a, b) { return a.price - b.price; },
    "price-desc": function (a, b) { return b.price - a.price; },
    savings: function (a, b) { return savingOf(b) - savingOf(a); },
  }[state.sort];
  return list.slice().sort(by);
}

function summaryLine(count) {
  const bits = [];
  if (state.category !== "All") bits.push(state.category);
  if (state.store !== "All") bits.push("at " + state.store);
  if (state.minOff > 0) bits.push(state.minOff + "% off or more");
  if (state.query.trim()) bits.push('matching "' + state.query.trim() + '"');
  const scope = bits.length ? " — " + bits.join(", ") : "";
  return count + " of " + deals.length + " deals" + scope + ", all checked 28 Nov 2026. Sorted by " +
    sortFilter.options[sortFilter.selectedIndex].text.toLowerCase() + ".";
}

function render() {
  const hash = location.hash || "#/";
  // Parse the route first: the chips and selects must reflect it.
  let detailId = null;
  if (hash.indexOf("#/deal/") === 0) {
    detailId = decodeURIComponent(hash.slice(7));
  } else if (hash.indexOf("#/category/") === 0) {
    const want = decodeURIComponent(hash.slice(11));
    const hit = categories.find(function (c) { return slug(c) === want; });
    state.category = hit || "All";
  } else if (hash.indexOf("#/store/") === 0) {
    const want = decodeURIComponent(hash.slice(8));
    const hit = stores.find(function (s) { return slug(s) === want; });
    state.store = hit || "All";
  } else {
    state.category = "All";
  }
  buildChips();
  buildStoreOptions();
  storeFilter.value = state.store;
  if (detailId !== null) {
    const deal = deals.find(function (d) { return d.id === detailId; });
    if (!deal) { root.innerHTML = '<div class="empty"><p>That deal is not on this board.</p><p><a href="#/">Back to all deals</a></p></div>'; return; }
    const others = deal.group
      ? deals.filter(function (d) { return d.group === deal.group && d.id !== deal.id; })
      : [];
    renderDetail(root, deal, others);
    return;
  }
  const list = visibleDeals();
  renderList(root, list, summaryLine(list.length));
}

searchInput.addEventListener("input", function () {
  state.query = searchInput.value;
  render();
});
storeFilter.addEventListener("change", function () {
  state.store = storeFilter.value;
  render();
});
discountFilter.addEventListener("change", function () {
  state.minOff = Number(discountFilter.value);
  render();
});
sortFilter.addEventListener("change", function () {
  state.sort = sortFilter.value;
  render();
});
window.addEventListener("hashchange", render);

buildChips();
buildStoreOptions();
render();
