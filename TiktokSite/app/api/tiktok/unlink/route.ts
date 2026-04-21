import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    include: { tiktokAccount: true },
  });

  if (!user?.tiktokAccount) {
    return NextResponse.json({ error: "No TikTok account linked." }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.video.deleteMany({ where: { tiktokAccountId: user.tiktokAccount.id } }),
    prisma.tikTokAccount.delete({ where: { id: user.tiktokAccount.id } }),
  ]);

  return NextResponse.json({ success: true });
}