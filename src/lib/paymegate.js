// PayMeGate order creation and handling for $19.99 lifetime VIP.
// Docs: https://www.paymegate.com/developers/api

import { createUser, findUserById, grantLifetimeVip, saveOrder, getOrder, markOrderClaimed, deleteMember } from "./members";
import { VIP_PRICE_LABEL } from "./vip";

const API_BASE = "https://api.paymegate.com";
const VIP_AMOUNT = 19.99;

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
  const json = await res.json();
  return json.data ?? json;
}

/**
 * Starts a $19.99 lifetime VIP order and returns the PayMeGate checkout URL.
 */
export async function createVipOrder(viewer, baseUrl) {
  const externalId = `vip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const body = {
    amount: String(VIP_AMOUNT),
    currency: "USD",
    paymentMethodsKeys: ["*"],
    description: `LatinaLeaks VIP - Lifetime (${VIP_PRICE_LABEL})`,
    externalId,
    backUrl: `${baseUrl}/vip/success?order_id=${externalId}`,
    // PayMeGate requires customer to be an object even for guest checkout.
    customer: {
      email: viewer?.email || "guest@latinaleaks.com",
    },
    metadata: {
      type: "vip",
      userId: viewer ? String(viewer.id) : null,
    },
  };

  const data = await api("/v1/orders", { method: "POST", body: JSON.stringify(body) });
  const checkoutUrl = data.checkoutUrl;
  if (!checkoutUrl) throw new Error("PayMeGate did not return a checkout URL");

  await saveOrder({
    orderId: data.orderUUID || externalId,
    externalId,
    email: viewer?.email || null,
    amount: VIP_AMOUNT,
  });
  return checkoutUrl;
}

/**
 * Handles a paid order from the webhook.
 * Grants permanent VIP.
 */
export async function handlePaidOrder(payload) {
  const externalId = payload.externalId || payload.order?.externalId;
  if (!externalId) return null;

  const order = await getOrder(externalId);
  if (!order || order.claimed_at) return order;

  const userId = Number(payload.metadata?.userId || payload.order?.metadata?.userId);
  if (Number.isInteger(userId) && userId > 0) {
    await grantLifetimeVip(userId);
    await markOrderClaimed(externalId, userId);
  }
  return getOrder(externalId);
}

/**
 * After paying: creates the buyer's login with permanent VIP.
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
    lifetime: true,
  });
  if (!user) return { error: "That email already has an account. Log in with it, then open this page again." };

  if (!(await markOrderClaimed(externalId, user.id))) {
    await deleteMember(user.id);
    return { error: "An account was already created with this payment. Log in with your email instead." };
  }
  return { user };
}
