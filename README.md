# LatinaLeaks

A creator site with free and VIP creators. Built with Next.js and
PostgreSQL. Videos and photos are stored on Cloudflare R2, and VIP
memberships are sold with PayMeGate for $20 (30-day access per payment).

Ads (JuicyAds) are kept as part of the arrangement for using this code.

## What's in it

**Homepage**
- Discord and Telegram buttons top-left (set via env), the site name in the middle, and
  creator search plus Log in top-right.
- A "Get VIP" bar at the top for anyone without VIP.
- Free creators first, then a separate VIP section. VIP profile pictures are
  blurred with a lock for anyone without VIP.
- Each card shows the creator's name and view count at the bottom-left.
  New creators get a "New" badge for their first 72 hours.
- Visitors without VIP get a VIP popup once per visit, after 60 seconds on
  the site.
- Side ads (JuicyAds) shown to non-VIP users on large screens.

**Creator pages** (`/creator_name`)
- Separate **Videos** and **Photos** tabs.
- VIP cards on the homepage lead visitors without VIP to Get VIP.
- Page titles read "creator name - Videos | LatinaLeaks".
- Profile visit counting (once per visitor per creator per day).

**Admin panel** (`/admin`)
- Stats, uploads (chunked, background processing with ffmpeg), creator management,
  VIP members list.
- VIP is granted for 30 days per successful PayMeGate payment.

**VIP**
- "Get VIP" creates a PayMeGate order ($20) and redirects to checkout.
- On successful payment (webhook), the buyer gets 30 days of VIP and can create their account.
- Renewals are handled by creating a new order when access is close to expiring.
- Members manage their account at `/account`.

## Put it online

1. Server + Coolify + PostgreSQL.
2. Set env vars from `.env.example` (PayMeGate API key, R2, etc.).
3. Configure PayMeGate webhook to `https://YOUR-DOMAIN/api/paymegate/webhook`.
4. Deploy with the Dockerfile (includes ffmpeg).

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

Ads are intentionally left in (JuicyAds zones). Do not remove them if this code is being used under the original arrangement.
