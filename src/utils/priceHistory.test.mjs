/**
 * Grocery Price Tracker
 *
 * @file priceHistory.test.mjs
 * @description Unit tests for historical pricing, store filtering,
 *              chronological sorting, and price change calculations.
 * @author Kelly Stinson
 */

import test from "node:test";
import assert from "node:assert/strict";
import { Promotions } from "../constants/promotions.js";
import { getPriceHistory, summarizeHistory } from "./priceHistory.js";

const base = {
  itemId: "chicken",
  store: "Publix",
  price: 4,
  packageQuantity: 1,
  unit: "lb",
  promotion: Promotions.REGULAR,
  date: "2026-11-01",
  createdAt: "2026-11-01T12:00:00Z",
};
const record = (id, overrides = {}) => ({ ...base, id, ...overrides });
const records = [
  record("a"),
  record("b", { price: 5, date: "2026-11-15" }),
  record("c", { store: "Aldi", price: 3, date: "2026-11-20" }),
  record("d", {
    store: "publix",
    price: 8,
    packageQuantity: 2,
    date: "2026-11-30",
  }),
];
const history = (input = records, store = "") =>
  getPriceHistory(input, "chicken", "lb", store);

test("history sorts newest first and retains every observation", () =>
  assert.deepEqual(
    history().map((r) => r.id),
    ["d", "c", "b", "a"],
  ));
test("compares successive prices within the same store ignoring capitalization", () => {
  const result = history();
  assert.equal(result[0].change.percentage, -20);
  assert.equal(result[1].change, null);
  assert.equal(result[2].change.percentage, 25);
  assert.equal(result[3].change, null);
});
test("filters by store", () =>
  assert.deepEqual(
    history(records, "publix").map((r) => r.id),
    ["d", "b", "a"],
  ));
test("excludes other items and incompatible units", () =>
  assert.equal(
    history([
      ...records,
      record("x", { itemId: "milk" }),
      record("y", { unit: "count" }),
    ]).length,
    4,
  ));
test("normalizes different package sizes and promotions", () => {
  const result = history([
    record("a"),
    record("b", { price: 8, promotion: Promotions.BOGO, date: "2026-11-30" }),
  ]);
  assert.equal(result[0].change.percentage, 0);
});
test("uses creation time to order observations on the same date", () => {
  const result = history([
    record("b", { createdAt: "2026-11-01T14:00:00Z", price: 5 }),
    record("a"),
  ]);
  assert.equal(result[0].id, "b");
  assert.equal(result[0].change.percentage, 25);
});
test("summarizes lowest, highest and latest prices", () => {
  const result = summarizeHistory(history());
  assert.equal(result.latest.id, "d");
  assert.equal(result.lowest, 3 / 16);
  assert.equal(result.highest, 5 / 16);
});
test("handles empty history", () =>
  assert.equal(summarizeHistory(history([])), null));
