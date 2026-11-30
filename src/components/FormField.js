/**
 * Grocery Price Tracker
 *
 * @file FormField.js
 * @description Provides a reusable labeled text input component
 *              with consistent application styling.
 * @author Kelly Stinson
 */

import { View, Text, TextInput, StyleSheet } from "react-native";
import { Colors, Spacing, BorderRadius } from "../constants/theme";

/**
 * Renders a labeled text input and forwards remaining properties to TextInput.
 *
 * @param {Object} props - Component properties.
 * @param {string} props.label - Visible and accessibility label.
 * @returns {React.JSX.Element} Rendered component.
 */
export default function FormField({ label, ...props }) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={styles.input}
        placeholderTextColor={Colors.textSecondary}
        accessibilityLabel={label}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
    minHeight: 46,
  },
});
