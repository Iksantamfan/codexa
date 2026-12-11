"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  ASSETS,
  CATEGORY_LABEL,
  categoryCounts,
  filterAssets,
  iconMarkup,
  insertTextFor,
} from "@/lib/assets";
import type { Asset, AssetCategory, AssetLanguage } from "@/lib/assets";

/**
 * Pustaka Aset Siap Pakai: galeri gambar, ikon, dan palet warna
 * yang bebas dipakai di proyek pengguna. Ketuk Sisipkan, tag atau
 * kodenya langsung masuk ke posisi kursor editor. Dipakai di editor
 * latihan (CodeRunner, varian terang) dan editor workspace
 * (CodeMirrorEditor, varian gelap).
 */

const FILTERS: { id: AssetCategory | "semua"; label: string }[] = (
  Object.keys(CATEGORY_LABEL) as (AssetCategory | "semua")[]
).map((id) => ({ id, label: CATEGORY_LABEL[id] }));

export default function AssetLibrary({
  language,
  onInsert,
  variant = "light",
}: {
  /** Bahasa file aktif: menentukan bentuk kode yang disisipkan. */
  language: AssetLanguage;
  /** Sisipkan kode aset ke posisi kursor editor. */
  onInsert: (code: string) => void;
  /** "light" untuk halaman terang, "dark" untuk area editor workspace. */
  variant?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filterCat, setFilterCat] = useState<AssetCategory | "semua">("semua");
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const dark = variant === "dark";
  const s = {
    container: dark
      ? "border-b border-white/10 bg-[#211d33]"
      : "rounded-card border border-line bg-surface",
    headerText: dark ? "text-white" : "text-ink",
    headerHint: dark ? "text-white/60" : "text-muted",
    bodyText: dark ? "text-white/60" : "text-muted",
    input: dark
      ? "border-white/15 bg-white/5 text-white placeholder:text-white/40"
      : "border-line-strong bg-surface text-ink placeholder:text-muted",
    chip: dark
      ? "border-white/15 text-white/75 hover:bg-white/10"
      : "border-line text-ink-soft hover:bg-surface-soft",
    chipActive: "border-accent bg-accent text-white",
    item: dark
      ? "border-white/10 bg-white/5"
      : "border-line bg-surface-soft",
    itemText: dark ? "text-white" : "text-ink",
    itemMuted: dark ? "text-white/60" : "text-muted",
    iconBox: dark ? "bg-white/10 text-white" : "bg-surface text-ink",
  };

  const showNotice = (text: string) => {
    setNotice(text);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 3000);
  };

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const counts = categoryCounts(ASSETS);
  const visible = filterAssets(ASSETS, query, filterCat);

  const handleInsert = (asset: Asset) => {
    onInsert(insertTextFor(asset, language));
    showNotice(`Aset "${asset.name}" disisipkan ke editor.`);
  };

  return (
    <div className={s.container}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`flex min-h-11 w-full items-center justify-between px-4 text-left text-sm font-semibold ${s.headerText}`}
      >
        <span>
          Pustaka Aset
          <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent-ink">
            {ASSETS.length} aset
          </span>
        </span>
        <span className={`text-xs font-medium ${s.headerHint}`} aria-hidden="true">
          {open ? "Tutup" : "Gambar, ikon, warna"}
        </span>
      </button>
      {open ? (
        <div
          className={`border-t px-4 py-3 ${dark ? "border-white/10" : "border-line"}`}
        >
          <p className={`text-xs leading-relaxed ${s.bodyText}`}>
            Gambar, ikon, dan warna siap pakai untuk proyekmu. Ketuk
            Sisipkan, kodenya langsung masuk ke posisi kursor.
            {language === "css"
              ? " Di file CSS, gambar disisipkan sebagai background-image dan ikon sebagai background data URI."
              : " Di file HTML, gambar jadi tag img dan ikon jadi svg inline."}
          </p>
          {notice ? (
            <p className="mt-3 rounded-lg bg-accent-soft px-3 py-2 text-sm font-medium text-accent-ink">
              {notice}
            </p>
          ) : null}

          <div className="mt-3">
            <label htmlFor="aset-cari" className="sr-only">
              Cari aset
            </label>
            <input
              id="aset-cari"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Cari nama aset atau warna"
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-accent ${s.input}`}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterCat(f.id)}
                  aria-pressed={filterCat === f.id}
                  className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                    filterCat === f.id ? s.chipActive : s.chip
                  }`}
                >
                  {f.label}
                  {f.id !== "semua" ? ` (${counts[f.id]})` : ""}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p
              className={`mt-3 rounded-lg px-3 py-2.5 text-sm ${dark ? "bg-white/5 text-white/60" : "bg-surface-soft text-muted"}`}
            >
              Tidak ada aset yang cocok dengan pencarian.
            </p>
          ) : (
            <ul className="mt-3 grid max-h-96 grid-cols-2 gap-2 overflow-y-auto">
              {visible.map((asset) => (
                <li
                  key={asset.id}
                  className={`flex flex-col rounded-lg border p-2.5 ${s.item}`}
                >
                  {asset.category === "gambar" ? (
                    <Image
                      src={asset.src}
                      alt={asset.alt}
                      width={asset.width}
                      height={asset.height}
                      loading="lazy"
                      className="h-24 w-full rounded-md object-cover"
                    />
                  ) : asset.category === "ikon" ? (
                    <span
                      className={`flex h-12 w-full items-center justify-center rounded-md ${s.iconBox}`}
                      // Markup svg statis dari lib/assets, bukan input pengguna.
                      dangerouslySetInnerHTML={{ __html: iconMarkup(asset) }}
                    />
                  ) : (
                    <span
                      className="h-12 w-full rounded-md border border-black/10"
                      style={{ backgroundColor: asset.hex }}
                      aria-label={`Warna ${asset.name} ${asset.hex}`}
                    />
                  )}
                  <p
                    className={`mt-2 truncate text-xs font-semibold ${s.itemText}`}
                  >
                    {asset.name}
                  </p>
                  <p className={`truncate text-[11px] ${s.itemMuted}`}>
                    {asset.category === "warna"
                      ? `${asset.palette} · ${asset.hex}`
                      : asset.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleInsert(asset)}
                    className="mt-2 min-h-11 w-full rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
                  >
                    Sisipkan
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
