/**
 * Grocery Price Tracker
 *
 * @file history.js
 * @description Provides historical grocery price analysis, store filtering,
 *              price summaries, and price change tracking.
 * @author Kelly Stinson
 */

import { useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Screen from "../components/Screen";
import SelectField from "../components/SelectField";
import SearchableSelectField from "../components/SearchableSelectField";
import HistoryCard from "../components/HistoryCard";
import { useGrocery } from "../context/GroceryContext";
import { Colors, Spacing, BorderRadius } from "../constants/theme";
import { formatCurrency, getUnit } from "../utils/priceCalculations";
import { sortNewestFirst } from "../utils/priceComparison";
import { getPriceHistory, summarizeHistory } from "../utils/priceHistory";
import { formatDate } from "../utils/dateUtils";

const categoryLabels = {
  weight: "Weight",
  volume: "Volume",
  quantity: "Count",
};
const ALL_STORES = "all";

/**
 * Renders grocery search, store and measurement filters, price summaries, and historical
 * observations.
 *
 * @returns {React.JSX.Element} Rendered component.
 */
export default function PriceHistoryScreen() {
  const { items, priceRecords, isLoading, error } = useGrocery();
  const [selectedItemId, setSelectedItemId] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStore, setSelectedStore] = useState(ALL_STORES);

  const itemOptions = [...items]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => ({ value: item.id, label: item.name }));
  const activeItemId = itemOptions.some((item) => item.value === selectedItemId)
    ? selectedItemId
    : "";
  const itemRecords = sortNewestFirst(
    priceRecords.filter((record) => record.itemId === activeItemId),
  );
  const categories = new Map();
  for (const record of itemRecords) {
    const definition = getUnit(record.unit);
    if (definition && !categories.has(definition.category))
      categories.set(definition.category, record.unit);
  }
  const categoryOptions = Array.from(categories.keys()).map((category) => ({
    value: category,
    label: categoryLabels[category] || category,
  }));
  const activeCategory = categories.has(selectedCategory)
    ? selectedCategory
    : categoryOptions[0]?.value;
  const referenceUnit = categories.get(activeCategory);
  const stores = new Map();
  for (const record of itemRecords) {
    if (getUnit(record.unit)?.category === activeCategory) {
      const key = record.store.trim().toLowerCase();
      if (!stores.has(key)) stores.set(key, record.store);
    }
  }
  const storeOptions = [
    { value: ALL_STORES, label: "All Stores" },
    ...Array.from(stores, ([key, label]) => ({
      value: `store:${key}`,
      label,
    })).sort((a, b) => a.label.localeCompare(b.label)),
  ];
  const activeStore = storeOptions.some(
    (option) => option.value === selectedStore,
  )
    ? selectedStore
    : ALL_STORES;
  const history = referenceUnit
    ? getPriceHistory(
        priceRecords,
        activeItemId,
        referenceUnit,
        activeStore === ALL_STORES ? "" : activeStore.slice(6),
      )
    : [];
  const summary = summarizeHistory(history);

  if (isLoading)
    return (
      <Screen>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.description}>Loading grocery data...</Text>
      </Screen>
    );
  return (
    <Screen>
      <Text style={styles.title}>Track Price Changes</Text>
      <Text style={styles.description}>
        Review previous grocery prices and track price changes over time.
      </Text>
      {error && <Text style={styles.error}>{error}</Text>}
      {itemOptions.length > 0 && (
        <>
          <SearchableSelectField
            label="Grocery Item"
            value={activeItemId}
            options={itemOptions}
            onChange={(value) => {
              setSelectedItemId(value);
              setSelectedCategory("");
              setSelectedStore(ALL_STORES);
            }}
          />
          {categoryOptions.length > 1 && (
            <SelectField
              label="Measure By"
              value={activeCategory}
              options={categoryOptions}
              onChange={(value) => {
                setSelectedCategory(value);
                setSelectedStore(ALL_STORES);
              }}
            />
          )}
          {activeItemId !== "" && (
            <SelectField
              label="Store"
              value={activeStore}
              options={storeOptions}
              onChange={setSelectedStore}
            />
          )}
        </>
      )}
      {itemOptions.length > 0 && !activeItemId ? (
        <Text style={styles.description}>
          Search for and select an item to view its price history.
        </Text>
      ) : summary ? (
        <>
          <View style={styles.summary}>
            <View style={styles.summaryHeader}>
              <Ionicons name="time-outline" size={22} color={Colors.primary} />
              <Text style={styles.summaryLabel}>Latest Recorded Price</Text>
            </View>
            <Text style={styles.bestPrice}>
              {formatCurrency(summary.latest.calculation.unitPrice, 3)} /{" "}
              {summary.latest.calculation.unit}
            </Text>
            <Text style={styles.summaryDescription}>
              {summary.latest.store} · {formatDate(summary.latest.date)}
            </Text>
            <View style={styles.range}>
              <View style={styles.rangeCell}>
                <Text style={styles.rangeLabel}>Lowest</Text>
                <Text style={styles.rangePrice}>
                  {formatCurrency(summary.lowest, 3)}
                  {" / "}
                  {summary.latest.calculation.unit}
                </Text>
              </View>

              <View style={styles.rangeCell}>
                <Text style={styles.rangeLabel}>Highest</Text>
                <Text style={styles.rangePrice}>
                  {formatCurrency(summary.highest, 3)}
                  {" / "}
                  {summary.latest.calculation.unit}
                </Text>
              </View>
            </View>
          </View>
          <Text style={styles.sectionTitle}>
            Price History ({history.length})
          </Text>
          {history.map((record) => (
            <HistoryCard key={record.id} record={record} />
          ))}
          <View style={styles.notice}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={Colors.textSecondary}
            />
            <Text style={styles.noticeText}>
              Changes compare successive recorded unit prices at the same store.
              Promotions may affect these changes; they do not represent a
              general inflation rate.
            </Text>
          </View>
        </>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons
            name="time-outline"
            size={40}
            color={Colors.textSecondary}
          />
          <Text style={styles.emptyTitle}>No price history yet</Text>
          <Text style={styles.emptyDescription}>
            Add grocery prices on the Items tab to start tracking changes.
          </Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: 16,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginBottom: Spacing.md,
  },
  summary: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: "bold",
  },
  bestPrice: {
    color: Colors.primary,
    fontSize: 30,
    fontWeight: "bold",
    marginVertical: Spacing.sm,
  },
  summaryDescription: {
    color: Colors.text,
    fontSize: 14,
    lineHeight: 21,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: Colors.surface,
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: Spacing.sm,
  },
  emptyDescription: {
    color: Colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
    padding: Spacing.sm,
    marginTop: Spacing.sm,
  },
  noticeText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  error: {
    color: Colors.error,
    marginBottom: Spacing.md,
  },
  range: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  rangeCell: { flex: 1 },
  rangeLabel: { fontSize: 14, color: Colors.textSecondary },
  rangePrice: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.text,
    marginTop: Spacing.xs,
  },
});
