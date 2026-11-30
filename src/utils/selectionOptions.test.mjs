/**
 * Grocery Price Tracker
 *
 * @file selectionOptions.test.mjs
 * @description Unit tests for grocery item searching, alphabetical sorting,
 *              store deduplication, and selection option handling.
 * @author Kelly Stinson
 */

import test from "node:test";
import assert from "node:assert/strict";
import { filterOptions, getStoreOptions } from "./selectionOptions.js";

const items = [
  { value: "1", label: "Chicken Thighs" },
  { value: "2", label: "Milk" },
  { value: "3", label: "Chicken Breast" },
];
test("search matches partial names regardless of capitalization and sorts alphabetically", () => {
  assert.deepEqual(
    filterOptions(items, " CHICK ").map((x) => x.value),
    ["3", "1"],
  );
});
test("empty search lists every grocery item", () => {
  assert.deepEqual(
    filterOptions(items, "").map((x) => x.value),
    ["3", "1", "2"],
  );
});
test("unknown search returns no results", () => {
  assert.deepEqual(filterOptions(items, "bread"), []);
});
test("store options deduplicate case and whitespace and sort alphabetically", () => {
  assert.deepEqual(
    getStoreOptions([
      { store: "Publix" },
      { store: " publix " },
      { store: "Aldi" },
      { store: "" },
    ]),
    [
      { value: "store:aldi", label: "Aldi" },
      { value: "store:publix", label: "Publix" },
    ],
  );
});
test("store names cannot collide with the add-new option", () => {
  assert.deepEqual(getStoreOptions([{ store: "new-store" }]), [
    { value: "store:new-store", label: "new-store" },
  ]);
});
