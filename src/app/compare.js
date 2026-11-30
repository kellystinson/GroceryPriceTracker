/**
 * Grocery Price Tracker
 *
 * @file compare.js
 * @description Provides grocery item searching, store price comparisons,
 *              and best deal identification.
 * @author Kelly Stinson
 */

import { useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Screen from "../components/Screen";
import SelectField from "../components/SelectField";
import SearchableSelectField from "../components/SearchableSelectField";
import ComparisonCard from "../components/ComparisonCard";
import { useGrocery } from "../context/GroceryContext";
import { Colors, Spacing, BorderRadius } from "../constants/theme";
import {
  comparePrices,
  calculateSavings,
  sortNewestFirst,
} from "../utils/priceComparison";
import { formatCurrency, getUnit } from "../utils/priceCalculations";

const categoryLabels = {
  weight: "Weight",
  volume: "Volume",
  quantity: "Count",
};

/**
 * Renders grocery search, compatible measurement selection, and ranked store comparisons.
 *
 * @returns {React.JSX.Element} Rendered component.
 */
export default function ComparePricesScreen() {
  const { items, priceRecords, isLoading, error } = useGrocery();

  const [selectedItemId, setSelectedItemId] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const itemOptions = [...items]
    .sort((first, second) => first.name.localeCompare(second.name))
    .map((item) => ({
      value: item.id,
      label: item.name,
    }));

  // Require an explicit item selection.
  const activeItemId = itemOptions.some((item) => item.value === selectedItemId)
    ? selectedItemId
    : "";

  const itemRecords = sortNewestFirst(
    priceRecords.filter((record) => record.itemId === activeItemId),
  );

  // Identify available measurement categories.
  const categories = new Map();

  for (const record of itemRecords) {
    const definition = getUnit(record.unit);

    if (definition && !categories.has(definition.category)) {
      categories.set(definition.category, record.unit);
    }
  }

  const categoryOptions = Array.from(categories.keys()).map((category) => ({
    value: category,
    label: categoryLabels[category],
  }));

  const activeCategory = categories.has(selectedCategory)
    ? selectedCategory
    : categoryOptions[0]?.value;

  const referenceUnit = categories.get(activeCategory);

  const comparisons = referenceUnit
    ? comparePrices(priceRecords, activeItemId, referenceUnit)
    : [];

  const best = comparisons[0];

  const bestStores = comparisons.filter((record) => record.isBest);

  const nextPrice = comparisons.find((record) => !record.isBest);

  const savings =
    best && nextPrice
      ? calculateSavings(
          best.calculation.unitPrice,
          nextPrice.calculation.unitPrice,
        )
      : 0;

  if (isLoading) {
    return (
      <Screen>
        <ActivityIndicator size="large" color={Colors.primary} />

        <Text style={styles.description}>Loading grocery data...</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>Find the Best Deal</Text>

      <Text style={styles.description}>
        Compare the latest recorded prices across stores, including package
        sizes and promotions.
      </Text>

      {error && <Text style={styles.error}>{error}</Text>}

      {itemOptions.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons
            name="basket-outline"
            size={40}
            color={Colors.textSecondary}
          />

          <Text style={styles.emptyTitle}>No grocery prices yet</Text>

          <Text style={styles.emptyDescription}>
            Add grocery prices on the Items tab to begin comparing stores.
          </Text>
        </View>
      ) : (
        <>
          <SearchableSelectField
            label="Grocery Item"
            value={activeItemId}
            options={itemOptions}
            onChange={(value) => {
              setSelectedItemId(value);
              setSelectedCategory("");
            }}
          />

          {!activeItemId ? (
            <Text style={styles.description}>
              Search for and select an item to compare prices.
            </Text>
          ) : (
            <>
              {categoryOptions.length > 1 && (
                <SelectField
                  label="Compare By"
                  value={activeCategory}
                  options={categoryOptions}
                  onChange={setSelectedCategory}
                />
              )}

              {best && (
                <View style={styles.summary}>
                  <View style={styles.summaryHeader}>
                    <Ionicons name="trophy" size={22} color={Colors.primary} />

                    <Text style={styles.summaryLabel}>Best Recorded Price</Text>
                  </View>

                  <Text style={styles.bestStore}>
                    {bestStores.map((record) => record.store).join(", ")}
                  </Text>

                  <Text style={styles.bestPrice}>
                    {formatCurrency(best.calculation.unitPrice, 3)}
                    {" / "}
                    {best.calculation.unit}
                  </Text>

                  {bestStores.length > 1 && (
                    <Text style={styles.summaryDescription}>
                      These stores have tied for the lowest unit price.
                    </Text>
                  )}

                  {nextPrice && (
                    <Text style={styles.summaryDescription}>
                      {savings.toFixed(1)}% less than the next higher recorded
                      unit price.
                    </Text>
                  )}

                  {comparisons.length === 1 && (
                    <Text style={styles.summaryDescription}>
                      Add a price from another store to compare deals.
                    </Text>
                  )}
                </View>
              )}

              <Text style={styles.sectionTitle}>
                Store Comparison ({comparisons.length})
              </Text>

              {comparisons.map((record) => (
                <ComparisonCard key={record.id} record={record} />
              ))}

              <View style={styles.notice}>
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color={Colors.textSecondary}
                />

                <Text style={styles.noticeText}>
                  Prices reflect the most recent manually entered records for
                  each store and may have changed.
                </Text>
              </View>
            </>
          )}
        </>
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
  bestStore: {
    color: Colors.text,
    fontSize: 20,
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
});
