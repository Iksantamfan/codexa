"use client";

import { useEffect, useState } from "react";
import { shareProjectHref } from "@/lib/share";

/**
 * Tombol bagikan proyek terpandu: salin link preview publik dan
 * bagikan ke WhatsApp. Link dibuat dari origin browser saat ini,
 * supaya tidak ada URL yang diasumsikan di server.
 */
export default function ShareProject({
  projectId,
  projectTitle,
}: {
  projectId: string;
  projectTitle: string;
}) {
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);

  // URL lengkap hanya bisa dibuat di browser, setelah mount supaya
  // HTML server dan hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setShareUrl(`${window.location.origin}${shareProjectHref(projectId)}`);
  }, [projectId]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const copyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback untuk browser tanpa akses clipboard.
      const area = document.createElement("textarea");
      area.value = shareUrl;
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
      } catch {
        // Abaikan, pengguna masih bisa menyalin dari kolom tautan.
      }
      document.body.removeChild(area);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const waText = `Lihat proyek ${projectTitle} yang dibuat di Codexa: ${shareUrl}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(waText)}`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={copyLink}
          disabled={!shareUrl}
          className="min-h-11 rounded-lg border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent disabled:opacity-60"
        >
          {copied ? "Link disalin" : "Salin link"}
        </button>
        <a
          href={shareUrl ? waHref : undefined}
          target="_blank"
          rel="noreferrer"
          aria-disabled={!shareUrl}
          className={`inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent ${
            !shareUrl ? "pointer-events-none opacity-60" : ""
          }`}
        >
          Bagikan ke WhatsApp
        </a>
      </div>
      <p className="mt-2 text-sm text-muted">
        Siapa pun yang membuka link ini bisa melihat preview proyek, tanpa
        perlu masuk.
      </p>
    </div>
  );
}
