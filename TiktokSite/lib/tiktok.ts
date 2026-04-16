import { prisma } from "@/lib/prisma";

type TokenResult = {
  accessToken: string;
  openId: string;
};

export async function getValidAccessToken(clerkUserId: string): Promise<TokenResult | null> {
  const tiktokAccount = await prisma.tikTokAccount.findFirst({
    where: { user: { clerkUserId } },
  });

  if (!tiktokAccount) return null;

  // Token still valid
  if (tiktokAccount.expiresAt > new Date()) {
    return { accessToken: tiktokAccount.accessToken, openId: tiktokAccount.tiktokOpenId };
  }

  // Token expired — refresh it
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
    return null;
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

  return { accessToken: refreshData.access_token, openId: tiktokAccount.tiktokOpenId };
}