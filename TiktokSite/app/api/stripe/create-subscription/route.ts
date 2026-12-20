export const dynamic = "force-dynamic";

import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { PRICE_TO_PLAN } from "@/lib/stripe-prices";
import { tr } from "@/lib/i18n-server";


export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { priceId } = body as { priceId: string };

  if (!priceId || !PRICE_TO_PLAN[priceId]) {
    return NextResponse.json({ error: await tr("Price ID invalide.", "Invalid price ID.") }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

  let sub = await prisma.subscription.findUnique({ where: { userId: user.id } });

  // Block if already has active subscription
  if (sub?.stripeSubscriptionId) {
    const existing = await getStripe().subscriptions.retrieve(sub.stripeSubscriptionId).catch(() => null);
    if (existing && existing.status !== "canceled") {
      return NextResponse.json(
        {
          error: await tr(
            "Vous avez déjà un abonnement actif. Gérez-le depuis les paramètres.",
            "You already have an active subscription. Manage it from your settings.",
          ),
          code: "ALREADY_SUBSCRIBED",
        },
        { status: 400 },
      );
    }
  }

  // Ensure Stripe customer
  let customerId = sub?.stripeCustomerId as string | undefined;
  if (!customerId) {
    const customer = await getStripe().customers.create({
      email: user.email,
      metadata: { userId: user.id, clerkUserId: userId },
    });
    customerId = customer.id;
    if (sub) {
      await prisma.subscription.update({ where: { userId: user.id }, data: { stripeCustomerId: customerId } });
    }
  }

  const subscription = await getStripe().subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    payment_behavior: "default_incomplete",
    payment_settings: { save_default_payment_method: "on_subscription" },
    expand: ["latest_invoice.payment_intent"],
    currency: "eur",
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const invoice = subscription.latest_invoice as any;
  const clientSecret = invoice?.payment_intent?.client_secret as string | null;

  if (!clientSecret) {
    return NextResponse.json({ error: await tr("Impossible de créer le paiement.", "Couldn't create the payment.") }, { status: 500 });
  }

  return NextResponse.json({ clientSecret, subscriptionId: subscription.id });
}
