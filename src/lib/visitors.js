import { createHash } from "node:crypto";
import { headers } from "next/headers";

/** A stable hash for the current visitor (IP + user-agent + APP_SECRET). */
export async function visitorHash() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const ua = h.get("user-agent") || "";
  const secret = process.env.APP_SECRET || "change-me";
  return createHash("sha256").update(`${secret}|${ip}|${ua}`).digest("hex").slice(0, 32);
}

export function clientIp(h) {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
