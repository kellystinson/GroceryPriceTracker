/**
 * Grocery Price Tracker
 *
 * @file PriceRecordCard.js
 * @description Displays saved grocery price records and provides
 *              record deletion functionality.
 * @author Kelly Stinson
 */

import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors, Spacing, BorderRadius } from "../constants/theme";
import { PromotionOptions } from "../constants/promotions";
import { calculateUnitPrice, formatCurrency } from "../utils/priceCalculations";
import { formatDate } from "../utils/dateUtils";

/**
 * Displays a saved price record and optionally offers a delete action.
 *
 * @param {Object} props - Component properties.
 * @param {Object} props.record - Saved grocery price record.
 * @param {string} props.itemName - Grocery item display name.
 * @param {function(string): void} [props.onDelete] - Callback receiving the record identifier.
 * @returns {React.JSX.Element} Rendered component.
 */
export default function PriceRecordCard({ record, itemName, onDelete }) {
  const result = calculateUnitPrice(record);

  const promotion = PromotionOptions.find(
    (option) => option.value === record.promotion,
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.details}>
          <Text style={styles.itemName}>{itemName}</Text>
          <Text style={styles.store}>{record.store}</Text>
        </View>

        {onDelete && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Delete ${itemName} price at ${record.store}`}
            onPress={() => onDelete(record.id)}
            style={styles.deleteButton}
          >
            <Ionicons name="trash-outline" size={21} color={Colors.error} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.description}>
        {formatCurrency(record.price)} · {record.packageQuantity} {record.unit}
      </Text>

      <Text style={styles.description}>{promotion?.label}</Text>

      <View style={styles.footer}>
        <Text style={styles.date}>{formatDate(record.date)}</Text>

        <Text style={styles.unitPrice}>
          {formatCurrency(result.unitPrice, 3)} / {result.unit}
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
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  details: {
    flex: 1,
  },
  itemName: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
  },
  store: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.sm,
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  date: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  unitPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.primary,
  },
  deleteButton: {
    padding: Spacing.sm,
  },
});
