/**
 * Grocery Price Tracker
 *
 * @file priceCalculations.js
 * @description Calculates effective grocery unit prices, promotional
 *              pricing, measurement conversions, and price changes.
 * @author Kelly Stinson
 */

import { Units, BaseUnits } from "../constants/units.js";
import { PromotionOptions } from "../constants/promotions.js";

/**
 * Finds the definition for a supported measurement unit.
 *
 * @param {string} unit - Unit identifier.
 * @returns {Object|undefined} Matching definition, or undefined if not found.
 */
export function getUnit(unit) {
  return Units.find((item) => item.value === unit);
}

/**
 * Determines whether both units belong to the same measurement category.
 *
 * @param {string} firstUnit - First unit identifier.
 * @param {string} secondUnit - Second unit identifier.
 * @returns {boolean} Whether the units are compatible.
 */
export function areUnitsCompatible(firstUnit, secondUnit) {
  const first = getUnit(firstUnit);
  const second = getUnit(secondUnit);

  return Boolean(first && second && first.category === second.category);
}

/**
 * Converts a positive quantity to the base unit of its measurement category.
 *
 * @param {number|string} quantity - Package quantity.
 * @param {string} unit - Original unit identifier.
 * @returns {{{quantity: number, unit: string, category: string}}} Normalized quantity and measurement information.
 * @throws {Error} If the quantity or unit is invalid.
 */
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

/**
 * Calculates the effective unit price after applying the promotion and normalizing the
 * package size. Total cost is rounded to cents.
 *
 * @param {Object} record - Price record or form values.
 * @param {number|string} record.price - Price per package.
 * @param {number|string} record.packageQuantity - Quantity per package.
 * @param {string} record.unit - Measurement unit.
 * @param {string} record.promotion - Promotion identifier.
 * @returns {Object} Total cost, quantity, package count, base unit, category, and unit price.
 * @throws {Error} If the price, promotion, quantity, or unit is invalid.
 */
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

/**
 * Calculates the absolute and percentage change between two comparable unit prices.
 *
 * @param {number} currentPrice - Current unit price.
 * @param {number} previousPrice - Previous unit price.
 * @returns {{{difference: number, percentage: number}|null}} Price change, or null when either price is invalid.
 */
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

/**
 * Formats a numeric dollar amount with a fixed number of decimal places.
 *
 * @param {number} value - Amount to format.
 * @param {number} [decimals=2] - Number of decimal places.
 * @returns {string} Formatted dollar amount.
 */
export function formatCurrency(value, decimals = 2) {
  return `$${value.toFixed(decimals)}`;
}
