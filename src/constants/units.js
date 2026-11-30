/**
 * Grocery Price Tracker
 *
 * @file units.js
 * @description Defines supported units of measure, measurement
 *              categories, and unit conversion information.
 * @author Kelly Stinson
 */

export const Units = [
  { value: "oz", label: "Ounces (oz)", category: "weight", factor: 1 },
  { value: "lb", label: "Pounds (lb)", category: "weight", factor: 16 },
  {
    value: "g",
    label: "Grams (g)",
    category: "weight",
    factor: 1 / 28.349523125,
  },
  {
    value: "kg",
    label: "Kilograms (kg)",
    category: "weight",
    factor: 1000 / 28.349523125,
  },

  {
    value: "fl oz",
    label: "Fluid ounces (fl oz)",
    category: "volume",
    factor: 1,
  },
  { value: "pt", label: "Pints (pt)", category: "volume", factor: 16 },
  { value: "qt", label: "Quarts (qt)", category: "volume", factor: 32 },
  { value: "gal", label: "Gallons (gal)", category: "volume", factor: 128 },
  {
    value: "mL",
    label: "Milliliters (mL)",
    category: "volume",
    factor: 1 / 29.5735295625,
  },
  {
    value: "L",
    label: "Liters (L)",
    category: "volume",
    factor: 1000 / 29.5735295625,
  },

  { value: "count", label: "Count", category: "quantity", factor: 1 },
];

export const BaseUnits = {
  weight: "oz",
  volume: "fl oz",
  quantity: "count",
};
