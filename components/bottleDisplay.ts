import type { Bottle } from "../api/schema";

export function bottleIdentity(bottle: Bottle) {
  const cuvee = bottle.cuvee?.trim();
  const producer = bottle.name?.trim();
  return {
    title: cuvee || producer,
    origin: [cuvee && producer, bottle.appellation?.trim()]
      .filter(Boolean)
      .join(" · "),
  };
}

export function bottleStock(bottle: Bottle) {
  const quantity = bottle.quantity ?? (bottle.archived ? null : 1);
  if (quantity === null) return null;
  return `${quantity} ${quantity === 1 ? "bouteille" : "bouteilles"}`;
}
