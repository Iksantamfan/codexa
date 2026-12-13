"use client";

import { useState, useSyncExternalStore } from "react";
import {
  dismissInstallBanner,
  getBannerDismissedSnapshot,
  getInstallSnapshot,
  promptInstall,
  subscribeInstall,
} from "@/lib/pwa";

// Banner kecil yang muncul saat browser menawarkan install. Hanya tampil di
// dalam AppShell (halaman aplikasi), dan bisa ditutup dengan "Nanti".
export default function InstallBanner() {
  const snapshot = useSyncExternalStore(
    subscribeInstall,
    getInstallSnapshot,
    () => "unavailable" as const,
  );
  const dismissed = useSyncExternalStore(
    subscribeInstall,
    getBannerDismissedSnapshot,
    () => true,
  );
  const [installing, setInstalling] = useState(false);

  if (snapshot !== "available" || dismissed) return null;

  async function handleInstall() {
    setInstalling(true);
    try {
      await promptInstall();
    } catch {
      // Prompt ditolak atau gagal: tombol harus kembali bisa ditekan.
    } finally {
      setInstalling(false);
    }
  }

  function handleDismiss() {
    dismissInstallBanner();
  }

  return (
    <div
      role="region"
      aria-label="Install aplikasi Codexa"
      className="fixed inset-x-4 bottom-24 z-50 rounded-2xl border border-line bg-surface p-4 shadow-lg sm:left-auto sm:right-6 sm:w-96 lg:bottom-6"
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-sm font-bold text-white"
          aria-hidden="true"
        >
          {"</>"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">
            Install Codexa di HP kamu
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            Buka Codexa seperti aplikasi, dan pelajaran tetap bisa dibaca saat
            sinyal jelek.
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={handleInstall}
          disabled={installing}
          className="min-h-11 flex-1 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
        >
          {installing ? "Memasang..." : "Install aplikasi"}
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          className="min-h-11 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
        >
          Nanti
        </button>
      </div>
    </div>
  );
}
