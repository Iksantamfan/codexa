"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  ONE_HAND_DEFAULT,
  getOneHandActionsSnapshot,
  getOneHandSettingsSnapshot,
  subscribeOneHandActions,
  subscribeOneHandSettings,
  type OneHandAction,
} from "@/lib/one-hand";

// Urutan baku aksi di bilah, supaya tampilannya sama walau grup yang
// mendaftarkan datang duluan atau belakangan: Sebelumnya, pengalih
// tampilan (Editor/Preview), Jalankan, Berikutnya.
const KIND_RANK: Record<OneHandAction["kind"], number> = {
  prev: 0,
  view: 1,
  run: 2,
  next: 3,
};

function sortedActions(actions: OneHandAction[]): OneHandAction[] {
  return [...actions].sort((a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind]);
}

function ActionButton({ action }: { action: OneHandAction }) {
  const className = `flex min-h-11 flex-1 items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
    action.primary || action.active
      ? "bg-accent text-white hover:bg-accent-strong"
      : "border border-line bg-surface text-ink hover:border-line-strong"
  }`;
  if (action.href) {
    return (
      <Link
        href={action.href}
        className={className}
        aria-current={action.active ? "page" : undefined}
      >
        {action.label}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={action.onClick}
      className={className}
      // Hanya pengalih tampilan (Editor/Preview) yang berupa toggle.
      aria-pressed={action.kind === "view" ? Boolean(action.active) : undefined}
    >
      {action.label}
    </button>
  );
}

// Fallback stabil untuk useSyncExternalStore: array baru tiap
// panggilan membuat React mengira snapshot berubah terus.
const EMPTY_ACTIONS: OneHandAction[] = [];

export default function OneHandBar() {
  const settings = useSyncExternalStore(
    subscribeOneHandSettings,
    getOneHandSettingsSnapshot,
    () => ONE_HAND_DEFAULT,
  );
  const actions = useSyncExternalStore(
    subscribeOneHandActions,
    getOneHandActionsSnapshot,
    () => EMPTY_ACTIONS,
  );

  // Hanya di HP, hanya saat mode aktif, dan hanya kalau ada aksi yang
  // terdaftar di halaman ini. Bilah duduk di atas tab bar bawah.
  if (!settings.enabled || actions.length === 0) return null;

  const ordered = sortedActions(actions);
  return (
    <nav
      aria-label="Bilah aksi satu tangan"
      className={`fixed inset-x-4 z-40 flex gap-2 rounded-[20px] border border-line bg-surface p-2 shadow-lift lg:hidden ${
        settings.hand === "kiri" ? "flex-row-reverse" : ""
      }`}
      style={{ bottom: "calc(5.5rem + env(safe-area-inset-bottom, 0px))" }}
    >
      {ordered.map((action) => (
        <ActionButton key={action.id} action={action} />
      ))}
    </nav>
  );
}
