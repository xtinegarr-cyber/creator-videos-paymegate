// PayMeGate sends buyers here after paying. New buyers create their login
// (email + password) here; it comes with lifetime VIP.
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { ClaimForm } from "@/components/VipForms";
import { getViewer } from "@/lib/session";
import { SITE_NAME } from "@/lib/site";
import { getOrder } from "@/lib/members";
import { paymegateConfigured } from "@/lib/paymegate";

export const dynamic = "force-dynamic";
export const metadata = { title: `Welcome to VIP – ${SITE_NAME}`, robots: { index: false } };

function Message({ title, children, action }) {
  return (
    <div className="text-center">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg text-muted">{children}</p>
      {action && <div className="mt-8 flex justify-center">{action}</div>}
    </div>
  );
}

const browseButton = (
  <Link href="/" className="btn-vip h-12 px-7">
    Browse creators
  </Link>
);

export default async function VipSuccessPage({ searchParams }) {
  const { order_id: orderId = "" } = await searchParams;
  const viewer = await getViewer();

  let order = null;
  if (orderId && paymegateConfigured()) {
    try {
      order = await getOrder(orderId);
    } catch (err) {
      console.error("Could not load order:", err);
    }
  }
  const claimedByViewer = order?.claimed_by && viewer && Number(order.claimed_by) === viewer.id;
  const isPaid = Boolean(order?.paid_at);

  let content;
  if (claimedByViewer || (viewer?.isVip && !order)) {
    content = (
      <Message title="You’re VIP" action={browseButton}>
        Every VIP creator is unlocked for you now.
      </Message>
    );
  } else if (!order) {
    content = (
      <Message
        title="Payment not finished"
        action={
          <Link href="/vip" className="btn-vip h-12 px-7">
            Back to VIP
          </Link>
        }
      >
        We couldn’t find a completed payment for this link. If you were charged, contact us on Discord or Telegram.
      </Message>
    );
  } else if (!isPaid) {
    content = (
      <Message
        title="Waiting for payment"
        action={
          <Link href="/vip" className="btn-vip h-12 px-7">
            Back to VIP
          </Link>
        }
      >
        Payment hasn’t been confirmed yet. If you just paid, wait a minute and refresh this page.
      </Message>
    );
  } else if (order.claimed_at) {
    content = (
      <Message
        title="Your account is ready"
        action={
          <Link href="/login?next=/" className="btn-vip h-12 px-7">
            Log in
          </Link>
        }
      >
        An account was already created with this payment. Log in with your email and password.
      </Message>
    );
  } else {
    content = (
      <div>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Payment complete</h1>
          <p className="mt-4 text-lg text-muted">Create your login to start watching. Your account comes with lifetime VIP.</p>
        </div>
        <div className="mx-auto mt-8 max-w-sm rounded-3xl border border-gold/25 bg-panel/80 p-6">
          <ClaimForm sessionId={orderId} email={order.email ?? ""} />
        </div>
      </div>
    );
  }

  return (
    <>
      <SiteHeader viewer={viewer} />
      <main className="mx-auto max-w-lg px-4 pb-24 pt-14">{content}</main>
    </>
  );
}
