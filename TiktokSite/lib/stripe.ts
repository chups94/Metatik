/*
 * Stripe lazy singleton.
 *
 * Required env vars (add to .env.local and Vercel):
 *
 * STRIPE_SECRET_KEY=sk_test_...
 * NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
 * STRIPE_WEBHOOK_SECRET=whsec_...
 *
 * Price IDs (create products in Stripe Dashboard, then paste IDs):
 * STRIPE_PRICE_PRO_MONTHLY=price_xxx        # Pro 19.99 EUR/mois recurring
 * STRIPE_PRICE_PRO_ANNUAL=price_xxx         # Pro 191.88 EUR/an recurring (= 15.99/mois)
 * STRIPE_PRICE_BUSINESS_MONTHLY=price_xxx   # Business 49.99 EUR/mois recurring
 * STRIPE_PRICE_BUSINESS_ANNUAL=price_xxx    # Business 479.88 EUR/an recurring (= 39.99/mois)
 * STRIPE_PRICE_PACK_5=price_xxx             # Pack 5 vidéos 4.99 EUR one-time
 * STRIPE_PRICE_PACK_15=price_xxx            # Pack 15 vidéos 12.99 EUR one-time
 * STRIPE_PRICE_PACK_50=price_xxx            # Pack 50 vidéos 34.99 EUR one-time
 */

import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-04-22.dahlia",
      typescript: true,
    });
  }
  return _stripe;
}
