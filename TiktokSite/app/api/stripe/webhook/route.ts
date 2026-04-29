export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { PRICE_TO_PLAN } from "@/lib/stripe-prices";
import { nextMonthStart } from "@/lib/plans";
import Stripe from "stripe";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

function getSubscriptionPeriodEnd(sub: Stripe.Subscription): Date | null {
  const end = sub.items.data[0]?.current_period_end;
  return end ? new Date(end * 1000) : null;
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;

        // In Stripe v22, subscription is nested under parent.subscription_details.subscription
        const subRef = invoice.parent?.subscription_details?.subscription;
        if (!subRef) break;

        const subscriptionId = typeof subRef === "string" ? subRef : subRef.id;
        const subscription = await getStripe().subscriptions.retrieve(subscriptionId);
        const priceId = subscription.items.data[0]?.price.id;
        const plan = PRICE_TO_PLAN[priceId ?? ""];
        if (!plan) break;

        const customerId = typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer.id;
        const periodEnd = getSubscriptionPeriodEnd(subscription);

        const existingSub = await db.subscription.findFirst({ where: { stripeCustomerId: customerId } });
        if (!existingSub) break;

        const isRenewal = invoice.billing_reason === "subscription_cycle";

        await db.subscription.update({
          where: { id: existingSub.id },
          data: {
            plan,
            stripeSubscriptionId: subscription.id,
            stripePriceId: priceId,
            stripeCurrentPeriodEnd: periodEnd,
            cancelAtPeriodEnd: false,
            ...(isRenewal ? { videosUsedThisMonth: 0, quotaResetAt: nextMonthStart() } : {}),
          },
        });
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer.id;
        const priceId = subscription.items.data[0]?.price.id;
        const plan = PRICE_TO_PLAN[priceId ?? ""];
        const periodEnd = getSubscriptionPeriodEnd(subscription);

        const existingSub = await db.subscription.findFirst({ where: { stripeCustomerId: customerId } });
        if (!existingSub) break;

        await db.subscription.update({
          where: { id: existingSub.id },
          data: {
            ...(plan ? { plan, stripePriceId: priceId } : {}),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
            ...(periodEnd ? { stripeCurrentPeriodEnd: periodEnd } : {}),
          },
        });
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer.id;

        const existingSub = await db.subscription.findFirst({ where: { stripeCustomerId: customerId } });
        if (!existingSub) break;

        await db.subscription.update({
          where: { id: existingSub.id },
          data: {
            plan: "free",
            stripeSubscriptionId: null,
            stripePriceId: null,
            stripeCurrentPeriodEnd: null,
            cancelAtPeriodEnd: false,
          },
        });
        break;
      }

      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const { userId, packVideos } = paymentIntent.metadata ?? {};
        if (!userId || !packVideos) break;

        const videos = parseInt(packVideos, 10);
        if (isNaN(videos) || videos <= 0) break;

        const sub = await db.subscription.findUnique({ where: { userId } });
        if (!sub) break;

        await db.subscription.update({
          where: { id: sub.id },
          data: { bonusVideos: { increment: videos } },
        });
        break;
      }
    }
  } catch (err) {
    console.error("Webhook handler error:", err);
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
