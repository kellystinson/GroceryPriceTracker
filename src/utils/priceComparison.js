import { calculateUnitPrice, areUnitsCompatible } from "./priceCalculations.js";

// Return records ordered from newest to oldest.
export function sortNewestFirst(records) {
  return [...records].sort(
    (first, second) =>
      second.date.localeCompare(first.date) ||
      second.createdAt.localeCompare(first.createdAt),
  );
}

// Retrieve the most recent compatible price from each store.
export function getLatestStorePrices(records, itemId, referenceUnit) {
  const matchingRecords = records.filter(
    (record) =>
      record.itemId === itemId &&
      areUnitsCompatible(record.unit, referenceUnit),
  );

  const sortedRecords = sortNewestFirst(matchingRecords);
  const stores = new Map();

  for (const record of sortedRecords) {
    const storeKey = record.store.trim().toLowerCase();

    if (!stores.has(storeKey)) {
      stores.set(storeKey, record);
    }
  }

  return Array.from(stores.values());
}

// Calculate and rank comparable prices.
export function comparePrices(records, itemId, referenceUnit) {
  const latestRecords = getLatestStorePrices(records, itemId, referenceUnit);

  const results = latestRecords
    .map((record) => ({
      ...record,
      calculation: calculateUnitPrice(record),
    }))
    .sort(
      (first, second) =>
        first.calculation.unitPrice - second.calculation.unitPrice,
    );

  if (results.length === 0) {
    return [];
  }

  const lowestPrice = results[0].calculation.unitPrice;

  return results.map((record) => {
    const unitPrice = record.calculation.unitPrice;

    return {
      ...record,
      isBest: Math.abs(unitPrice - lowestPrice) < 0.000000001,
      difference: unitPrice - lowestPrice,
      percentageHigher: ((unitPrice - lowestPrice) / lowestPrice) * 100,
    };
  });
}

// Calculate savings compared with another price.
export function calculateSavings(bestPrice, otherPrice) {
  if (otherPrice <= 0 || bestPrice >= otherPrice) {
    return 0;
  }

  return ((otherPrice - bestPrice) / otherPrice) * 100;
}
