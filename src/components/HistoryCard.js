/**
 * Grocery Price Tracker
 *
 * @file HistoryCard.js
 * @description Displays historical grocery price records and
 *              indicators for price increases and decreases.
 * @author Kelly Stinson
 */

import { View, Text, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors, Spacing, BorderRadius } from "../constants/theme";
import { PromotionOptions } from "../constants/promotions";
import { formatCurrency } from "../utils/priceCalculations";
import { formatDate } from "../utils/dateUtils";

/**
 * Displays a historical price, promotion, observation date, and change from the previous
 * store observation.
 *
 * @param {Object} props - Component properties.
 * @param {Object} props.record - History record enriched with calculations and change information.
 * @returns {React.JSX.Element} Rendered component.
 */
export default function HistoryCard({ record }) {
  const { calculation, change } = record;
  const percentage = change?.percentage;
  const direction =
    percentage == null || Math.abs(percentage) < 0.05
      ? 0
      : Math.sign(percentage);
  const color =
    direction > 0
      ? Colors.error
      : direction < 0
        ? Colors.success
        : Colors.textSecondary;
  const promotion = PromotionOptions.find(
    (option) => option.value === record.promotion,
  );
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.store}>{record.store}</Text>
        <Text style={styles.detail}>{formatDate(record.date)}</Text>
      </View>
      <Text style={styles.price}>
        {formatCurrency(calculation.unitPrice, 3)} / {calculation.unit}
      </Text>
      <Text style={styles.detail}>
        {formatCurrency(record.price)} per package · {record.packageQuantity}{" "}
        {record.unit}
      </Text>
      <Text style={styles.detail}>{promotion?.label}</Text>
      <Text style={styles.detail}>
        Buy {calculation.packageCount}{" "}
        {calculation.packageCount === 1 ? "package" : "packages"} ·{" "}
        {formatCurrency(calculation.totalCost)} total
      </Text>
      <View style={styles.changeRow}>
        <Ionicons
          name={
            direction > 0
              ? "trending-up"
              : direction < 0
                ? "trending-down"
                : "remove-outline"
          }
          size={20}
          color={color}
        />
        <Text style={[styles.change, { color }]}>
          {percentage == null
            ? record.previousDate
              ? "Percentage change unavailable"
              : "First recorded price at this store"
            : direction === 0
              ? "No significant change"
              : `${Math.abs(percentage).toFixed(1)}% ${direction > 0 ? "increase" : "decrease"}`}
        </Text>
      </View>
      {record.previousDate && (
        <Text style={styles.detail}>
          Compared with {formatDate(record.previousDate)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  store: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
    flexShrink: 1,
  },
  price: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.primary,
    marginVertical: Spacing.sm,
  },
  detail: { fontSize: 14, lineHeight: 21, color: Colors.textSecondary },
  changeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  change: { fontSize: 14, fontWeight: "600", flex: 1 },
});
