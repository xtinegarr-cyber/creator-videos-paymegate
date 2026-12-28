import { query, queryOne } from "./db";
import { hashPassword } from "./passwords";
import { VIP_DAYS } from "./vip";

/** Finds an account by username (admin-made) or email (bought VIP). */
export function findUserByLogin(login) {
  const value = String(login || "").trim().toLowerCase();
  if (!value) return null;
  return queryOne("SELECT * FROM users WHERE username = $1 OR lower(email) = $1 LIMIT 1", [value]);
}

export function findUserById(id) {
  return queryOne("SELECT * FROM users WHERE id = $1", [id]);
}

/**
 * Creates a member account. Returns null if the username or email already belongs to someone.
 * vipDays: number of days of VIP to grant (default 30 for paid users).
 */
export async function createUser({
  username = null,
  email = null,
  password,
  vipDays = 0,
}) {
  const passwordHash = await hashPassword(password);
  const vipUntil = vipDays > 0 ? new Date(Date.now() + vipDays * 24 * 60 * 60 * 1000).toISOString() : null;
  return queryOne(
    `INSERT INTO users (username, email, password_hash, role, vip_until)
     VALUES ($1, $2, $3, 'member', $4)
     ON CONFLICT DO NOTHING
     RETURNING *`,
    [username, email, passwordHash, vipUntil],
  );
}

/** Everyone who has or had VIP, newest first, for the admin panel. */
export function listVipMembers() {
  return query(
    `SELECT id, username, email, vip_until, created_at,
            (vip_until > now()) AS active,
            (EXISTS (SELECT 1 FROM vip_orders WHERE claimed_by = users.id)) AS via_payment
       FROM users
      WHERE role = 'member' AND vip_until IS NOT NULL
      ORDER BY created_at DESC`,
  );
}

export async function deleteMember(id) {
  await query("DELETE FROM users WHERE id = $1 AND role = 'member'", [id]);
}

/** Extends or sets VIP for an existing member (adds days from now or from current end). */
export async function grantVipDays(userId, days = VIP_DAYS) {
  await query(
    `UPDATE users
        SET vip_until = GREATEST(COALESCE(vip_until, now()), now()) + ($2 || ' days')::interval
      WHERE id = $1 AND role = 'member'`,
    [userId, days],
  );
}

// ---- Paid orders waiting for the buyer to create their account ----

/** Remembers a paid order. Safe to call more than once. */
export function saveOrder({ orderId, externalId, email, amount }) {
  return query(
    `INSERT INTO vip_orders (order_id, external_id, email, amount)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (order_id) DO NOTHING`,
    [orderId, externalId, email, amount],
  );
}

export function getOrder(externalId) {
  return queryOne("SELECT * FROM vip_orders WHERE external_id = $1", [externalId]);
}

/** Marks an order as used. False if someone already used it. */
export async function markOrderClaimed(externalId, userId) {
  const rows = await query(
    `UPDATE vip_orders SET claimed_by = $2, claimed_at = now()
      WHERE external_id = $1 AND claimed_at IS NULL
      RETURNING external_id`,
    [externalId, userId],
  );
  return rows.length > 0;
}

/** People who paid but haven't created their login yet. */
export function listUnclaimedOrders() {
  return query(
    `SELECT external_id, email, created_at FROM vip_orders
      WHERE claimed_at IS NULL
      ORDER BY created_at DESC
      LIMIT 50`,
  );
}
