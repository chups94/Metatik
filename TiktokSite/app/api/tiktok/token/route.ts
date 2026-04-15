import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.N8N_API_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = request.nextUrl.searchParams.get("userId");
  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }

  const tiktokAccount = await prisma.tikTokAccount.findFirst({
    where: { user: { clerkUserId: userId } },
  });

  if (!tiktokAccount) {
    return NextResponse.json({ error: "No TikTok account linked" }, { status: 404 });
  }

  if (tiktokAccount.expiresAt < new Date()) {
    try {
      const refreshResponse = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_key: process.env.TIKTOK_CLIENT_KEY!,
          client_secret: process.env.TIKTOK_CLIENT_SECRET!,
          grant_type: "refresh_token",
          refresh_token: tiktokAccount.refreshToken,
        }),
      });

      const refreshData = await refreshResponse.json();

      if (refreshData.error) {
        return NextResponse.json(
          { error: "Token refresh failed", details: refreshData },
          { status: 401 },
        );
      }

      await prisma.tikTokAccount.update({
        where: { id: tiktokAccount.id },
        data: {
          accessToken: refreshData.access_token,
          refreshToken: refreshData.refresh_token,
          expiresAt: new Date(Date.now() + refreshData.expires_in * 1000),
          refreshExpiresAt: new Date(Date.now() + refreshData.refresh_expires_in * 1000),
        },
      });

      return NextResponse.json({
        access_token: refreshData.access_token,
        open_id: tiktokAccount.tiktokOpenId,
      });
    } catch (error) {
      return NextResponse.json({ error: "Token refresh failed" }, { status: 500 });
    }
  }

  return NextResponse.json({
    access_token: tiktokAccount.accessToken,
    open_id: tiktokAccount.tiktokOpenId,
  });
}
