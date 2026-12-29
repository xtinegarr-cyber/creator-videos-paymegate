import { query, queryOne } from "./db";
import { hashPassword } from "./passwords";

/** Finds an account by username (admin-made) or email (bought VIP). */
export function findUserByLogin(login) {
  const value = String(login || "").trim().toLowerCase();
  if (!value) return null;
  return queryOne("SELECT * FROM users WHERE username = $1 OR lower(email) = $1 LIMIT 1", [value]);
}

export function findUserById(id) {
  return queryOne("SELECT * FROM users WHERE id = $1", [id]);
}

export async function createUser({
  username = null,
  email = null,
  password,
  lifetime = false,
}) {
  const passwordHash = await hashPassword(password);
  return queryOne(
    `INSERT INTO users (username, email, password_hash, role, vip_lifetime)
     VALUES ($1, $2, $3, 'member', $4)
     ON CONFLICT DO NOTHING
     RETURNING *`,
    [username, email, passwordHash, lifetime],
  );
}

export function listVipMembers() {
  return query(
    `SELECT id, username, email, vip_until, vip_lifetime, created_at,
            (vip_lifetime OR vip_until > now()) AS active,
            (EXISTS (SELECT 1 FROM vip_orders WHERE claimed_by = users.id)) AS via_payment
       FROM users
      WHERE role = 'member' AND (vip_lifetime OR vip_until IS NOT NULL)
      ORDER BY created_at DESC`,
  );
}

export async function deleteMember(id) {
  await query("DELETE FROM users WHERE id = $1 AND role = 'member'", [id]);
}

export async function grantLifetimeVip(userId) {
  await query(
    `UPDATE users SET vip_lifetime = true WHERE id = $1 AND role = 'member'`,
    [userId],
  );
}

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

/** Marks an order as paid (called by the webhook). */
export async function markOrderPaid(externalId) {
  await query(
    `UPDATE vip_orders SET paid_at = now() WHERE external_id = $1 AND paid_at IS NULL`,
    [externalId],
  );
}

export async function markOrderClaimed(externalId, userId) {
  const rows = await query(
    `UPDATE vip_orders SET claimed_by = $2, claimed_at = now()
      WHERE external_id = $1 AND claimed_at IS NULL AND paid_at IS NOT NULL
      RETURNING external_id`,
    [externalId, userId],
  );
  return rows.length > 0;
}

export function listUnclaimedOrders() {
  return query(
    `SELECT external_id, email, created_at FROM vip_orders
      WHERE claimed_at IS NULL AND paid_at IS NOT NULL
      ORDER BY created_at DESC
      LIMIT 50`,
  );
}
