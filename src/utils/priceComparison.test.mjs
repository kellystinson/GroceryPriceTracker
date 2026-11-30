/**
 * Grocery Price Tracker
 *
 * @file priceComparison.test.mjs
 * @description Unit tests for store price comparisons, best deal
 *              identification, compatible measurements, and savings.
 * @author Kelly Stinson
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  getLatestStorePrices,
  comparePrices,
  calculateSavings,
} from "./priceComparison.js";

const records = [
  {
    id: "1",
    itemId: "item-1",
    store: "Publix",
    price: 5.49,
    packageQuantity: 18,
    unit: "oz",
    promotion: "bogo",
    date: "2026-11-25",
    createdAt: "2026-11-25T12:00:00Z",
  },
  {
    id: "2",
    itemId: "item-1",
    store: "Walmart",
    price: 3.99,
    packageQuantity: 18,
    unit: "oz",
    promotion: "regular",
    date: "2026-11-25",
    createdAt: "2026-11-25T12:00:00Z",
  },
  {
    id: "3",
    itemId: "item-1",
    store: "Target",
    price: 4.49,
    packageQuantity: 18,
    unit: "oz",
    promotion: "regular",
    date: "2026-11-25",
    createdAt: "2026-11-25T12:00:00Z",
  },
  {
    id: "4",
    itemId: "item-1",
    store: "Publix",
    price: 1.99,
    packageQuantity: 18,
    unit: "oz",
    promotion: "regular",
    date: "2026-11-18",
    createdAt: "2026-11-18T12:00:00Z",
  },
];

test("returns only the latest price from each store", () => {
  const result = getLatestStorePrices(records, "item-1", "oz");

  assert.equal(result.length, 3);
  assert.ok(result.some((record) => record.id === "1"));
  assert.ok(!result.some((record) => record.id === "4"));
});

test("sorts prices from lowest to highest", () => {
  const result = comparePrices(records, "item-1", "oz");

  assert.equal(result[0].store, "Publix");
  assert.equal(result[1].store, "Walmart");
  assert.equal(result[2].store, "Target");
});

test("identifies the lowest unit price", () => {
  const result = comparePrices(records, "item-1", "oz");

  assert.equal(result[0].isBest, true);
  assert.equal(result[1].isBest, false);
});

test("does not mix incompatible units", () => {
  const result = comparePrices(records, "item-1", "fl oz");

  assert.equal(result.length, 0);
});

test("returns no records for an unknown item", () => {
  const result = comparePrices(records, "unknown", "oz");

  assert.equal(result.length, 0);
});

test("matches store names regardless of capitalization", () => {
  const result = getLatestStorePrices(
    [
      ...records,
      {
        ...records[0],
        id: "5",
        store: "publix",
      },
    ],
    "item-1",
    "oz",
  );

  assert.equal(result.length, 3);
});

test("recognizes tied lowest prices", () => {
  const result = comparePrices(
    [
      records[0],
      {
        ...records[0],
        id: "6",
        store: "Another Store",
      },
    ],
    "item-1",
    "oz",
  );

  assert.equal(result[0].isBest, true);
  assert.equal(result[1].isBest, true);
});

test("calculates percentage savings", () => {
  assert.equal(calculateSavings(3, 4), 25);
});

test("compares different compatible package sizes", () => {
  const riceRecords = [
    {
      ...records[0],
      store: "Publix",
      price: 4.99,
      packageQuantity: 2,
      unit: "lb",
      promotion: "regular",
    },
    {
      ...records[1],
      store: "Walmart",
      price: 5.99,
      packageQuantity: 48,
      unit: "oz",
      promotion: "regular",
    },
  ];

  const result = comparePrices(riceRecords, "item-1", "oz");

  assert.equal(result[0].store, "Walmart");
  assert.equal(result[0].isBest, true);
});
