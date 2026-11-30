import {
  calculateUnitPrice,
  calculatePriceChange,
  areUnitsCompatible,
} from "./priceCalculations.js";

// Compare observations only within the same item, store and measurement category.
export function getPriceHistory(records, itemId, referenceUnit, store = "") {
  const ordered = records
    .filter(
      (record) =>
        record.itemId === itemId &&
        areUnitsCompatible(record.unit, referenceUnit) &&
        (!store || record.store.trim().toLowerCase() === store),
    )
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.createdAt || "").localeCompare(b.createdAt || ""),
    );

  const previousByStore = new Map();
  return ordered
    .map((record) => {
      const key = record.store.trim().toLowerCase();
      const calculation = calculateUnitPrice(record);
      const previous = previousByStore.get(key);
      const change = previous
        ? calculatePriceChange(
            calculation.unitPrice,
            previous.calculation.unitPrice,
          )
        : null;
      const entry = {
        ...record,
        calculation,
        change,
        previousDate: previous?.date,
      };
      previousByStore.set(key, entry);
      return entry;
    })
    .reverse();
}

export function summarizeHistory(history) {
  if (!history.length) return null;
  const prices = history.map((record) => record.calculation.unitPrice);
  return {
    latest: history[0],
    lowest: Math.min(...prices),
    highest: Math.max(...prices),
  };
}
