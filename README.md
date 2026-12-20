# Metatik

**AI-generated TikTok videos, published on autopilot.**

Metatik is a SaaS web app: a user connects their TikTok account, describes the video they want (or lets a schedule do it), and an AI pipeline generates the video and posts it to TikTok. Plans and video packs are billed with Stripe.

Live: [metatik.vercel.app](https://metatik.vercel.app)

## Features

- **Sign-up and login** with Clerk.
- **TikTok account linking** through TikTok's OAuth (Login Kit), with automatic access-token refresh.
- **Video generation** from a prompt, with duration, style, tone, language and custom hashtags.
- **Preview mode**: review a generated video before it is published to TikTok.
- **Creative profiles**: reusable "personas" that guide the AI's style for a given account.
- **Scheduling**: recurring automatic videos (daily or weekly), in the user's time zone.
- **Billing**: Free, Pro and Business plans (monthly or annual) plus one-off video packs, with Stripe Checkout, the customer portal and signed webhooks.
- **Monthly quotas** per plan, with bonus videos from packs.

## Architecture

```
Browser ──▶ Next.js app (Vercel) ──▶ PostgreSQL on Neon (Prisma)
               │   ▲
               │   └── callbacks (X-Callback-Secret) ──┐
               ▼                                       │
          n8n workflow ──▶ AI video generation ──▶ TikTok Content Posting API
               ▲
   scheduler ──┘  GET /api/schedules/due (Bearer token)

Stripe ──webhook (signed)──▶ /api/stripe/webhook
Clerk  ──session──────────▶ middleware protects every private route
```

- The Next.js app handles auth, billing, quotas and the dashboard.
- Video generation runs in an **n8n** workflow. The app triggers it with a shared secret and n8n reports progress back (`generating → uploading → ready_to_review → published`) on a callback endpoint protected by another secret.
- A scheduler calls `/api/schedules/due`, which picks the due schedules, checks each user's quota and triggers generation.

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS, Framer Motion, Lucide icons |
| Auth | Clerk |
| Database | PostgreSQL (Neon) + Prisma migrations |
| Payments | Stripe (subscriptions, one-off payments, customer portal, webhooks) |
| Integrations | TikTok Login Kit and Content Posting API, n8n |
| Hosting | Vercel |

## Project structure

```
TiktokSite/
├── app/
│   ├── api/            # REST routes: videos, schedules, profiles, settings, stripe, tiktok
│   ├── dashboard/      # Videos, schedules, settings, help
│   ├── checkout/       # Stripe payment page
│   ├── profile/        # Creative profiles
│   └── privacy/, terms/
├── components/         # Landing page, app shell, generation form…
├── lib/                # Prisma client, Stripe, TikTok OAuth, plans and quotas
├── prisma/schema.prisma
└── middleware.ts       # Clerk route protection
```

## Running locally

Requirements: Node.js 20+ and a PostgreSQL database.

```bash
cd TiktokSite
npm install
cp .env.example .env      # then fill in the keys (Clerk, Stripe, TikTok, n8n)
npx prisma migrate deploy # create the tables
npm run dev               # http://localhost:3000
```

Useful scripts:

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Generate the Prisma client, apply pending migrations and build |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | Create a new migration after changing the Prisma schema |

In production, the database is Neon, added through the Vercel Marketplace: it provides `DATABASE_URL` and `DATABASE_URL_UNPOOLED`, and each deployment applies pending migrations before building.

Every environment variable is listed with a comment in [`TiktokSite/.env.example`](TiktokSite/.env.example).

## Author

Built by [chups94](https://github.com/chups94).
