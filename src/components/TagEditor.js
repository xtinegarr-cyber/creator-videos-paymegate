"use client";

import { useState, useTransition } from "react";
import { FiX } from "react-icons/fi";
import { setCreatorTagsAction } from "@/app/admin/actions";

export default function TagEditor({ creatorId, initialTags = "" }) {
  const initial = initialTags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const [tags, setTags] = useState(initial);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();

  function addTag(e) {
    e.preventDefault();
    const value = input.trim();
    if (!value || tags.some((t) => t.toLowerCase() === value.toLowerCase())) {
      setInput("");
      return;
    }
    setTags([...tags, value]);
    setInput("");
  }

  function removeTag(tag) {
    setTags(tags.filter((t) => t !== tag));
  }

  function save() {
    const formData = new FormData();
    formData.append("creatorId", String(creatorId));
    formData.append("tags", tags.join(", "));
    startTransition(async () => {
      await setCreatorTagsAction(formData);
    });
  }

  return (
    <div className="mt-2 space-y-3">
      <form onSubmit={addTag} className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a category and press Enter"
          className="flex-1 rounded-lg border border-line bg-raised px-3 py-1.5 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold hover:border-muted"
        >
          Add
        </button>
      </form>

      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag} className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-sm font-semibold text-fg/90">
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="text-muted hover:text-rose"
                aria-label={`Remove ${tag}`}
              >
                <FiX className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={save}
        disabled={isPending}
        className="text-xs font-semibold text-muted hover:text-fg underline-offset-4 hover:underline disabled:opacity-50"
      >
        {isPending ? "Saving…" : "Save categories"}
      </button>
    </div>
  );
}
