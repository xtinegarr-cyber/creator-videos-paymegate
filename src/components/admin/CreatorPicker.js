"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import CreatorImage from "../CreatorImage";

export default function CreatorPicker({ creators, value, onChange }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const selected = creators.find((c) => String(c.id) === String(value));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return creators;
    return creators.filter((c) => c.name.toLowerCase().includes(q));
  }, [creators, query]);

  useEffect(() => {
    function onDoc(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={wrapRef} className="relative max-w-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 w-full items-center gap-3 rounded-xl border border-line bg-ink px-3 text-left text-fg focus:border-gold/60 focus:outline-none"
      >
        {selected ? (
          <>
            <div className="relative size-7 shrink-0 overflow-hidden rounded-md ring-1 ring-line">
              <CreatorImage name={selected.name} src={selected.imageUrl} className="absolute inset-0 [&_span]:text-xs" />
            </div>
            <span className="truncate font-semibold">
              {selected.name}{" "}
              <span className="text-xs font-normal text-muted">{selected.tier === "vip" ? "(VIP)" : "(Free)"}</span>
            </span>
          </>
        ) : (
          <span className="text-muted">Select a creator…</span>
        )}
      </button>

      {open && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-line bg-panel shadow-lg">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search creators…"
            className="w-full border-b border-line bg-ink px-3 py-2 text-sm outline-none"
          />
          <ul className="max-h-64 overflow-y-auto">
            {filtered.length === 0 && <li className="px-3 py-2 text-sm text-muted">No creators match</li>}
            {filtered.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(String(c.id));
                    setOpen(false);
                    setQuery("");
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-raised"
                >
                  <div className="relative size-8 shrink-0 overflow-hidden rounded-md ring-1 ring-line">
                    <CreatorImage name={c.name} src={c.imageUrl} className="absolute inset-0 [&_span]:text-xs" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{c.name}</p>
                    <p className="text-xs text-muted">{c.tier === "vip" ? "VIP" : "Free"}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
