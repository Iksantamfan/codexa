"use client";

import { useMemo, useState } from "react";
import DomTree from "./DomTree";
import FriendlyErrorText from "./FriendlyErrorText";
import {
  countNodes,
  explainValueKind,
  parseHtmlTree,
  shortPreview,
  treeDepth,
} from "@/lib/dom-visualizer";
import type { DomNode, InspectorValue } from "@/lib/dom-visualizer";

/**
 * DevTools Mini: dua tab di dalam editor yang sudah ada.
 * - Visual: pohon DOM dari kode HTML, ketuk simpul untuk menyorot
 *   elemen itu di preview.
 * - Nilai: hasil console.log terakhir dan nilai dari ekspresi yang
 *   dipilih, dijelaskan dengan Bahasa Indonesia yang gampang.
 */

type Tab = "visual" | "nilai";

function ValueRow({ value }: { value: InspectorValue }) {
  const info = explainValueKind(value.kind);
  if (value.kind === "error") {
    return (
      <li className="rounded-lg border border-line bg-surface px-3 py-2.5 text-sm leading-relaxed text-danger">
        <FriendlyErrorText raw={value.text} />
      </li>
    );
  }
  return (
    <li className="rounded-lg border border-line bg-surface px-3 py-2.5">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold text-accent-ink">
          {info.label}
        </span>
        <span className="min-w-0 flex-1 break-words font-mono text-[13px] text-ink">
          {shortPreview(value.text)}
        </span>
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        {info.explanation}
      </p>
    </li>
  );
}

export default function DevToolsPanel({
  treeHtml,
  treeNote,
  selectedKey,
  onSelectNode,
  onClearHighlight,
  values,
  inspectResult,
  inspectExpr,
  onInspectExprChange,
  onInspectRun,
  inspectSupported,
}: {
  treeHtml: string | null;
  treeNote?: string | null;
  selectedKey: string | null;
  onSelectNode: (node: DomNode) => void;
  onClearHighlight: () => void;
  values: InspectorValue[];
  inspectResult: InspectorValue | null;
  inspectExpr: string;
  onInspectExprChange: (v: string) => void;
  onInspectRun: () => void;
  inspectSupported: boolean;
}) {
  const [tab, setTab] = useState<Tab>("visual");
  const nodes = useMemo(
    () => (treeHtml === null ? [] : parseHtmlTree(treeHtml)),
    [treeHtml],
  );
  const total = useMemo(() => countNodes(nodes), [nodes]);
  const depth = useMemo(() => treeDepth(nodes), [nodes]);
  const shownValues = useMemo(() => [...values].reverse(), [values]);

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface-soft">
      <div
        className="flex gap-1 border-b border-line bg-surface p-1"
        role="tablist"
        aria-label="DevTools Mini"
      >
        {(
          [
            { id: "visual", label: "Visual" },
            { id: "nilai", label: `Nilai (${values.length})` },
          ] as { id: Tab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`devtools-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`devtools-panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`min-h-11 flex-1 rounded-lg text-xs font-semibold ${
              tab === t.id
                ? "bg-accent text-white"
                : "text-ink-soft hover:bg-surface-soft"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        className="p-3"
        role="tabpanel"
        id={`devtools-panel-${tab}`}
        aria-labelledby={`devtools-tab-${tab}`}
      >
        {tab === "visual" ? (
          <div>
            <p className="text-xs leading-relaxed text-muted">
              {treeHtml === null
                ? (treeNote ??
                  "Visualizer DOM hanya untuk latihan HTML dan CSS.")
                : `${total} elemen, ${depth} tingkat. Ketuk satu elemen untuk menyorotnya di preview.`}
            </p>
            {treeHtml !== null ? (
              <div className="mt-2">
                <DomTree
                  nodes={nodes}
                  selectedKey={selectedKey}
                  onSelect={onSelectNode}
                />
              </div>
            ) : null}
            {selectedKey !== null ? (
              <button
                type="button"
                onClick={onClearHighlight}
                className="mt-2 min-h-11 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink-soft"
              >
                Hapus sorotan
              </button>
            ) : null}
          </div>
        ) : (
          <div>
            {inspectSupported ? (
              <div>
                <label
                  htmlFor="inspect-expr"
                  className="text-xs font-semibold text-muted"
                >
                  Lihat nilai dari ekspresi
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="inspect-expr"
                    value={inspectExpr}
                    onChange={(e) => onInspectExprChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") onInspectRun();
                    }}
                    placeholder="contoh: nama atau harga * 2"
                    autoCapitalize="off"
                    autoComplete="off"
                    enterKeyHint="go"
                    autoCorrect="off"
                    spellCheck={false}
                    className="min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-3 py-2 font-mono text-sm outline-none focus:border-accent"
                  />
                  <button
                    type="button"
                    onClick={onInspectRun}
                    className="min-h-11 shrink-0 rounded-lg bg-accent px-3.5 text-xs font-semibold text-white"
                  >
                    Lihat nilai
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Tulis nama variabel atau hitungan sederhana dari kodemu,
                  lalu tekan Lihat nilai. Kode dijalankan ulang.
                </p>
              </div>
            ) : null}
            {inspectResult ? (
              <div className="mt-3">
                <p className="text-xs font-semibold text-muted">
                  Hasil ekspresi
                </p>
                <ul className="mt-1.5 space-y-2">
                  <ValueRow value={inspectResult} />
                </ul>
              </div>
            ) : null}
            <p className="mt-3 text-xs font-semibold text-muted">
              Hasil console.log terakhir
            </p>
            {shownValues.length === 0 ? (
              <p className="mt-1.5 rounded-lg border border-dashed border-line-strong px-3 py-4 text-center text-sm text-muted">
                Belum ada nilai. Tulis console.log di kodemu, lalu tekan
                Jalankan.
              </p>
            ) : (
              <ul className="mt-1.5 space-y-2">
                {shownValues.map((v, idx) => (
                  <ValueRow
                    // Indeks asli di `values` (bukan posisi di daftar
                    // terbalik): stabil saat nilai baru masuk, jadi
                    // baris lama tidak remount.
                    key={values.length - 1 - idx}
                    value={v}
                  />
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
