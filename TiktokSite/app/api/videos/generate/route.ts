import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getValidAccessToken } from "@/lib/tiktok";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const prompt = String(body.prompt ?? "").trim();

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }

  const duration = Number(body.duration) || 8;
  const style: string | null = body.style || null;
  const tone: string | null = body.tone || null;
  const language: string = body.language || "fr";
  const customHashtags: string[] = Array.isArray(body.customHashtags) ? body.customHashtags : [];
  const previewMode: boolean = Boolean(body.previewMode);

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    include: { tiktokAccount: true },
  });

  if (!user?.tiktokAccount) {
    return NextResponse.json(
      { error: "No TikTok account linked. Please connect your TikTok account first.", code: "NO_TIKTOK" },
      { status: 400 },
    );
  }

  const profile = await db.creativeProfile.findUnique({ where: { userId: user.id } }) as {
    description: string | null;
    style: string | null;
    tone: string | null;
    language: string;
  } | null;

  const tokenResult = await getValidAccessToken(userId);
  if (!tokenResult) {
    return NextResponse.json(
      { error: "Could not retrieve a valid TikTok token. Please re-link your account.", code: "TOKEN_ERROR" },
      { status: 400 },
    );
  }

  const video = await prisma.video.create({
    data: {
      userId: user.id,
      tiktokAccountId: user.tiktokAccount.id,
      prompt,
      status: "pending",
      duration,
      style: style || profile?.style || null,
      tone: tone || profile?.tone || null,
      language: language || profile?.language || "fr",
      previewMode,
    },
  });

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    `https://${request.headers.get("host")}`;

  const callbackUrl = `${appUrl}/api/videos/${video.id}/callback`;

  const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;
  if (!webhookUrl) {
    await prisma.video.update({
      where: { id: video.id },
      data: { status: "failed", errorMessage: "Webhook URL not configured." },
    });
    return NextResponse.json({ error: "Generation pipeline not configured." }, { status: 500 });
  }

  try {
    const webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Secret": process.env.N8N_WEBHOOK_SECRET ?? "",
      },
      body: JSON.stringify({
        videoId: video.id,
        prompt,
        useDirectApi: !previewMode,
        previewMode,
        tiktokOpenId: tokenResult.openId,
        tiktokAccessToken: tokenResult.accessToken,
        callbackUrl,
        options: {
          duration,
          style: style || profile?.style || "auto",
          tone: tone || profile?.tone || "auto",
          language: language || profile?.language || "fr",
          customHashtags,
          creativeProfile: profile?.description || null,
        },
        message: { text: prompt },
      }),
      cache: "no-store",
    });

    if (!webhookResponse.ok) {
      await prisma.video.update({
        where: { id: video.id },
        data: { status: "failed", errorMessage: `Webhook failed: ${webhookResponse.status}` },
      });
      return NextResponse.json({ error: "Failed to trigger generation pipeline." }, { status: 502 });
    }
  } catch {
    await prisma.video.update({
      where: { id: video.id },
      data: { status: "failed", errorMessage: "Network error reaching n8n." },
    });
    return NextResponse.json({ error: "Could not reach the generation pipeline." }, { status: 502 });
  }

  await prisma.video.update({
    where: { id: video.id },
    data: { status: "generating" },
  });

  return NextResponse.json({ videoId: video.id, status: "generating" });
}
