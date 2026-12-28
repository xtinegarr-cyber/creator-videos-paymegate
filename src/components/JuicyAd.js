"use client";

import { useEffect, useRef } from "react";

/**
 * JuicyAds banner. Pass zoneId + optional width/height.
 * Defaults to 300x250.
 * Zone IDs kept as part of the arrangement for using this codebase.
 */
export default function JuicyAd({ zoneId = 1140253, width = 300, height = 250, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || ref.current.dataset.loaded) return;
    ref.current.dataset.loaded = "1";

    // Official JuicyAds v3.0 snippet
    ref.current.innerHTML = `
      <!-- JuicyAds v3.0 -->
      <script type="text/javascript" data-cfasync="false" async src="https://poweredby.jads.co/js/jads.js"><\/script>
      <ins id="${zoneId}" data-width="${width}" data-height="${height}"></ins>
      <script type="text/javascript" data-cfasync="false" async>(adsbyjuicy = window.adsbyjuicy || []).push({'adzone':${zoneId}});<\/script>
      <!--JuicyAds END-->
    `;

    // Execute the scripts (innerHTML doesn't run them)
    const scripts = ref.current.querySelectorAll("script");
    scripts.forEach((old) => {
      const s = document.createElement("script");
      s.type = "text/javascript";
      s.setAttribute("data-cfasync", "false");
      s.async = true;
      if (old.src) s.src = old.src;
      else s.text = old.text;
      old.replaceWith(s);
    });
  }, [zoneId, width, height]);

  return (
    <div
      ref={ref}
      className={`mx-auto ${className}`}
      style={{ minHeight: height, maxWidth: width, width: "100%" }}
      aria-label="Advertisement"
    />
  );
}
