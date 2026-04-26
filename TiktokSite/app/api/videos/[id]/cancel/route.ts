import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: NextRequest,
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
      { error: `Cannot cancel video with status "${video.status}".` },
      { status: 400 },
    );
  }

  await prisma.video.update({
    where: { id },
    data: { status: "cancelled" },
  });

  return NextResponse.json({ success: true });
}
