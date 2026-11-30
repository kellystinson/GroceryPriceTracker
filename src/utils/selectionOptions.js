/**
 * Grocery Price Tracker
 *
 * @file selectionOptions.js
 * @description Provides grocery item search, alphabetical sorting,
 *              and case-insensitive store option deduplication.
 * @author Kelly Stinson
 */

/**
 * Normalizes a store name for case-insensitive matching.
 *
 * @param {string} value - Store name.
 * @returns {string} Trimmed lowercase store name.
 */
export function normalizeStoreName(value) {
  return value.trim().toLowerCase();
}

/**
 * Builds alphabetically sorted, deduplicated store options with prefixed keys.
 *
 * @param {Object[]} records - Saved grocery price records.
 * @returns {Object[]} Store selection options with value and label properties.
 */
export function getStoreOptions(records) {
  const stores = new Map();
  for (const record of records) {
    const label = record.store.trim();
    const key = normalizeStoreName(label);
    if (key && !stores.has(key)) stores.set(key, label);
  }
  return Array.from(stores, ([key, label]) => ({
    value: `store:${key}`,
    label,
  })).sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * Filters options by a case-insensitive partial label match and sorts them alphabetically.
 *
 * @param {Object[]} options - Options with value and label properties.
 * @param {string} query - Search text.
 * @returns {Object[]} Matching options; an empty query returns all options.
 */
export function filterOptions(options, query) {
  const search = query.trim().toLowerCase();
  return options
    .filter((option) => option.label.toLowerCase().includes(search))
    .sort((a, b) => a.label.localeCompare(b.label));
}
