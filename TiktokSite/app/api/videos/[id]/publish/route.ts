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

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const video = await prisma.video.findUnique({ where: { id } });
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

  const title = [caption, hashtags].filter(Boolean).join(" ").slice(0, 2200) || "MetaTik video";

  let publishId: string | null = null;
  try {
    const tiktokRes = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenResult.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        post_info: {
          title,
          privacy_level: "SELF_ONLY",
          disable_duet: false,
          disable_comment: false,
          disable_stitch: false,
          video_cover_timestamp_ms: 1000,
        },
        source_info: {
          source: "PULL_FROM_URL",
          video_url: video.videoUrl,
        },
      }),
      cache: "no-store",
    });

    const tiktokData = await tiktokRes.json();

    if (!tiktokRes.ok || tiktokData.error?.code !== "ok") {
      const errMsg = tiktokData.error?.message ?? `TikTok API error ${tiktokRes.status}`;
      await prisma.video.update({
        where: { id },
        data: { status: "failed", errorMessage: errMsg },
      });
      return NextResponse.json({ error: errMsg }, { status: 502 });
    }

    publishId = tiktokData.data?.publish_id ?? null;
  } catch {
    await prisma.video.update({
      where: { id },
      data: { status: "failed", errorMessage: "Network error reaching TikTok API." },
    });
    return NextResponse.json({ error: "Could not reach TikTok API." }, { status: 502 });
  }

  await prisma.video.update({
    where: { id },
    data: {
      status: "publishing",
      ...(publishId ? { tiktokPostId: publishId } : {}),
      videoCaption: caption || null,
      videoHashtags: hashtags || null,
    },
  });

  return NextResponse.json({ success: true, publishId });
}
