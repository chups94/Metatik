import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json({ error: "Webhook URL is not configured." }, { status: 500 });
  }

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user?.zernioProfileId) {
    return NextResponse.json({ error: "TikTok is not connected yet." }, { status: 400 });
  }

  const body = await request.json();
  const text = String(body.text ?? "").trim();

  if (!text) {
    return NextResponse.json({ error: "Text is required." }, { status: 400 });
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      zernioProfileId: user.zernioProfileId,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    return NextResponse.json(
      { error: `n8n webhook failed (${response.status}): ${errorText}` },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
