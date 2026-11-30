/**
 * Grocery Price Tracker
 *
 * @file SearchableSelectField.js
 * @description Provides a reusable searchable selection field
 *              with case-insensitive item filtering.
 * @author Kelly Stinson
 */

import { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors, Spacing, BorderRadius } from "../constants/theme";
import { filterOptions } from "../utils/selectionOptions";

const PAGE_SIZE = 12;

/**
 * Renders a controlled grocery selector with search, explicit selection, and incremental
 * result display.
 *
 * @param {Object} props - Component properties.
 * @param {string} props.label - Field label.
 * @param {string} props.value - Selected option key, or empty for no selection.
 * @param {Object[]} props.options - Options with value and label properties.
 * @param {function(string): void} props.onChange - Receives selected key or empty string when cleared.
 * @returns {React.JSX.Element} Rendered component.
 */
export default function SearchableSelectField({
  label,
  value,
  options,
  onChange,
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const inputRef = useRef(null);
  const selected = options.find((option) => option.value === value);
  const matches = filterOptions(options, query);

  /**
   * Expands the selector and resets search and result limit if currently closed.
   */
  function open() {
    if (!expanded) {
      setQuery("");
      setLimit(PAGE_SIZE);
      setExpanded(true);
    }
  }

  /**
   * Collapses the options, blurs the input, and dismisses the keyboard.
   */
  function close() {
    setExpanded(false);
    inputRef.current?.blur();
    Keyboard.dismiss();
  }

  /**
   * Updates search text, resets the result limit, and clears any existing selection.
   *
   * @param {string} text - New search text.
   */
  function changeQuery(text) {
    setQuery(text);
    setLimit(PAGE_SIZE);
    setExpanded(true);
    if (value) onChange("");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.field}>
        <Ionicons
          name="search-outline"
          size={20}
          color={Colors.textSecondary}
        />
        <TextInput
          ref={inputRef}
          style={styles.input}
          accessibilityLabel={label}
          placeholder="Search grocery items..."
          placeholderTextColor={Colors.textSecondary}
          value={expanded ? query : selected?.label || ""}
          onFocus={open}
          onChangeText={changeQuery}
          autoCorrect={false}
          returnKeyType="search"
        />
        {(query && expanded) || selected ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Clear grocery search"
            style={styles.action}
            onPress={() => {
              changeQuery("");
              inputRef.current?.focus();
            }}
          >
            <Ionicons
              name="close-circle-outline"
              size={22}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={
            expanded ? "Close grocery options" : "Show grocery options"
          }
          accessibilityState={{ expanded }}
          style={styles.action}
          onPress={() => {
            if (expanded) close();
            else {
              open();
              inputRef.current?.focus();
            }
          }}
        >
          <Ionicons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={20}
            color={Colors.textSecondary}
          />
        </TouchableOpacity>
      </View>
      {expanded && (
        <View style={styles.options}>
          {matches.slice(0, limit).map((option) => (
            <TouchableOpacity
              key={option.value}
              style={styles.option}
              accessibilityRole="button"
              accessibilityState={{ selected: option.value === value }}
              onPress={() => {
                onChange(option.value);
                setQuery("");
                close();
              }}
            >
              <Text style={styles.optionText}>{option.label}</Text>
              {option.value === value && (
                <Ionicons
                  name="checkmark-circle"
                  size={22}
                  color={Colors.primary}
                />
              )}
            </TouchableOpacity>
          ))}
          {matches.length === 0 && (
            <Text style={styles.message}>No matching grocery items.</Text>
          )}
          {matches.length > limit && (
            <TouchableOpacity
              style={styles.option}
              accessibilityRole="button"
              onPress={() => setLimit((n) => n + PAGE_SIZE)}
            >
              <Text style={styles.more}>
                Show more ({matches.length - limit} remaining)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.md },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingLeft: 12,
    paddingRight: 4,
    minHeight: 46,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 12,
  },
  action: {
    minWidth: 40,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  options: {
    marginTop: Spacing.xs,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
    padding: 12,
    minHeight: 46,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  optionText: { flex: 1, fontSize: 16, color: Colors.text },
  message: { padding: 12, color: Colors.textSecondary, fontSize: 14 },
  more: { color: Colors.primary, fontWeight: "600", fontSize: 14 },
});
