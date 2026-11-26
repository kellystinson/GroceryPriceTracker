import { Text, StyleSheet } from "react-native";
import Screen from "../components/Screen";
import { Colors, Spacing } from "../constants/theme";

export default function GroceryItemsScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Grocery Items</Text>

      <Text style={styles.description}>
        Add grocery prices and manage your saved items.
      </Text>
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
