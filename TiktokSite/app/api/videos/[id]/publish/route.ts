import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getValidAccessToken } from "@/lib/tiktok";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    include: { tiktokAccount: true },
  });
  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const video = await prisma.video.findUnique({ where: { id } }) as any;
  if (!video || video.userId !== user.id) {
    return NextResponse.json({ error: "Video not found." }, { status: 404 });
  }

  if (video.status !== "ready_to_review") {
    return NextResponse.json(
      { error: `Cannot publish video with status "${video.status}".` },
      { status: 400 },
    );
  }

  if (!video.videoUrl) {
    return NextResponse.json({ error: "No video URL available." }, { status: 400 });
  }

  if (!user.tiktokAccount) {
    return NextResponse.json({ error: "No TikTok account linked." }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const caption: string = body.caption ?? video.videoCaption ?? "";
  const hashtags: string = body.hashtags ?? video.videoHashtags ?? "";

  const tokenResult = await getValidAccessToken(userId);
  if (!tokenResult) {
    return NextResponse.json(
      { error: "Could not retrieve a valid TikTok token. Please re-link your account." },
      { status: 400 },
    );
  }

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    `https://${request.headers.get("host")}`;

  const webhookUrl =
    process.env.N8N_PUBLISH_WEBHOOK_URL ??
    (process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL ?? "").replace("generate-video", "publish-video");

  if (!webhookUrl) {
    await prisma.video.update({
      where: { id },
      data: { status: "failed", errorMessage: "Publish webhook URL not configured." },
    });
    return NextResponse.json({ error: "Publish pipeline not configured." }, { status: 500 });
  }

  const webhookSecret =
    process.env.N8N_WEBHOOK_SECRET ?? "wh_MetaTik2026_xK9qP3mZnR7";

  try {
    const webhookRes = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "X-Webhook-Secret": webhookSecret,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        videoId: video.id,
        videoUrl: video.videoUrl,
        caption,
        hashtags,
        tiktokAccessToken: tokenResult.accessToken,
        tiktokOpenId: user.tiktokAccount.tiktokOpenId,
        callbackUrl: `${appUrl}/api/videos/${video.id}/callback`,
      }),
      cache: "no-store",
    });

    if (!webhookRes.ok) {
      await prisma.video.update({
        where: { id },
        data: { status: "failed", errorMessage: `Publish webhook failed: ${webhookRes.status}` },
      });
      return NextResponse.json({ error: "Failed to trigger publish pipeline." }, { status: 502 });
    }
  } catch {
    await prisma.video.update({
      where: { id },
      data: { status: "failed", errorMessage: "Network error reaching publish webhook." },
    });
    return NextResponse.json({ error: "Could not reach the publish pipeline." }, { status: 502 });
  }

  await prisma.video.update({
    where: { id },
    data: {
      status: "publishing",
      videoCaption: caption || null,
      videoHashtags: hashtags || null,
    },
  });

  return NextResponse.json({ success: true });
}
