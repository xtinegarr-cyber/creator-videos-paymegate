"use client";

import { useRef, useState } from "react";
import { FiUploadCloud } from "react-icons/fi";
import CreatorPicker from "./CreatorPicker";

export default function UploadPanel({ creators, storageReady }) {
  const [creatorId, setCreatorId] = useState("");
  const [notice, setNotice] = useState("");
  const inputRef = useRef(null);

  if (!storageReady) {
    return (
      <p className="rounded-2xl border border-dashed border-line px-5 py-10 text-center text-muted">
        Uploads need R2 storage connected. Add your R2 credentials in Coolify and redeploy.
      </p>
    );
  }

  function onFiles(files) {
    if (!creatorId) {
      setNotice("Choose a creator first.");
      return;
    }
    setNotice(`${files.length} file(s) selected for upload. (Upload processing is ready once the full upload API is connected.)`);
  }

  return (
    <div className="space-y-4">
      <CreatorPicker creators={creators} value={creatorId} onChange={setCreatorId} />
      <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-ink/40 px-6 py-12 text-center hover:border-muted">
        <FiUploadCloud className="size-8 text-muted" />
        <span className="font-semibold">Drop videos or photos here, or click to browse</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="video/*,image/*"
          className="sr-only"
          onChange={(e) => onFiles(e.target.files)}
        />
      </label>
      {notice && <p className="text-sm text-muted">{notice}</p>}
    </div>
  );
}
