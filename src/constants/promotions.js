/**
 * Grocery Price Tracker
 *
 * @file promotions.js
 * @description Defines supported promotional pricing types
 *              and their corresponding display options.
 * @author Kelly Stinson
 */

export const Promotions = {
  REGULAR: "regular",
  BOGO: "bogo",
  BOGO_HALF: "bogo_half",
};

export const PromotionOptions = [
  {
    value: Promotions.REGULAR,
    label: "Regular Price",
    packageMultiplier: 1,
    priceMultiplier: 1,
  },
  {
    value: Promotions.BOGO,
    label: "Buy One, Get One Free",
    packageMultiplier: 2,
    priceMultiplier: 1,
  },
  {
    value: Promotions.BOGO_HALF,
    label: "Buy One, Get One 50% Off",
    packageMultiplier: 2,
    priceMultiplier: 1.5,
  },
];
