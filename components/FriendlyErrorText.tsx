"use client";

import { useMemo, useState } from "react";
import { translateError } from "@/lib/friendly-errors";

/**
 * Tampilkan pesan error dalam versi ramah Bahasa Indonesia, dengan
 * tombol untuk melihat pesan aslinya. Kalau tidak ada aturan yang
 * cocok, pesan asli ditampilkan apa adanya dengan awalan "Error: ".
 */
export default function FriendlyErrorText({
  raw,
  className,
}: {
  raw: string;
  className?: string;
}) {
  const [showOriginal, setShowOriginal] = useState(false);
  const friendly = useMemo(() => translateError(raw), [raw]);
  if (!friendly) {
    const text = /^Error:/i.test(raw.trim()) ? raw : `Error: ${raw}`;
    return <span className={className}>{text}</span>;
  }
  return (
    <span className={className}>
      <span className="font-semibold">{friendly.title}.</span> {friendly.tip}{" "}
      <button
        type="button"
        onClick={() => setShowOriginal((v) => !v)}
        aria-expanded={showOriginal}
        className="rounded px-1 py-0.5 text-[11px] underline underline-offset-2 opacity-80 hover:opacity-100"
      >
        {showOriginal ? "Sembunyikan pesan asli" : "Lihat pesan asli"}
      </button>
      {showOriginal ? (
        <span className="mt-1 block font-mono text-[11px] opacity-70">
          Pesan asli: {friendly.original}
        </span>
      ) : null}
    </span>
  );
}
