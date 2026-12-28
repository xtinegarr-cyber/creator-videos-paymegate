// Pure rules for who counts as VIP. No database or payment calls in here.

export const VIP_PRICE_LABEL = process.env.NEXT_PUBLIC_VIP_PRICE_LABEL || "$19.99";

/** A database user row -> what pages need to know about the visitor. */
export function toViewer(row) {
  if (!row) return null;
  const isAdmin = row.role === "admin";
  const vipLifetime = Boolean(row.vip_lifetime);
  const vipUntil = row.vip_until ? new Date(row.vip_until) : null;
  const vipActive = vipLifetime || Boolean(vipUntil && vipUntil.getTime() > Date.now());
  return {
    id: Number(row.id),
    username: row.username ?? row.email,
    email: row.email ?? null,
    isAdmin,
    isVip: isAdmin || vipActive,
    vipLifetime,
    vipUntil: vipUntil ? vipUntil.toISOString() : null,
  };
}

/** Only allow redirects back into this site after logging in. */
export function safeNextPath(value, fallback = "/") {
  const path = String(value || "");
  return path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\") ? path : fallback;
}
