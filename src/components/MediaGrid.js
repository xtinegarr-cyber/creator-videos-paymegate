"use client";

import { useState } from "react";
import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { FiFilm, FiImage, FiTrash2, FiCheck, FiLink } from "react-icons/fi";
import { formatDuration, mediaPath, TITLE_MAX } from "@/lib/format";
import { deleteMediaAction, setMediaTitleAction } from "@/app/admin/actions";

function Thumb({ item }) {
  if (!item.thumbUrl) return <div className="absolute inset-0 bg-raised" />;
  const vertical = item.kind === "video" && item.height > item.width;
  if (vertical) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.thumbUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute left-1/2 top-0 h-full w-[160%] -translate-x-1/2 object-contain"
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.thumbUrl} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
  );
}

export function MediaTile({ item, href }) {
  const video = item.kind === "video";
  return (
    <Link
      href={href}
      aria-label={`${video ? "Play video" : "Open photo"}${item.title ? `: ${item.title}` : ""}`}
      className={`relative block w-full overflow-hidden rounded-xl bg-panel ring-1 ring-line hover:ring-muted ${
        video ? "aspect-video" : "aspect-[3/4]"
      }`}
    >
      <Thumb item={item} />
      {video && (
        <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-1.5 py-0.5 text-xs font-semibold text-white">
          {formatDuration(item.duration)}
        </span>
      )}
    </Link>
  );
}

function DeleteButton({ id }) {
  return (
    <form
      action={deleteMediaAction}
      onSubmit={(e) => {
        if (!confirm("Delete this upload? This can't be undone.")) e.preventDefault();
      }}
      className="absolute left-2 top-2"
    >
      <input type="hidden" name="mediaId" value={id} />
      <button
        type="submit"
        aria-label="Delete upload"
        className="grid size-8 place-items-center rounded-full bg-black/65 text-white hover:bg-rose"
      >
        <FiTrash2 aria-hidden className="size-4" />
      </button>
    </form>
  );
}

function SaveTitleButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="grid size-8 shrink-0 place-items-center rounded-lg bg-fg text-ink disabled:opacity-60"
      aria-label="Save title"
    >
      {pending ? "…" : <FiCheck className="size-4" />}
    </button>
  );
}

function CopyLinkButton({ path }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={`grid size-8 shrink-0 place-items-center rounded-lg border border-line text-muted hover:text-fg ${
        copied ? "border-[#9be4b8] text-[#9be4b8]" : ""
      }`}
      aria-label={copied ? "Copied" : "Copy video link"}
      title={copied ? "Copied" : "Copy link"}
    >
      <FiLink className="size-4" />
    </button>
  );
}

function InlineTitle({ item, path }) {
  const [state, action] = useActionState(setMediaTitleAction, null);

  return (
    <form action={action} className="mt-1.5 flex items-center gap-1.5 px-0.5">
      <input type="hidden" name="mediaId" value={item.id} />
      <input
        name="title"
        defaultValue={item.title ?? ""}
        maxLength={TITLE_MAX}
        placeholder="Add title…"
        className="h-8 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-sm font-semibold text-fg placeholder:text-muted focus:border-gold/60 focus:outline-none"
      />
      <SaveTitleButton />
      <CopyLinkButton path={path} />
      {state?.saved && <span className="sr-only">Saved</span>}
    </form>
  );
}

const TABS = [
  { id: "videos", label: "Videos", kind: "video", icon: FiFilm },
  { id: "photos", label: "Photos", kind: "image", icon: FiImage },
];

export default function MediaGrid({ items, canManage, initialTab = "videos", creatorSlug }) {
  const [tab, setTab] = useState(initialTab === "photos" ? "photos" : "videos");

  function choose(id) {
    setTab(id);
    const url = new URL(window.location.href);
    if (id === "photos") url.searchParams.set("tab", "photos");
    else url.searchParams.delete("tab");
    window.history.replaceState(null, "", url);
  }

  const current = TABS.find((t) => t.id === tab);
  const shown = items.filter((i) => i.kind === current.kind);

  return (
    <>
      <div role="tablist" aria-label="Uploads" className="mb-6 inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1">
        {TABS.map((t) => {
          const count = items.filter((i) => i.kind === t.kind).length;
          const active = t.id === tab;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active}
              aria-controls="uploads-panel"
              onClick={() => choose(t.id)}
              className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors ${
                active ? "bg-fg text-ink" : "text-muted hover:text-fg"
              }`}
            >
              <Icon aria-hidden />
              {t.label}
              <span className={`tabular-nums ${active ? "text-ink/60" : "text-muted/70"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id="uploads-panel" aria-labelledby={`tab-${tab}`}>
        {shown.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line px-5 py-12 text-center text-muted">
            {canManage
              ? `No ${current.label.toLowerCase()} yet. Upload some from the admin panel.`
              : `No ${current.label.toLowerCase()} yet. Check back soon.`}
          </p>
        ) : (
          <ul
            className={`grid gap-3 sm:gap-4 ${
              tab === "videos" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
            }`}
          >
            {shown.map((item) => {
              const path = mediaPath(creatorSlug, item);
              return (
                <li key={item.id} className="relative">
                  <MediaTile item={item} href={path} />
                  {canManage && <DeleteButton id={item.id} />}
                  {canManage && item.kind === "video" ? (
                    <InlineTitle item={item} path={path} />
                  ) : (
                    item.title && (
                      <p className="mt-1.5 line-clamp-2 px-0.5 text-sm font-semibold leading-snug text-fg/90">{item.title}</p>
                    )
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
