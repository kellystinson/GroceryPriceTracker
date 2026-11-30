import { View, Text, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { Colors, Spacing, BorderRadius } from "../constants/theme";

import { PromotionOptions } from "../constants/promotions";
import { formatCurrency } from "../utils/priceCalculations";
import { formatDate } from "../utils/dateUtils";

export default function ComparisonCard({ record }) {
  const promotion = PromotionOptions.find(
    (option) => option.value === record.promotion,
  );

  const result = record.calculation;

  return (
    <View style={[styles.card, record.isBest && styles.bestCard]}>
      <View style={styles.header}>
        <Text style={styles.store}>{record.store}</Text>

        {record.isBest && (
          <Ionicons name="trophy-outline" size={20} color={Colors.primary} />
        )}
      </View>

      <Text style={styles.unitPrice}>
        {formatCurrency(result.unitPrice, 3)}
        {" / "}
        {result.unit}
      </Text>

      <Text style={styles.description}>
        {formatCurrency(record.price)} per package
        {" · "}
        {record.packageQuantity} {record.unit}
      </Text>

      <Text style={styles.description}>{promotion?.label}</Text>

      <Text style={styles.description}>
        Buy {result.packageCount} package(s)
        {" · "}
        {formatCurrency(result.totalCost)} total
      </Text>

      <View style={styles.footer}>
        <Text style={styles.date}>{formatDate(record.date)}</Text>

        <Text style={[styles.difference, record.isBest && styles.bestText]}>
          {record.isBest
            ? "Lowest price"
            : `${record.percentageHigher.toFixed(1)}% higher`}
        </Text>
      </View>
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
  bestCard: {
    borderColor: Colors.primary,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  store: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
    flex: 1,
  },
  unitPrice: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.primary,
    marginVertical: Spacing.sm,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  date: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  difference: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  bestText: {
    color: Colors.primary,
    fontWeight: "bold",
  },
});
