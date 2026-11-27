// Same-product comparison: deals sharing a productKey are the same product
// at different stores. The cheapest one is the best price; the others show
// how much more they cost, so a shopper never overpays for the same item.

export function bestPrices(all) {
  const best = new Map();
  for (const d of all) {
    const current = best.get(d.productKey);
    if (!current || d.price < current.price) best.set(d.productKey, d);
  }
  return best;
}

export function isBestPrice(d, best) {
  return best.get(d.productKey) === d;
}

export function priceGap(d, best) {
  const winner = best.get(d.productKey);
  if (!winner || winner === d) return 0;
  return d.price - winner.price;
}

export function compareGroup(all, productKey) {
  return all
    .filter((d) => d.productKey === productKey)
    .sort((a, b) => a.price - b.price);
}
