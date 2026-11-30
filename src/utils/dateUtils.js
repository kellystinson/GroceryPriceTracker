/**
 * Grocery Price Tracker
 *
 * @file dateUtils.js
 * @description Provides local date generation and formatting
 *              utilities for grocery price observations.
 * @author Kelly Stinson
 */

/**
 * Returns the current date in the device’s local time zone.
 *
 * @returns {string} Local date in YYYY-MM-DD format.
 */
export function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Formats a stored observation date without interpreting it as UTC.
 *
 * @param {string} value - Date in YYYY-MM-DD format.
 * @returns {string} US English display date.
 */
export function formatDate(value) {
  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
