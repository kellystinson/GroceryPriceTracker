import { createContext, useContext, useEffect, useRef, useState } from "react";

import {
  createEmptyData,
  loadGroceryData,
  saveGroceryData,
} from "../storage/groceryStorage";

import { calculateUnitPrice } from "../utils/priceCalculations";

const GroceryContext = createContext(null);

function createId() {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

export function GroceryProvider({ children }) {
  const [data, setData] = useState(createEmptyData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const dataRef = useRef(data);
  const readyRef = useRef(false);
  const saveQueue = useRef(Promise.resolve());

  // Load saved records when the application starts.
  useEffect(() => {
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

  // Save changes in order to prevent overlapping writes.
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

  // Add a grocery item and its associated price record.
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

  // Delete a price record and remove unused grocery items.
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

export function useGrocery() {
  const context = useContext(GroceryContext);

  if (!context) {
    throw new Error("useGrocery must be used within GroceryProvider.");
  }

  return context;
}
