// Filtering and sorting. Pure functions over the deal list: search matches
// product, store and category; the discount filter is a minimum percent off.

export function applyFilters(all, state) {
  const q = state.q.trim().toLowerCase();
  return all.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.minDiscount > 0 && discountPct(d) < state.minDiscount) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    return true;
  });
}

export function discountPct(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function savedAmount(d) {
  return d.was - d.price;
}

export function applySort(shown, sort) {
  const list = [...shown];
  if (sort === "discount") list.sort((a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a));
  else if (sort === "saved") list.sort((a, b) => savedAmount(b) - savedAmount(a));
  else if (sort === "price-low") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-high") list.sort((a, b) => b.price - a.price);
  return list;
}
