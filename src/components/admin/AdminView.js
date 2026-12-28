import Link from "next/link";
import { FiTrash2 } from "react-icons/fi";
import SiteHeader from "../SiteHeader";
import CreatorImage from "../CreatorImage";
import UploadPanel from "./UploadPanel";
import { ChangePhotoButton, CreateCreatorForm } from "./CreatorForms";
import MemberForm from "./MemberForm";
import ConfirmButton from "./ConfirmButton";
import CopyLink from "./CopyLink";
import { deleteCreatorAction, deleteMemberAction, setTierAction, setCreatorTagsAction } from "@/app/admin/actions";
import { formatDate, formatViews } from "@/lib/format";
import { VIP_PRICE_LABEL } from "@/lib/vip";

function Section({ id, title, description, children }) {
  return (
    <section aria-labelledby={id} className="rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <h2 id={id} className="text-2xl font-extrabold tracking-tight">
        {title}
      </h2>
      {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-line bg-panel px-4 py-3">
      <p className="text-2xl font-extrabold tabular-nums">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

function SetupWarning({ storageReady, paymegateReady }) {
  const missing = [];
  if (!storageReady) missing.push("R2 storage (uploads and profile pictures)");
  if (!paymegateReady) missing.push("PayMeGate (VIP purchases)");
  if (!missing.length) return null;
  return (
    <p className="rounded-2xl border border-gold/30 bg-gold/[0.07] px-4 py-3 text-sm text-gold">
      Not connected yet: {missing.join(" and ")}. Add the environment variables from the README, then restart.
    </p>
  );
}

function CreatorRow({ creator, storageReady }) {
  const otherTier = creator.tier === "vip" ? "free" : "vip";
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5">
      <div className="relative aspect-[3/4] w-12 shrink-0 overflow-hidden rounded-lg ring-1 ring-line">
        <CreatorImage name={creator.name} src={creator.imageUrl} className="absolute inset-0 [&_span]:text-base" />
      </div>
      <div className="min-w-0 flex-1 basis-40">
        <p className="flex items-center gap-2">
          <Link href={`/${creator.slug}`} className="truncate font-bold hover:underline">
            {creator.name}
          </Link>
          {creator.isNew && (
            <span className="rounded-full bg-rose px-2 py-0.5 text-[11px] font-bold leading-none text-white">New</span>
          )}
        </p>
        <p className="truncate text-xs text-muted">
          <span className="text-fg/70">/{creator.slug}</span>, added {formatDate(creator.createdAt)}, {creator.mediaCount} {creator.mediaCount === 1 ? "upload" : "uploads"}
        </p>
      </div>
      <div className="w-28 text-sm">
        <p className="font-semibold tabular-nums">{formatViews(creator.views)}</p>
        <p className="text-xs text-muted tabular-nums">{creator.views7d.toLocaleString()} this week</p>
      </div>
      <div className="flex w-44 items-center gap-2">
        <span
          className={`inline-flex h-7 items-center rounded-full border px-2.5 text-xs font-bold ${
            creator.tier === "vip" ? "border-gold/50 bg-gold/10 text-gold" : "border-line text-fg"
          }`}
        >
          {creator.tier === "vip" ? "VIP" : "Free"}
        </span>
        <form action={setTierAction}>
          <input type="hidden" name="creatorId" value={creator.id} />
          <input type="hidden" name="tier" value={otherTier} />
          <button type="submit" className="text-xs font-semibold text-muted underline-offset-4 hover:text-fg hover:underline">
            {otherTier === "vip" ? "Make VIP" : "Make free"}
          </button>
        </form>
      </div>
      <form action={setCreatorTagsAction} className="flex items-center gap-2">
        <input type="hidden" name="creatorId" value={creator.id} />
        <input
          name="tags"
          defaultValue={creator.tags || ""}
          placeholder="Asian, Latina, Blonde"
          className="h-8 w-48 rounded-full border border-line bg-raised px-3 text-xs"
        />
        <button type="submit" className="text-xs font-semibold text-muted hover:text-fg">
          Save
        </button>
      </form>
      <div className="flex items-center gap-2">
        <ChangePhotoButton creatorId={creator.id} disabled={!storageReady} />
        <form action={deleteCreatorAction}>
          <input type="hidden" name="creatorId" value={creator.id} />
          <ConfirmButton
            message={`Delete ${creator.name}, their profile and all ${creator.mediaCount} uploads? This can't be undone.`}
            aria-label={`Delete ${creator.name}`}
            pendingLabel="…"
            className="grid size-9 place-items-center rounded-full border border-line text-muted hover:border-rose hover:text-rose"
          >
            <FiTrash2 aria-hidden />
          </ConfirmButton>
        </form>
      </div>
    </li>
  );
}

function vipLabel(m) {
  if (m.lifetime) return { label: "Lifetime VIP", tone: "text-[#9be4b8]" };
  if (m.active) return { label: `Until ${formatDate(m.vipUntil)}`, tone: "text-[#9be4b8]" };
  return { label: m.vipUntil ? `Ended ${formatDate(m.vipUntil)}` : "No VIP", tone: "text-muted" };
}

function paymentLabel(m) {
  if (!m.viaPayment) return "Added by admin";
  return `Paid ${VIP_PRICE_LABEL} (lifetime)`;
}

function MemberRow({ member }) {
  const vip = vipLabel(member);
  return (
    <tr className="border-t border-line">
      <td className="max-w-[16rem] truncate py-3 pl-2 pr-4 font-semibold">{member.login}</td>
      <td className={`py-3 pr-4 ${vip.tone}`}>{vip.label}</td>
      <td className="py-3 pr-4 text-muted">{paymentLabel(member)}</td>
      <td className="py-3 pr-4 text-muted">{formatDate(member.createdAt)}</td>
      <td className="py-3 pr-2 text-right">
        <form action={deleteMemberAction}>
          <input type="hidden" name="userId" value={member.id} />
          <ConfirmButton
            message={`Remove ${member.login}? Their account is deleted and they lose VIP.`}
            pendingLabel="Removing…"
            className="text-sm font-semibold text-muted hover:text-rose"
          >
            Remove
          </ConfirmButton>
        </form>
      </td>
    </tr>
  );
}

function PendingOrders({ orders }) {
  if (!orders.length) return null;
  return (
    <div className="mt-8 rounded-2xl border border-gold/25 bg-gold/[0.05] p-4">
      <h3 className="font-bold">Paid, but haven’t created their login yet</h3>
      <p className="mt-1 text-sm text-muted">
        If someone closed the page after paying, send them their link. It lets them create their account once.
      </p>
      <ul className="mt-4 space-y-3">
        {orders.map((o) => (
          <li key={o.orderId} className="grid gap-2 text-sm sm:grid-cols-[minmax(0,14rem)_7rem_1fr] sm:items-center">
            <span className="truncate font-semibold">{o.email || "No email"}</span>
            <span className="text-muted">Paid {formatDate(o.createdAt)}</span>
            <CopyLink url={o.setupUrl} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AdminView({
  viewer,
  stats,
  creators,
  members,
  pendingOrders = [],
  storageReady,
  paymegateReady,
}) {
  const uploadCreators = creators.map(({ id, name, tier, imageUrl }) => ({ id, name, tier, imageUrl }));
  const activeMembers = members.filter((m) => m.active).length;

  return (
    <>
      <SiteHeader viewer={viewer} />
      <main className="mx-auto max-w-6xl space-y-8 px-4 pb-24 pt-8 sm:px-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Admin panel</h1>
          <p className="mt-1 text-muted">Logged in as {viewer.username}.</p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <Stat label="Creators" value={stats.creators} />
          <Stat label="Total views" value={Number(stats.views).toLocaleString()} />
          <Stat label="Views this week" value={stats.views_7d.toLocaleString()} />
          <Stat label="Uploads" value={stats.media} />
          <Stat label="Active VIP members" value={stats.vip_members} />
        </div>

        <SetupWarning storageReady={storageReady} paymegateReady={paymegateReady} />

        <Section
          id="upload-heading"
          title="Upload videos and photos"
          description="Choose a creator, then drop files. Videos and photos are processed in the background."
        >
          <UploadPanel creators={uploadCreators} storageReady={storageReady} />
        </Section>

        <Section
          id="creators-heading"
          title="Creators"
          description="Change tier, tags, photo, or delete. Tags are comma-separated (example: Asian, Latina)."
        >
          <CreateCreatorForm storageReady={storageReady} />
          <ul className="mt-6 divide-y divide-line">
            {creators.map((c) => (
              <CreatorRow key={c.id} creator={c} storageReady={storageReady} />
            ))}
          </ul>
        </Section>

        <Section
          id="members-heading"
          title="VIP members"
          description={`${activeMembers} active.`}
        >
          <MemberForm />
          <PendingOrders orders={pendingOrders} />
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-muted">
                  <th className="pb-2 pl-2 font-semibold">Login</th>
                  <th className="pb-2 font-semibold">VIP</th>
                  <th className="pb-2 font-semibold">Payment</th>
                  <th className="pb-2 font-semibold">Joined</th>
                  <th className="pb-2 pr-2 text-right font-semibold"></th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <MemberRow key={m.id} member={m} />
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </main>
    </>
  );
}
