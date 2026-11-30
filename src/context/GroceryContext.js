/**
 * Grocery Price Tracker
 *
 * @file GroceryContext.js
 * @description Manages shared grocery data, application state,
 *              and persistent storage operations.
 * @author Kelly Stinson
 */

import { createContext, useContext, useEffect, useRef, useState } from "react";

import {
  createEmptyData,
  loadGroceryData,
  saveGroceryData,
} from "../storage/groceryStorage";

import { calculateUnitPrice } from "../utils/priceCalculations";

const GroceryContext = createContext(null);

/**
 * Generates a record identifier using the current timestamp and a random suffix.
 *
 * @returns {string} Generated identifier.
 */
function createId() {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Provides shared grocery state and serializes persistent data updates.
 *
 * @param {Object} props - Component properties.
 * @param {React.ReactNode} props.children - Components that consume grocery context.
 * @returns {React.JSX.Element} Rendered component.
 */
export function GroceryProvider({ children }) {
  const [data, setData] = useState(createEmptyData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const dataRef = useRef(data);
  const readyRef = useRef(false);
  const saveQueue = useRef(Promise.resolve());

  useEffect(() => {
    /**
     * Loads saved data into state and records any loading error.
     *
     * @returns {Promise<void>} Resolves after initialization finishes.
     */
    async function initialize() {
      try {
        const savedData = await loadGroceryData();

        dataRef.current = savedData;
        setData(savedData);
        readyRef.current = true;
      } catch (err) {
        setError("Unable to load saved grocery data.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    initialize();
  }, []);

  /**
   * Queues a data transformation, persists its result, then updates shared state.
   *
   * @param {function(Object): Object} updater - Function that produces the next grocery data.
   * @returns {Promise<void>} Resolves after persistence and state update.
   * @throws {Error} If data is unavailable or the update fails.
   */
  function updateData(updater) {
    const operation = saveQueue.current.then(async () => {
      if (!readyRef.current) {
        throw new Error("Grocery data is not available.");
      }

      const nextData = updater(dataRef.current);

      await saveGroceryData(nextData);

      dataRef.current = nextData;
      setData(nextData);
      setError(null);
    });

    saveQueue.current = operation.catch((err) => {
      setError("Unable to save grocery data.");
      console.error(err);
    });

    return operation;
  }

  /**
   * Validates and saves a grocery price, reusing an item with the same name when possible.
   *
   * @param {Object} input - Item name, store, price, package quantity, unit, promotion, and observation date.
   * @returns {Promise<void>} Resolves after the record is saved.
   * @throws {Error} If validation or persistence fails.
   */
  async function addPriceRecord(input) {
    const name = input.name.trim();
    const store = input.store.trim();

    if (!name || !store) {
      throw new Error("Item name and store are required.");
    }

    const price = Number(input.price);
    const packageQuantity = Number(input.packageQuantity);

    const recordData = {
      price,
      packageQuantity,
      unit: input.unit,
      promotion: input.promotion,
      date: input.date,
    };

    // Validate price, quantity, unit, and promotion.
    calculateUnitPrice(recordData);

    // Validate the observation date.
    const parsedDate = new Date(`${input.date}T00:00:00Z`);

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(input.date) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== input.date
    ) {
      throw new Error("A valid date is required.");
    }

    await updateData((currentData) => {
      const items = [...currentData.items];

      // Reuse an existing item when its name matches.
      let item = items.find(
        (entry) => entry.name.toLowerCase() === name.toLowerCase(),
      );

      const createdAt = new Date().toISOString();

      if (!item) {
        item = {
          id: createId(),
          name,
          createdAt,
        };

        items.push(item);
      }

      const record = {
        id: createId(),
        itemId: item.id,
        store,
        ...recordData,
        createdAt,
      };

      return {
        items,
        priceRecords: [...currentData.priceRecords, record],
      };
    });
  }

  /**
   * Deletes a price record and removes grocery items that no longer have records.
   *
   * @param {string} recordId - Identifier of the record to delete.
   * @returns {Promise<void>} Resolves after the deletion is saved.
   * @throws {Error} If the data update fails.
   */
  async function deletePriceRecord(recordId) {
    await updateData((currentData) => {
      const priceRecords = currentData.priceRecords.filter(
        (record) => record.id !== recordId,
      );

      const items = currentData.items.filter((item) =>
        priceRecords.some((record) => record.itemId === item.id),
      );

      return {
        items,
        priceRecords,
      };
    });
  }

  const value = {
    items: data.items,
    priceRecords: data.priceRecords,
    isLoading,
    error,
    addPriceRecord,
    deletePriceRecord,
  };

  return (
    <GroceryContext.Provider value={value}>{children}</GroceryContext.Provider>
  );
}

/**
 * Retrieves the shared grocery data and operations from context.
 *
 * @returns {Object} Grocery items, price records, loading state, errors, and mutation functions.
 * @throws {Error} If called outside GroceryProvider.
 */
export function useGrocery() {
  const context = useContext(GroceryContext);

  if (!context) {
    throw new Error("useGrocery must be used within GroceryProvider.");
  }

  return context;
}
