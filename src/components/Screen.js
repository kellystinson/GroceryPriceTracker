/**
 * Grocery Price Tracker
 *
 * @file Screen.js
 * @description Provides a reusable scrollable screen container
 *              with consistent layout and application styling.
 * @author Kelly Stinson
 */

import { ScrollView, StyleSheet } from "react-native";
import { Colors, Spacing } from "../constants/theme";

/**
 * Wraps screen content in a themed scroll view that handles keyboard taps.
 *
 * @param {Object} props - Component properties.
 * @param {React.ReactNode} props.children - Screen content.
 * @returns {React.JSX.Element} Rendered component.
 */
export default function Screen({ children }) {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flexGrow: 1,
    padding: Spacing.md,
  },
});
