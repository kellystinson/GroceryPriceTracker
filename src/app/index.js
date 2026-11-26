import { Text, StyleSheet } from "react-native";
import Screen from "../components/Screen";
import { Colors, Spacing } from "../constants/theme";
import { useGrocery } from "../context/GroceryContext";

export default function GroceryItemsScreen() {
  const { items, priceRecords, isLoading, error } = useGrocery();
  return (
    <Screen>
      <Text style={styles.title}>Grocery Items</Text>

      <Text style={styles.description}>
        Add grocery prices and manage your saved items.
      </Text>
      <Text style={styles.description}>
        {isLoading ? "Loading grocery data..." : "Grocery data loaded."}
      </Text>

      <Text style={styles.description}>Saved items: {items.length}</Text>

      <Text style={styles.description}>
        Saved price records: {priceRecords.length}
      </Text>

      {error && <Text style={{ color: Colors.error }}>{error}</Text>}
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
  },
});
