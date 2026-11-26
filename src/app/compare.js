import { Text, StyleSheet } from "react-native";
import Screen from "../components/Screen";
import { Colors, Spacing } from "../constants/theme";

export default function ComparePricesScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Compare Prices</Text>

      <Text style={styles.description}>
        Compare unit prices across stores and find the best recorded deal.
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
