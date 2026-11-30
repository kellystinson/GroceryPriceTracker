/**
 * Grocery Price Tracker
 *
 * @file SelectField.js
 * @description Provides a reusable dropdown selection component
 *              with modal-based option selection.
 * @author Kelly Stinson
 */

import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors, Spacing, BorderRadius } from "../constants/theme";

/**
 * Renders a labeled modal-based dropdown with controlled selection.
 *
 * @param {Object} props - Component properties.
 * @param {string} props.label - Field label.
 * @param {string} props.value - Selected option key.
 * @param {Object[]} props.options - Options with value and label properties.
 * @param {function(string): void} props.onChange - Receives the selected option key.
 * @param {boolean} [props.disabled=false] - Whether selection is disabled.
 * @returns {React.JSX.Element} Rendered component.
 */
export default function SelectField({
  label,
  value,
  options,
  onChange,
  disabled = false,
}) {
  const [visible, setVisible] = useState(false);

  const selected = options.find((option) => option.value === value);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <TouchableOpacity
        style={styles.selector}
        accessibilityRole="button"
        disabled={disabled}
        accessibilityState={{ disabled }}
        accessibilityLabel={`${label}: ${selected?.label || "Select"}`}
        onPress={() => setVisible(true)}
      >
        <Text style={styles.selectedText}>
          {selected?.label || "Select an option"}
        </Text>

        <Ionicons name="chevron-down" size={20} color={Colors.textSecondary} />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Close selection"
                onPress={() => setVisible(false)}
              >
                <Ionicons name="close" size={26} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.option}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: item.value === value,
                  }}
                  onPress={() => {
                    onChange(item.value);
                    setVisible(false);
                  }}
                >
                  <Text style={styles.optionText}>{item.label}</Text>

                  {item.value === value && (
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color={Colors.primary}
                    />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
  selector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: 12,
    minHeight: 46,
  },
  selectedText: {
    fontSize: 16,
    color: Colors.text,
    flex: 1,
    marginRight: Spacing.sm,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  modal: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    maxHeight: "75%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.text,
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  optionText: {
    fontSize: 16,
    color: Colors.text,
  },
});
