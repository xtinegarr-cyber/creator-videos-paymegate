// Small helpers with no dependencies, shared by server and client code.

export const NEW_BADGE_HOURS = 72;

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** 950 -> "950 views", 12_400 -> "12.4K views", 1 -> "1 view" */
export function formatViews(count) {
  const n = Number(count) || 0;
  const label = n === 1 ? "view" : "views";
  return `${n < 1000 ? n : compact.format(n)} ${label}`;
}

/** True during the first 72 hours after a creator profile is created. */
export function isNew(createdAt, now = Date.now()) {
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return now - created < NEW_BADGE_HOURS * 60 * 60 * 1000;
}

/**
 * A creator's web address: "gamercool 123" -> "gamercool_123".
 */
export function slugify(name) {
  const slug = String(name)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);
  return slug || "creator";
}

export const RESERVED_SLUGS = new Set([
  "admin", "login", "logout", "signup", "register", "vip", "account", "api",
  "search", "settings", "help", "support", "about", "terms", "privacy",
  "creators", "creator", "media", "static", "assets", "public",
  "favicon", "robots", "sitemap", "_next",
]);

export const SLUG_PATTERN = /^[a-z0-9_]{1,64}$/;

export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

function siteTimeZone() {
  const wanted = (typeof process !== "undefined" && process.env?.ADMIN_TIMEZONE) || "America/Chicago";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: wanted });
    return wanted;
  } catch {
    return "America/Chicago";
  }
}
export const SITE_TIME_ZONE = siteTimeZone();

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: SITE_TIME_ZONE,
});

export function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : dateFormat.format(d);
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = n / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
}

export function initials(name) {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || "")
      .join("")
      .toUpperCase() || "?"
  );
}

export const TITLE_MAX = 120;

export function cleanTitle(value) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim().slice(0, TITLE_MAX).trim();
  return text || null;
}

export function titleSlug(title) {
  const slug = String(title ?? "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= 70) return slug;
  const cut = slug.slice(0, 71);
  return cut.slice(0, cut.lastIndexOf("-") > 30 ? cut.lastIndexOf("-") : 70).replace(/-+$/, "");
}

export function mediaPath(creatorSlug, media) {
  const words = media.kind === "video" ? titleSlug(media.title) : "";
  return `/${creatorSlug}/${Number(media.id)}${words ? `-${words}` : ""}`;
}

export function mediaIdFromParam(value) {
  const match = /^(\d{1,15})(?:-[a-z0-9-]*)?$/i.exec(String(value ?? ""));
  return match ? Number(match[1]) : null;
}

export function displayTitle(title, creatorName, kind) {
  if (kind === "image") return `${creatorName} photo`;
  return title || `${creatorName} video`;
}

export function isoDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}${s || (!h && !m) ? `${s}S` : ""}`;
}

export function endOfDay(dateText) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateText))) return null;
  const wall = Date.parse(`${dateText}T23:59:59Z`);
  if (Number.isNaN(wall)) return null;
  return new Date(wall);
}
