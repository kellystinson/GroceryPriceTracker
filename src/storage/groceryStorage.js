import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@GroceryPriceTracker:data";

export function createEmptyData() {
  return {
    items: [],
    priceRecords: [],
  };
}

// Load saved grocery data.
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

// Save grocery items and price records together.
export async function saveGroceryData(data) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
