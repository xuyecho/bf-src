// Wires the controls to the list: search, category / store / discount filters,
// the routine-sale toggle, sorting, and the #/deal/<id> detail routes.

import { DEALS, CATEGORIES, STORES } from "./deals.js";
import { filterDeals, sortDeals, totals } from "./filters.js";
import { renderList, renderDetail } from "./render.js";

const app = document.getElementById("app");
const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  hideRoutine: false,
  sort: "best",
};

function fillSelect(select, values) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value === "All" ? "All" : value;
    select.append(option);
  }
}

function currentDeals() {
  return sortDeals(filterDeals(DEALS, state), state.sort);
}

function render() {
  const hash = location.hash;
  if (hash.startsWith("#/deal/")) {
    app.innerHTML = renderDetail(hash.slice("#/deal/".length));
    window.scrollTo(0, 0);
    return;
  }
  const shown = currentDeals();
  app.innerHTML = renderList(shown, totals(shown));
}

function bind(id, event, fn) {
  document.getElementById(id).addEventListener(event, fn);
}

fillSelect(document.getElementById("category"), CATEGORIES);
fillSelect(document.getElementById("store"), STORES);

bind("search", "input", (event) => {
  state.query = event.target.value;
  render();
});
bind("category", "change", (event) => {
  state.category = event.target.value;
  render();
});
bind("store", "change", (event) => {
  state.store = event.target.value;
  render();
});
bind("discount", "change", (event) => {
  state.minDiscount = Number(event.target.value);
  render();
});
bind("sort", "change", (event) => {
  state.sort = event.target.value;
  render();
});
bind("hide-routine", "change", (event) => {
  state.hideRoutine = event.target.checked;
  render();
});
bind("reset", "click", () => {
  Object.assign(state, {
    query: "",
    category: "All",
    store: "All",
    minDiscount: 0,
    hideRoutine: false,
    sort: "best",
  });
  document.getElementById("search").value = "";
  document.getElementById("category").value = "All";
  document.getElementById("store").value = "All";
  document.getElementById("discount").value = "0";
  document.getElementById("sort").value = "best";
  document.getElementById("hide-routine").checked = false;
  render();
});

window.addEventListener("hashchange", render);
render();
