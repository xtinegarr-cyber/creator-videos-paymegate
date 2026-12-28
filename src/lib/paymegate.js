// PayMeGate order creation and handling for $20 / 30-day VIP.
// Docs: https://www.paymegate.com/developers/api

import { createUser, findUserById, grantVipDays, saveOrder, getOrder, markOrderClaimed, deleteMember } from "./members";
import { VIP_DAYS } from "./vip";

const API_BASE = "https://api.paymegate.com";

export function paymegateConfigured() {
  return Boolean(process.env.PAYMEGATE_API_KEY);
}

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "X-API-Key": process.env.PAYMEGATE_API_KEY,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PayMeGate ${path} failed: ${res.status} ${text}`);
  }
  return res.json();
}

/**
 * Starts a $20 VIP order and returns the PayMeGate checkout URL.
 */
export async function createVipOrder(viewer, baseUrl) {
  const externalId = `vip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const body = {
    amount: 20,
    currency: "USD",
    paymentMethodsKeys: ["*"],
    description: "LatinaLeaks VIP - 30 days",
    externalId,
    backUrl: `${baseUrl}/vip/success?order_id=${externalId}`,
    metadata: {
      type: "vip",
      userId: viewer ? String(viewer.id) : null,
    },
  };
  if (viewer?.email) body.customer = { email: viewer.email };

  const data = await api("/v1/orders", { method: "POST", body: JSON.stringify(body) });
  await saveOrder({ orderId: data.order?.id || externalId, externalId, email: viewer?.email || null, amount: 20 });
  return data.checkoutUrl;
}

/**
 * Handles a paid order from the webhook.
 * Grants 30 days of VIP.
 */
export async function handlePaidOrder(payload) {
  const externalId = payload.externalId;
  if (!externalId) return null;

  const order = await getOrder(externalId);
  if (!order || order.claimed_at) return order;

  const userId = Number(payload.metadata?.userId);
  if (Number.isInteger(userId) && userId > 0) {
    await grantVipDays(userId, VIP_DAYS);
    await markOrderClaimed(externalId, userId);
  }
  return getOrder(externalId);
}

/**
 * After paying: creates the buyer's login with 30 days VIP.
 */
export async function claimOrder({ externalId, email, password }) {
  const order = await getOrder(externalId);
  if (!order) return { error: "We couldn't find a finished payment for this link." };
  if (order.claimed_at) {
    return { error: "An account was already created with this payment. Log in with your email instead." };
  }

  const user = await createUser({
    email,
    password,
    vipDays: VIP_DAYS,
  });
  if (!user) return { error: "That email already has an account. Log in with it, then open this page again." };

  if (!(await markOrderClaimed(externalId, user.id))) {
    await deleteMember(user.id);
    return { error: "An account was already created with this payment. Log in with your email instead." };
  }
  return { user };
}
