export const dynamic = "force-static";

export async function GET() {
  return new Response(
    "tiktok-developers-site-verification=KkB1uQ4oXwwmPSheP1qceTEXhfGRM0Qb",
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    }
  );
}
