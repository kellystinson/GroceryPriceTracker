/**
 * Grocery Price Tracker
 *
 * @file priceComparison.js
 * @description Compares normalized grocery prices across stores,
 *              identifies best deals, and calculates percentage savings.
 * @author Kelly Stinson
 */

import { calculateUnitPrice, areUnitsCompatible } from "./priceCalculations.js";

/**
 * Returns a copy sorted by observation date, then creation time, newest first.
 *
 * @param {Object[]} records - Saved grocery price records.
 * @returns {Object[]} Sorted records without modifying the input.
 */
export function sortNewestFirst(records) {
  return [...records].sort(
    (first, second) =>
      second.date.localeCompare(first.date) ||
      second.createdAt.localeCompare(first.createdAt),
  );
}

/**
 * Selects the latest compatible record per store, ignoring store name case and surrounding
 * whitespace.
 *
 * @param {Object[]} records - Saved grocery price records.
 * @param {string} itemId - Identifier of the selected grocery item.
 * @param {string} referenceUnit - Unit used to determine compatible measurements.
 * @returns {Object[]} Latest matching records, one per store.
 */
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

/**
 * Ranks the latest compatible store prices by normalized unit price and marks tied best
 * deals.
 *
 * @param {Object[]} records - Saved grocery price records.
 * @param {string} itemId - Identifier of the selected grocery item.
 * @param {string} referenceUnit - Unit used to determine compatible measurements.
 * @returns {Object[]} Ranked records with calculations and differences from the lowest price.
 */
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

/**
 * Calculates percentage savings relative to a higher comparison price.
 *
 * @param {number} bestPrice - Lowest unit price.
 * @param {number} otherPrice - Comparison unit price.
 * @returns {number} Percentage savings, or zero if no savings apply.
 */
export function calculateSavings(bestPrice, otherPrice) {
  if (otherPrice <= 0 || bestPrice >= otherPrice) {
    return 0;
  }

  return ((otherPrice - bestPrice) / otherPrice) * 100;
}
