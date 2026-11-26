import { Units, BaseUnits } from "../constants/units.js";
import { PromotionOptions } from "../constants/promotions.js";

// Find the definition for a unit of measurement.
export function getUnit(unit) {
  return Units.find((item) => item.value === unit);
}

// Determine whether two units can be compared.
export function areUnitsCompatible(firstUnit, secondUnit) {
  const first = getUnit(firstUnit);
  const second = getUnit(secondUnit);

  return Boolean(first && second && first.category === second.category);
}

// Convert a quantity to its standard measurement unit.
export function normalizeQuantity(quantity, unit) {
  const definition = getUnit(unit);
  const amount = Number(quantity);

  if (!definition || !Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid quantity or unit of measurement.");
  }

  return {
    quantity: amount * definition.factor,
    unit: BaseUnits[definition.category],
    category: definition.category,
  };
}

// Calculate the effective price after applying a promotion.
export function calculateUnitPrice(record) {
  const price = Number(record.price);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Price must be greater than zero.");
  }

  const promotion = PromotionOptions.find(
    (item) => item.value === record.promotion,
  );

  if (!promotion) {
    throw new Error("Invalid promotion type.");
  }

  const normalized = normalizeQuantity(record.packageQuantity, record.unit);

  const packagePriceCents = Math.round(price * 100);

  const totalCost =
    Math.round(packagePriceCents * promotion.priceMultiplier) / 100;

  const totalQuantity = normalized.quantity * promotion.packageMultiplier;

  return {
    totalCost,
    totalQuantity,
    packageCount: promotion.packageMultiplier,
    unit: normalized.unit,
    category: normalized.category,
    unitPrice: totalCost / totalQuantity,
  };
}

// Calculate the change between two comparable prices.
export function calculatePriceChange(currentPrice, previousPrice) {
  if (
    !Number.isFinite(currentPrice) ||
    !Number.isFinite(previousPrice) ||
    currentPrice < 0 ||
    previousPrice <= 0
  ) {
    return null;
  }

  const difference = currentPrice - previousPrice;

  return {
    difference,
    percentage: (difference / previousPrice) * 100,
  };
}

// Format a dollar amount for display.
export function formatCurrency(value, decimals = 2) {
  return `$${value.toFixed(decimals)}`;
}
