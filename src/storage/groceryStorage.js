/**
 * Grocery Price Tracker
 *
 * @file groceryStorage.js
 * @description Handles persistent local storage and retrieval
 *              of grocery items and price records using AsyncStorage.
 * @author Kelly Stinson
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@GroceryPriceTracker:data";

/**
 * Creates the initial grocery data structure.
 *
 * @returns {Object} Empty items and priceRecords arrays.
 */
export function createEmptyData() {
  return {
    items: [],
    priceRecords: [],
  };
}

/**
 * Loads and parses local grocery data, or initializes empty data when no saved value
 * exists.
 *
 * @returns {Promise<Object>} Saved or empty grocery data.
 * @throws {Error} If storage access, JSON parsing, or saved data validation fails.
 */
export async function loadGroceryData() {
  const storedData = await AsyncStorage.getItem(STORAGE_KEY);

  if (storedData === null) {
    return createEmptyData();
  }

  const data = JSON.parse(storedData);

  if (!Array.isArray(data.items) || !Array.isArray(data.priceRecords)) {
    throw new Error("Invalid saved grocery data.");
  }

  return data;
}

/**
 * Serializes grocery items and price records together to local storage.
 *
 * @param {Object} data - Grocery data containing items and priceRecords.
 * @returns {Promise<void>} Resolves after the write completes.
 * @throws {Error} If serialization or storage fails.
 */
export async function saveGroceryData(data) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
