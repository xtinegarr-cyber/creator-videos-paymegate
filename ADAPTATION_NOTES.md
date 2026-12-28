# Adaptation notes for LatinaLeaks

Adapted from the original private codebase for third-party use.

## Done
- Branding set to **LatinaLeaks**.
- Payments: Stripe replaced with **PayMeGate** ($20 → 30 days VIP via order + `order.paid` webhook).
- **JuicyAds kept** (`JuicyAd.js` + `SideAds.js` with original zone IDs) — do not remove.
- **Reddit feature completely removed** (pages, components, lib, schema table, free-VIP claims).
- **Admin notepad completely removed**.
- All original-site leftovers scrubbed (no `xtinegar`, no `XTINE’S VIDEOS`, no Stripe keys/price IDs, no default Discord/Telegram links, generic DB name, admin username default is `admin`).
- Schema simplified for time-based VIP only.
- Core admin panel, members, VIP flow, and env example updated.

## Still to copy (if you want a full drop-in)
The original has many supporting files that are safe to copy as-is after light cleanup:
- Upload panel, creator forms, media processing (ffmpeg), R2 storage, SEO, view tracking, login/session, homepage/creator components, etc.
- Just make sure any remaining references to Stripe, Reddit, notepad, or original branding are gone.

## Setup reminders
- Set `PAYMEGATE_API_KEY` and point the webhook at `/api/paymegate/webhook`.
- Set `ADMIN_PASSWORD` (at least 12 chars). Default admin username is `admin`.
- Keep the JuicyAds zones if this is under the original arrangement.
