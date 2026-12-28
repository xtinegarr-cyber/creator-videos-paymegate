// PayMeGate calls this when an order is paid (order.paid event).
// Configure the webhook URL in your PayMeGate dashboard:
// https://YOUR-SITE/api/paymegate/webhook
import { handlePaidOrder, paymegateConfigured } from "@/lib/paymegate";

export async function POST(request) {
  if (!paymegateConfigured()) {
    return new Response("PayMeGate is not configured.", { status: 503 });
  }

  // Optional: verify signature if PAYMEGATE_WEBHOOK_SECRET is set
  // (check current PayMeGate docs for exact header/signature format)
  const body = await request.text();
  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return new Response("Invalid JSON.", { status: 400 });
  }

  if (payload.event !== "order.paid" && !payload.order?.status === "PAID") {
    return Response.json({ received: true });
  }

  try {
    await handlePaidOrder(payload);
  } catch (err) {
    console.error("PayMeGate webhook failed:", err);
    return new Response("Webhook handler failed.", { status: 500 });
  }

  return Response.json({ received: true });
}
