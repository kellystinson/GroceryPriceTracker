/**
 * Grocery Price Tracker
 *
 * @file index.js
 * @description Provides the grocery price entry form,
 *              live pricing calculations, and saved record management.
 * @author Kelly Stinson
 */

import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import Screen from "../components/Screen";
import FormField from "../components/FormField";
import SelectField from "../components/SelectField";
import PriceRecordCard from "../components/PriceRecordCard";
import { useGrocery } from "../context/GroceryContext";
import { Colors, Spacing, BorderRadius } from "../constants/theme";
import { Units } from "../constants/units";
import { Promotions, PromotionOptions } from "../constants/promotions";
import { calculateUnitPrice, formatCurrency } from "../utils/priceCalculations";
import { getTodayDate } from "../utils/dateUtils";
import { getStoreOptions, normalizeStoreName } from "../utils/selectionOptions";

const NEW_STORE = "new-store";

/**
 * Creates default entry fields with regular pricing, ounces, and today’s local date.
 *
 * @returns {Object} Initial form values.
 */
function createInitialForm() {
  return {
    name: "",
    store: "",
    price: "",
    packageQuantity: "",
    unit: "oz",
    promotion: Promotions.REGULAR,
    date: getTodayDate(),
  };
}

/**
 * Renders the price entry form, live price preview, store selection, and saved price
 * records.
 *
 * @returns {React.JSX.Element} Rendered component.
 */
