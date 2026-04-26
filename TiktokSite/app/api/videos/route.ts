import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) {
    return NextResponse.json({ videos: [] });
  }

  const videos = await prisma.video.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      prompt: true,
      status: true,
      tiktokPostId: true,
      errorMessage: true,
      videoUrl: true,
      videoCaption: true,
      videoHashtags: true,
      previewMode: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ videos });
}
