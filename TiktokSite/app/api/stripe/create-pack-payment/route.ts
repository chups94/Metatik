export const dynamic = "force-dynamic";

import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { PACK_VIDEOS, PACK_PRICES_EUR } from "@/lib/stripe-prices";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { priceId } = body as { priceId: string };

  const packVideos = PACK_VIDEOS[priceId];
  const packAmount = PACK_PRICES_EUR[priceId];

  if (!packVideos || !packAmount) {
    return NextResponse.json({ error: "Pack invalide." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const sub = await db.subscription.findUnique({ where: { userId: user.id } });

  // Ensure Stripe customer
  let customerId = sub?.stripeCustomerId as string | undefined;
  if (!customerId) {
    const customer = await getStripe().customers.create({
      email: user.email,
      metadata: { userId: user.id, clerkUserId: userId },
    });
    customerId = customer.id;
    if (sub) {
      await db.subscription.update({ where: { userId: user.id }, data: { stripeCustomerId: customerId } });
    }
  }

  const paymentIntent = await getStripe().paymentIntents.create({
    amount: packAmount,
    currency: "eur",
    customer: customerId,
    automatic_payment_methods: { enabled: true },
    metadata: {
      userId: user.id,
      packPriceId: priceId,
      packVideos: String(packVideos),
    },
  });

  return NextResponse.json({ clientSecret: paymentIntent.client_secret });
}
