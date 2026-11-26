import { Text, StyleSheet } from "react-native";
import Screen from "../components/Screen";
import { Colors, Spacing } from "../constants/theme";

export default function PriceHistoryScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Price History</Text>

      <Text style={styles.description}>
        Review previous grocery prices and track price changes over time.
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
