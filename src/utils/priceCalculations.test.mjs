/**
 * Grocery Price Tracker
 *
 * @file priceCalculations.test.mjs
 * @description Unit tests for promotional pricing, unit price calculations,
 *              measurement conversions, validation, and price changes.
 * @author Kelly Stinson
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateUnitPrice,
  normalizeQuantity,
  areUnitsCompatible,
  calculatePriceChange,
} from "./priceCalculations.js";

import { Promotions } from "../constants/promotions.js";

const sampleRecord = {
  price: 5.49,
  packageQuantity: 18,
  unit: "oz",
  promotion: Promotions.REGULAR,
};

function approximatelyEqual(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 0.000001);
}

test("calculates regular unit price", () => {
  const result = calculateUnitPrice(sampleRecord);

  assert.equal(result.totalCost, 5.49);
  assert.equal(result.totalQuantity, 18);
  approximatelyEqual(result.unitPrice, 0.305);
});

test("calculates BOGO unit price", () => {
  const result = calculateUnitPrice({
    ...sampleRecord,
    promotion: Promotions.BOGO,
  });

  assert.equal(result.totalCost, 5.49);
  assert.equal(result.totalQuantity, 36);
  approximatelyEqual(result.unitPrice, 0.1525);
});

test("calculates BOGO 50 percent off", () => {
  const result = calculateUnitPrice({
    ...sampleRecord,
    promotion: Promotions.BOGO_HALF,
  });

  assert.equal(result.totalCost, 8.24);
  assert.equal(result.totalQuantity, 36);
  approximatelyEqual(result.unitPrice, 8.24 / 36);
});

test("converts pounds to ounces", () => {
  const result = normalizeQuantity(2, "lb");

  assert.equal(result.quantity, 32);
  assert.equal(result.unit, "oz");
});

test("converts gallons to fluid ounces", () => {
  const result = normalizeQuantity(1, "gal");

  assert.equal(result.quantity, 128);
  assert.equal(result.unit, "fl oz");
});

test("converts grams to ounces", () => {
  const result = normalizeQuantity(28.349523125, "g");

  approximatelyEqual(result.quantity, 1);
});

test("converts liters to fluid ounces", () => {
  const result = normalizeQuantity(1, "L");

  approximatelyEqual(result.quantity, 33.8140227);
});

test("recognizes compatible units", () => {
  assert.equal(areUnitsCompatible("lb", "oz"), true);
  assert.equal(areUnitsCompatible("gal", "fl oz"), true);
});

test("rejects incompatible units", () => {
  assert.equal(areUnitsCompatible("oz", "fl oz"), false);
  assert.equal(areUnitsCompatible("lb", "count"), false);
});

test("rejects zero package quantity", () => {
  assert.throws(() => normalizeQuantity(0, "oz"));
});

test("rejects negative price", () => {
  assert.throws(() =>
    calculateUnitPrice({
      ...sampleRecord,
      price: -1,
    }),
  );
});

test("rejects invalid promotion", () => {
  assert.throws(() =>
    calculateUnitPrice({
      ...sampleRecord,
      promotion: "invalid",
    }),
  );
});

test("calculates percentage price increase", () => {
  const result = calculatePriceChange(6, 5);

  assert.equal(result.difference, 1);
  assert.equal(result.percentage, 20);
});

test("calculates percentage price decrease", () => {
  const result = calculatePriceChange(4, 5);

  assert.equal(result.difference, -1);
  assert.equal(result.percentage, -20);
});

test("handles unavailable previous price", () => {
  assert.equal(calculatePriceChange(5, 0), null);
});
