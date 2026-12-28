"use client";

import JuicyAd from "./JuicyAd";

/**
 * Fixed left + right 300x250 ads on large screens.
 * Only shown to non-VIP users. Hidden on smaller screens so they don't crowd the content.
 * Uses zone 1140345 (300x250) so the sold zone isn't the only one serving.
 * Zone IDs kept as part of the arrangement for using this codebase.
 */
export default function SideAds({ isVip }) {
  if (isVip) return null;

  return (
    <>
      <div className="pointer-events-none fixed left-3 top-28 z-20 hidden xl:block">
        <div className="pointer-events-auto">
          <JuicyAd zoneId={1140345} />
        </div>
      </div>
      <div className="pointer-events-none fixed right-3 top-28 z-20 hidden xl:block">
        <div className="pointer-events-auto">
          <JuicyAd zoneId={1140345} />
        </div>
      </div>
    </>
  );
}
