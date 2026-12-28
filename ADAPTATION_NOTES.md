# Adaptation notes for LatinaLeaks

This repo is adapted from the original xtinesvideos codebase for use by someone else.

## Changes made
- Branding set to **LatinaLeaks** (site name, titles, descriptions).
- Payments switched from Stripe ($4.99/mo subscription) to **PayMeGate** ($20 for 30 days of VIP).
- JuicyAds (`JuicyAd.js` + `SideAds.js` with original zone IDs) **kept** as the payment for using the code.
- Sensitive original-site info removed (admin username, Discord/Telegram defaults, database name, Stripe keys, etc.).
- Schema simplified: VIP is time-limited (`vip_until`) instead of lifetime + Stripe subscription tracking.
- New payment flow: create order → PayMeGate checkout → webhook grants 30 days → user creates account.

## Remaining work
The full original codebase has ~100 files (components, admin panel, upload processing, R2 storage, SEO, Reddit claims, etc.). Core payment + branding + ads are in place. The remaining files need to be copied from the original private repo and lightly adapted (mainly removing any leftover "XTINE" / "xtinegar" references and updating VIP status checks to use the new `vip_until` logic).

## PayMeGate setup
1. Create a merchant account at paymegate.com.
2. Generate an API key (orders:create scope).
3. Set `PAYMEGATE_API_KEY` in the environment.
4. Configure the webhook URL to `https://YOUR-DOMAIN/api/paymegate/webhook` (event: order.paid).
5. Test with a small order first.

## Ads
Do not remove or change the JuicyAds zone IDs if this code is being used under the original agreement.
