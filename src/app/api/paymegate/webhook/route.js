// PayMeGate calls this when an order is paid (order.paid event).
// Configure the webhook URL in your PayMeGate dashboard:
// https://latinaleaks.com/api/paymegate/webhook
import { handlePaidOrder, paymegateConfigured } from "@/lib/paymegate";

export async function POST(request) {
  if (!paymegateConfigured()) {
    return new Response("PayMeGate is not configured.", { status: 503 });
  }

  const body = await request.text();
  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return new Response("Invalid JSON.", { status: 400 });
  }

  // Docs show type: "order.paid" and status: "PAID"
  const isPaid = payload.type === "order.paid" || payload.event === "order.paid" || payload.status === "PAID";
  if (!isPaid) {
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
