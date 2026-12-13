"use client";

import { useEffect, useState } from "react";
import type { DomNode } from "@/lib/dom-visualizer";

/** Batas indentasi pohon supaya simpul dalam tidak terdorong keluar layar. */
const MAX_DEPTH_INDENT = 8;

/**
 * Pohon DOM yang bisa dibuka-tutup. Ketuk satu baris untuk memilih
 * elemen itu dan menyorotnya di preview. Target ketuk minimal 44px
 * supaya nyaman di layar sentuh.
 */

function NodeRow({
  node,
  depth,
  selectedKey,
  onSelect,
}: {
  node: DomNode;
  depth: number;
  selectedKey: string | null;
  onSelect: (node: DomNode) => void;
}) {
  const [open, setOpen] = useState(depth < 2);
  // Kalau simpulnya berganti (kode diedit, key berubah), keadaan
  // buka/tutup ikut di-reset supaya tidak menunjuk simpul lama.
  useEffect(() => {
    setOpen(depth < 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.key]);
  const selected = selectedKey === node.key;
  const hasChildren = node.children.length > 0;
  return (
    <li>
      <div
        className={`flex items-center gap-1 rounded-lg ${
          selected ? "bg-accent-soft" : ""
        }`}
        style={{ paddingLeft: Math.min(depth, MAX_DEPTH_INDENT) * 14 }}
      >
        {hasChildren ? (
          <button
            type="button"
            aria-label={open ? `Tutup ${node.tag}` : `Buka ${node.tag}`}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-md text-sm font-bold text-ink-soft hover:bg-surface-soft"
          >
            {open ? "▾" : "▸"}
          </button>
        ) : (
          <span className="min-w-11 text-center text-xs text-muted" aria-hidden="true">
            •
          </span>
        )}
        <button
          type="button"
          onClick={() => onSelect(node)}
          aria-pressed={selected}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-1.5 overflow-hidden rounded-md px-1 text-left font-mono text-[13px]"
        >
          <span className="font-semibold text-accent-ink">&lt;{node.tag}&gt;</span>
          {node.id ? (
            <span className="shrink-0 rounded bg-surface-soft px-1 py-0.5 text-[11px] text-ink-soft">
              #{node.id}
            </span>
          ) : null}
          {node.classes.map((c) => (
            <span
              key={c}
              className="shrink-0 rounded bg-surface-soft px-1 py-0.5 text-[11px] text-ink-soft"
            >
              .{c}
            </span>
          ))}
          {node.text ? (
            <span className="truncate font-sans text-xs text-muted">
              {node.text}
            </span>
          ) : null}
        </button>
      </div>
      {hasChildren && open ? (
        <ul>
          {node.children.map((child) => (
            <NodeRow
              key={child.key}
              node={child}
              depth={depth + 1}
              selectedKey={selectedKey}
              onSelect={onSelect}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export default function DomTree({
  nodes,
  selectedKey,
  onSelect,
}: {
  nodes: DomNode[];
  selectedKey: string | null;
  onSelect: (node: DomNode) => void;
}) {
  if (nodes.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line-strong px-4 py-6 text-center text-sm text-muted">
        Belum ada elemen. Tulis tag HTML dulu, lalu tekan Jalankan.
      </p>
    );
  }
  return (
    <ul>
      {nodes.map((node) => (
        <NodeRow
          key={node.key}
          node={node}
          depth={0}
          selectedKey={selectedKey}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}