export default function GroceryItemsScreen() {
  const {
    items,
    priceRecords,
    isLoading,
    error,
    addPriceRecord,
    deletePriceRecord,
  } = useGrocery();

  const [form, setForm] = useState(createInitialForm);
  const [addingStore, setAddingStore] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  /**
   * Updates a form field and clears previous validation and success messages.
   *
   * @param {string} field - Form property to update.
   * @param {string} value - New field value.
   */
  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFormError("");
    setSuccessMessage("");
  }

  const existingStores = getStoreOptions(priceRecords);
  const selectedStoreKey = `store:${normalizeStoreName(form.store)}`;
  // Keep the selected store available even if its last record was deleted.
  const storeOptions = [...existingStores];
  if (
    !addingStore &&
    form.store &&
    !storeOptions.some((option) => option.value === selectedStoreKey)
  ) {
    storeOptions.push({ value: selectedStoreKey, label: form.store });
    storeOptions.sort((a, b) => a.label.localeCompare(b.label));
  }
  storeOptions.push({ value: NEW_STORE, label: "+ Add New Store" });

  /**
   * Selects an existing retailer or enables entry of a new store.
   *
   * @param {string} value - Store option key or add-new sentinel.
   */
  function handleStoreChange(value) {
    if (value === NEW_STORE) {
      setAddingStore(true);
      updateField("store", "");
    } else {
      setAddingStore(false);
      updateField(
        "store",
        storeOptions.find((option) => option.value === value)?.label || "",
      );
    }
  }

  // Calculate the unit price as the user enters values.
  let preview = null;

  try {
    preview = calculateUnitPrice(form);
  } catch {
    // Incomplete or invalid input does not have a preview.
  }

  /**
   * Validates and saves the entry, then resets the form to today while retaining the
   * store. Reports errors without clearing the form.
   *
   * @returns {Promise<void>} Resolves after the save attempt finishes.
   */
  async function handleSave() {
    if (isSaving) return;

    setFormError("");
    setSuccessMessage("");

    if (!form.name.trim()) {
      setFormError("Please enter a grocery item name.");
      return;
    }

    if (!form.store.trim()) {
      setFormError("Please enter a store name.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(form.price.trim())) {
      setFormError("Please enter a valid price with up to two decimal places.");
      return;
    }

    if (!/^\d+(\.\d+)?$/.test(form.packageQuantity.trim())) {
      setFormError("Please enter a valid package size.");
      return;
    }

    if (!preview) {
      setFormError("Please enter a valid price and package size.");
      return;
    }

    if (form.date > getTodayDate()) {
      setFormError("The observation date cannot be in the future.");
      return;
    }

    setIsSaving(true);

    try {
      const store =
        existingStores.find((option) => option.value === selectedStoreKey)
          ?.label || form.store.trim();
      await addPriceRecord({ ...form, store });

      // Reset the date to the local day of the successful save.
      setForm({ ...createInitialForm(), store, date: getTodayDate() });
      setAddingStore(false);
      setSuccessMessage("Grocery price saved successfully.");

      Keyboard.dismiss();
    } catch (err) {
      setFormError(err.message || "Unable to save price.");
    } finally {
      setIsSaving(false);
    }
  }

  /**
   * Prompts for confirmation before deleting a saved price record.
   *
   * @param {string} recordId - Identifier of the record to delete.
   */
  function handleDelete(recordId) {
    Alert.alert(
      "Delete Price",
      "Are you sure you want to delete this price record?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deletePriceRecord(recordId);
              setSuccessMessage("Price record deleted.");
            } catch {
              Alert.alert("Error", "Unable to delete the price record.");
            }
          },
        },
      ],
    );
  }

  const sortedRecords = [...priceRecords].sort(
    (first, second) =>
      second.date.localeCompare(first.date) ||
      second.createdAt.localeCompare(first.createdAt),
  );

  if (isLoading) {
    return (
      <Screen>
        <ActivityIndicator size="large" color={Colors.primary} />

        <Text style={styles.description}>Loading grocery data...</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>Add a Price</Text>

      <Text style={styles.description}>
        Record grocery prices to compare deals and track changes over time.
      </Text>

      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.formCard}>
        <FormField
          label="Grocery Item"
          placeholder="e.g. Cheerios Original"
          value={form.name}
          autoCapitalize="words"
          editable={!isSaving}
          onChangeText={(value) => updateField("name", value)}
        />

        <SelectField
          label="Store"
          value={addingStore ? NEW_STORE : form.store ? selectedStoreKey : ""}
          options={storeOptions}
          disabled={isSaving}
          onChange={handleStoreChange}
        />
        {addingStore && (
          <FormField
            label="New Store Name"
            placeholder="e.g. Publix"
            value={form.store}
            autoCapitalize="words"
            editable={!isSaving}
            onChangeText={(value) => updateField("store", value)}
          />
        )}

        <FormField
          label="Package Price ($)"
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={form.price}
          editable={!isSaving}
          onChangeText={(value) => updateField("price", value)}
        />

        <View style={styles.row}>
          <View style={styles.sizeColumn}>
            <FormField
              label="Package Size"
              placeholder="e.g. 18"
              keyboardType="decimal-pad"
              value={form.packageQuantity}
              editable={!isSaving}
              onChangeText={(value) => updateField("packageQuantity", value)}
            />
          </View>

          <View style={styles.unitColumn}>
            <SelectField
              label=""
              value={form.unit}
              options={Units}
              onChange={(value) => updateField("unit", value)}
            />
          </View>
        </View>

        <SelectField
          label="Promotion"
          value={form.promotion}
          options={PromotionOptions}
          onChange={(value) => updateField("promotion", value)}
        />

        <FormField
          label="Date (YYYY-MM-DD)"
          placeholder="YYYY-MM-DD"
          value={form.date}
          autoCorrect={false}
          editable={!isSaving}
          onChangeText={(value) => updateField("date", value)}
        />

        {preview && (
          <View style={styles.preview}>
            <Text style={styles.previewLabel}>Effective Unit Price</Text>

            <Text style={styles.previewPrice}>
              {formatCurrency(preview.unitPrice, 3)}
              {" / "}
              {preview.unit}
            </Text>

            <Text style={styles.previewDetails}>
              {preview.packageCount}{" "}
              {preview.packageCount === 1 ? "package" : "packages"}
              {" · "}
              {formatCurrency(preview.totalCost)} total
            </Text>

            <Text style={styles.previewDetails}>
              Total quantity: {Number(preview.totalQuantity.toFixed(3))}{" "}
              {preview.unit}
            </Text>
          </View>
        )}

        {formError !== "" && <Text style={styles.error}>{formError}</Text>}

        {successMessage !== "" && (
          <Text style={styles.success}>{successMessage}</Text>
        )}

        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.disabledButton]}
          accessibilityRole="button"
          disabled={isSaving}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? "Saving..." : "Save Price"}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>
        Saved Prices ({priceRecords.length})
      </Text>

      {sortedRecords.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.description}>
            No grocery prices saved yet. Add your first price using the form
            above.
          </Text>
        </View>
      ) : (
        sortedRecords.map((record) => (
          <PriceRecordCard
            key={record.id}
            record={record}
            itemName={
              items.find((item) => item.id === record.itemId)?.name ||
              "Unknown Item"
            }
            onDelete={handleDelete}
          />
        ))
      )}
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
    marginBottom: Spacing.md,
  },
  formCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  sizeColumn: {
    flex: 1,
  },
  unitColumn: {
    flex: 1.5,
  },
  preview: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.primary,
  },
  previewPrice: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.primary,
    marginVertical: Spacing.xs,
  },
  previewDetails: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 20,
  },
  error: {
    fontSize: 14,
    color: Colors.error,
    marginBottom: Spacing.md,
  },
  success: {
    fontSize: 14,
    color: Colors.success,
    marginBottom: Spacing.md,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.white,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.text,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  emptyState: {
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
  },
});
