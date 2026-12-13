"use client";

import type { TagPair } from "@/lib/tag-pair";

/**
 * Bilah info pasangan tag di bawah toolbar editor: nama tag dan
 * nomor baris pembuka dan penutupnya, plus tombol lompat ke ujung
 * yang satunya. Dipakai di editor workspace (CodeMirror) dan editor
 * latihan (textarea); keduanya berada di kartu gelap.
 */
export default function TagPairBar({
  pair,
  cursorPos,
  onJump,
}: {
  pair: TagPair;
  cursorPos: number;
  onJump: (pos: number) => void;
}) {
  // Kursor belum tentu di dalam pasangan: kalau kursor di dalam tag
  // pembuka (atau sebelumnya), lompat ke penutup; kalau di dalam tag
  // penutup (atau sesudahnya), lompat ke pembuka; kalau di antaranya,
  // lompat ke ujung yang paling dekat.
  const inOpen = cursorPos <= pair.openTo;
  const inClose = cursorPos >= pair.closeFrom;
  const distToOpen = Math.abs(cursorPos - pair.openFrom);
  const distToClose = Math.abs(cursorPos - pair.closeFrom);
  const toClose = inOpen || (!inClose && distToClose <= distToOpen);
  const targetPos = toClose ? pair.closeFrom : pair.openFrom;
  const targetLabel = toClose ? "penutup" : "pembuka";
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-2 border-b border-white/10 bg-[#211d33] px-4 py-1.5 text-xs text-white/75">
      <span
        className="h-2 w-2 shrink-0 rounded-full bg-accent"
        aria-hidden="true"
      />
      <span>
        Pasangan{" "}
        <code className="font-mono font-semibold text-white">
          &lt;{pair.tag}&gt;
        </code>{" "}
        · baris {pair.openLine} ↔ {pair.closeLine}
      </span>
      <span className="flex-1" />
      <button
        type="button"
        onClick={() => onJump(targetPos)}
        className="min-h-11 shrink-0 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10"
      >
        Lompat ke {targetLabel}
      </button>
    </div>
  );
}
