// Search, filter and sort for the deal list. Pure functions: given the deals
// and a state object they return a new array, so the list view and the stats
// bar always agree on what is shown.

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saveAmount(deal) {
  return deal.was - deal.price;
}

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2 };

export function filterDeals(deals, state) {
  const query = state.query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (deal.verdict === "routine" && state.hideRoutine) return false;
    if (discountPct(deal) < state.minDiscount) return false;
    if (query) {
      const haystack = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sort) {
  const list = [...deals];
  if (sort === "best") {
    list.sort(
      (a, b) =>
        VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] ||
        discountPct(b) - discountPct(a),
    );
  } else if (sort === "discount") {
    list.sort((a, b) => discountPct(b) - discountPct(a));
  } else if (sort === "saving") {
    list.sort((a, b) => saveAmount(b) - saveAmount(a));
  } else if (sort === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  }
  return list;
}

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function totals(deals) {
  const saved = deals.reduce((sum, deal) => sum + saveAmount(deal), 0);
  const avg =
    deals.length === 0
      ? 0
      : Math.round(
          deals.reduce((sum, deal) => sum + discountPct(deal), 0) / deals.length,
        );
  return { count: deals.length, saved, avg };
}
