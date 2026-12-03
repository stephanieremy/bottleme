import type { Bottle } from "../api/schema";
import { bottleIdentity } from "./bottleDisplay";

const wineNameOrder = new Intl.Collator("fr", { sensitivity: "base" });

export function readyToDrinkWines(bottles: Bottle[], today = new Date()) {
  const year = today.getFullYear();
  return bottles.flatMap((bottle) => {
    const { vintage, agingYears } = bottle;
    if (bottle.archived || (bottle.quantity ?? 1) <= 0 ||
        !Number.isInteger(vintage) || vintage <= 0 ||
        agingYears == null || !Number.isInteger(agingYears) || agingYears < 0) {
      return [];
    }

    const readyYear = vintage + agingYears;
    return readyYear <= year ? [{ bottle, readyYear, title: bottleIdentity(bottle).title }] : [];
  }).sort((a, b) => a.readyYear - b.readyYear || wineNameOrder.compare(a.title, b.title));
}
