/**
 * Grocery Price Tracker
 *
 * @file priceHistory.js
 * @description Processes historical grocery price records, calculates
 *              store-specific price changes, and generates price summaries.
 * @author Kelly Stinson
 */

import {
  calculateUnitPrice,
  calculatePriceChange,
  areUnitsCompatible,
} from "./priceCalculations.js";

/**
 * Builds newest-first history with changes calculated against the preceding compatible
 * observation at the same store.
 *
 * @param {Object[]} records - Saved grocery price records.
 * @param {string} itemId - Identifier of the selected grocery item.
 * @param {string} referenceUnit - Unit used to determine compatible measurements.
 * @param {string} [store=""] - Lowercase, trimmed store key; empty includes all stores.
 * @returns {Object[]} Records enriched with pricing calculations, changes, and previous dates.
 */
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

/**
 * Summarizes normalized prices from an already newest-first history.
 *
 * @param {Object[]} history - Processed history records.
 * @returns {Object|null} Latest record and lowest and highest prices, or null for empty history.
 */
export function summarizeHistory(history) {
  if (!history.length) return null;
  const prices = history.map((record) => record.calculation.unitPrice);
  return {
    latest: history[0],
    lowest: Math.min(...prices),
    highest: Math.max(...prices),
  };
}
