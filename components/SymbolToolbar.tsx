"use client";

// Baris tombol simbol cepat. Tap menyisipkan simbol di posisi kursor;
// pasangan kurung dan tanda kutip disisipkan sepasang dengan kursor di
// tengah. Target sentuh minimal 44px (mobile-first). Dipakai di editor
// workspace (CodeMirror) dan editor latihan (textarea). Prop placement
// mengatur garis pembatas: "top" di atas editor, "bottom" di bawah.

type SymbolAction =
  | { kind: "insert"; text: string }
  | { kind: "pair"; open: string; close: string };

const SYMBOLS: { label: string; action: SymbolAction }[] = [
  { label: "<", action: { kind: "insert", text: "<" } },
  { label: ">", action: { kind: "insert", text: ">" } },
  { label: "/", action: { kind: "insert", text: "/" } },
  { label: "{", action: { kind: "pair", open: "{", close: "}" } },
  { label: "}", action: { kind: "insert", text: "}" } },
  { label: "(", action: { kind: "pair", open: "(", close: ")" } },
  { label: ")", action: { kind: "insert", text: ")" } },
  { label: "[", action: { kind: "pair", open: "[", close: "]" } },
  { label: "]", action: { kind: "insert", text: "]" } },
  { label: '"', action: { kind: "pair", open: '"', close: '"' } },
  { label: "'", action: { kind: "pair", open: "'", close: "'" } },
  { label: ";", action: { kind: "insert", text: ";" } },
  { label: ":", action: { kind: "insert", text: ":" } },
  { label: "=", action: { kind: "insert", text: "=" } },
  { label: "+", action: { kind: "insert", text: "+" } },
  { label: "-", action: { kind: "insert", text: "-" } },
  { label: "*", action: { kind: "insert", text: "*" } },
  { label: ".", action: { kind: "insert", text: "." } },
  { label: ",", action: { kind: "insert", text: "," } },
  { label: "_", action: { kind: "insert", text: "_" } },
  { label: "#", action: { kind: "insert", text: "#" } },
  { label: "&", action: { kind: "insert", text: "&" } },
  { label: "|", action: { kind: "insert", text: "|" } },
  { label: "!", action: { kind: "insert", text: "!" } },
  { label: "?", action: { kind: "insert", text: "?" } },
];

export default function SymbolToolbar({
  onInsert,
  onInsertPair,
  onUndo,
  onRedo,
  disabled = false,
  placement = "top",
}: {
  onInsert: (text: string) => void;
  onInsertPair: (open: string, close: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  disabled?: boolean;
  /** "top": garis bawah (di atas editor). "bottom": garis atas (di bawah editor). */
  placement?: "top" | "bottom";
}) {
  return (
    <div
      role="toolbar"
      aria-label="Simbol cepat"
      className={`flex shrink-0 items-center gap-1 overflow-x-auto bg-[#211d33] px-2 py-1.5 ${
        placement === "bottom"
          ? "border-t border-white/10"
          : "border-b border-white/10"
      }`}
    >
      {SYMBOLS.map((s) => (
        <button
          key={s.label}
          type="button"
          disabled={disabled}
          aria-label={`Sisipkan ${s.label}`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() =>
            s.action.kind === "pair"
              ? onInsertPair(s.action.open, s.action.close)
              : onInsert(s.action.text)
          }
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg font-mono text-sm text-white/85 transition-colors hover:bg-white/10 active:bg-white/15 disabled:opacity-40"
        >
          {s.label}
        </button>
      ))}
      <span
        className="mx-1 h-6 w-px shrink-0 bg-white/15"
        aria-hidden="true"
      />
      <button
        type="button"
        disabled={disabled}
        aria-label="Urungkan perubahan terakhir"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onUndo}
        className="min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10 active:bg-white/15 disabled:opacity-40"
      >
        Urungkan
      </button>
      <button
        type="button"
        disabled={disabled}
        aria-label="Ulangi perubahan yang diurungkan"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onRedo}
        className="min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10 active:bg-white/15 disabled:opacity-40"
      >
        Ulangi
      </button>
    </div>
  );
}
