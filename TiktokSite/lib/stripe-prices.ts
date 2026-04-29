export const STRIPE_PRICES = {
  pro_monthly:       process.env.STRIPE_PRICE_PRO_MONTHLY!,
  pro_annual:        process.env.STRIPE_PRICE_PRO_ANNUAL!,
  business_monthly:  process.env.STRIPE_PRICE_BUSINESS_MONTHLY!,
  business_annual:   process.env.STRIPE_PRICE_BUSINESS_ANNUAL!,
  pack_5:            process.env.STRIPE_PRICE_PACK_5!,
  pack_15:           process.env.STRIPE_PRICE_PACK_15!,
  pack_50:           process.env.STRIPE_PRICE_PACK_50!,
} as const;

export const PRICE_TO_PLAN: Record<string, string> = {
  [process.env.STRIPE_PRICE_PRO_MONTHLY!]:      "pro",
  [process.env.STRIPE_PRICE_PRO_ANNUAL!]:        "pro",
  [process.env.STRIPE_PRICE_BUSINESS_MONTHLY!]:  "business",
  [process.env.STRIPE_PRICE_BUSINESS_ANNUAL!]:   "business",
};

export const PACK_VIDEOS: Record<string, number> = {
  [process.env.STRIPE_PRICE_PACK_5!]:  5,
  [process.env.STRIPE_PRICE_PACK_15!]: 15,
  [process.env.STRIPE_PRICE_PACK_50!]: 50,
};

export const PACK_PRICES_EUR: Record<string, number> = {
  [process.env.STRIPE_PRICE_PACK_5!]:  499,
  [process.env.STRIPE_PRICE_PACK_15!]: 1299,
  [process.env.STRIPE_PRICE_PACK_50!]: 3499,
};
