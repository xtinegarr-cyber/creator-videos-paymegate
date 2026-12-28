# LatinaLeaks

A creator site with free and VIP creators. Built with Next.js and
PostgreSQL. Videos and photos are stored on Cloudflare R2, and VIP
memberships are sold with PayMeGate for **$19.99 lifetime** access.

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
- VIP is **permanent** after a successful PayMeGate payment of $19.99.
- Default admin username is `admin` (set via `ADMIN_USERNAME` before first start).

**VIP**
- "Get VIP" creates a PayMeGate order ($19.99) and redirects to checkout.
- On successful payment (webhook), the buyer gets **lifetime VIP** and can create their account.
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

## Using an existing R2 bucket

You can point this site at an existing Cloudflare R2 bucket that already has content by setting the same `R2_*` environment variables. You will also need the corresponding `creators` and `media` database rows (either share the same database or import a dump of those tables).
