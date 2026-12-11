"use client";

import { useEffect, useRef, useState } from "react";
import {
  companionPalette,
  insertTextForColor,
  pickScale,
  rgbToHex,
  tapToPixel,
} from "@/lib/photo-color";
import type { CompanionColor } from "@/lib/photo-color";

/**
 * Pengambil Palet Warna dari Foto: pilih foto dari kamera atau galeri,
 * ketuk titik warna di foto, kode hex-nya langsung disisipkan ke
 * posisi kursor editor beserta palet pendamping yang serasi.
 * Foto hanya dibaca di perangkat pengguna lewat FileReader dan
 * canvas, tidak diunggah ke server mana pun.
 */

type Picked = {
  hex: string;
  rgb: { r: number; g: number; b: number };
  /** Posisi penanda sebagai pecahan 0-1 dari lebar/tinggi gambar. */
  fx: number;
  fy: number;
};

export default function PhotoColorPicker({
  onInsert,
  variant = "light",
}: {
  /** Sisipkan kode hex warna ke posisi kursor editor. */
  onInsert: (code: string) => void;
  /** "light" untuk halaman terang, "dark" untuk area editor workspace. */
  variant?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [palette, setPalette] = useState<CompanionColor[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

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
    card: dark
      ? "border-white/10 bg-white/5"
      : "border-line bg-surface-soft",
    cardText: dark ? "text-white" : "text-ink",
    cardMuted: dark ? "text-white/60" : "text-muted",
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

  const handleFile = (file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showNotice("File itu bukan gambar, pilih foto ya.");
      return;
    }
    setLoading(true);
    const reader = new FileReader();
    reader.onerror = () => {
      setLoading(false);
      showNotice("Foto tidak bisa dibaca, coba foto lain.");
    };
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => {
        setLoading(false);
        showNotice("Foto tidak bisa dibuka, coba foto lain.");
      };
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) {
          setLoading(false);
          return;
        }
        const { width, height } = pickScale(img.naturalWidth, img.naturalHeight);
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          setLoading(false);
          showNotice("Canvas tidak bisa dipakai di browser ini.");
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        setHasPhoto(true);
        setPicked(null);
        setPalette([]);
        setLoading(false);
        showNotice("Foto dimuat, ketuk titik warna di foto.");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !hasPhoto) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const { x, y } = tapToPixel(
      e.clientX,
      e.clientY,
      rect,
      canvas.width,
      canvas.height,
    );
    const data = ctx.getImageData(x, y, 1, 1).data;
    const rgb = { r: data[0], g: data[1], b: data[2] };
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    setPicked({
      hex,
      rgb,
      fx: (x + 0.5) / canvas.width,
      fy: (y + 0.5) / canvas.height,
    });
    setPalette(companionPalette(hex));
  };

  const handleInsert = (hex: string) => {
    onInsert(insertTextForColor(hex));
    showNotice(`Warna ${hex} disisipkan ke editor.`);
  };

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      showNotice(`Warna ${hex} disalin.`);
      return;
    } catch {
      // Fallback untuk browser tanpa akses clipboard.
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = hex;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showNotice(`Warna ${hex} disalin.`);
    } catch {
      showNotice("Warna tidak bisa disalin, salin manual ya.");
    }
  };

  const handleReset = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasPhoto(false);
    setPicked(null);
    setPalette([]);
  };

  return (
    <div className={s.container}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`flex min-h-11 w-full items-center justify-between px-4 text-left text-sm font-semibold ${s.headerText}`}
      >
        <span>Pengambil Warna dari Foto</span>
        <span className={`text-xs font-medium ${s.headerHint}`} aria-hidden="true">
          {open ? "Tutup" : "Foto, ketuk warna"}
        </span>
      </button>
      {open ? (
        <div
          className={`border-t px-4 py-3 ${dark ? "border-white/10" : "border-line"}`}
        >
          <p className={`text-xs leading-relaxed ${s.bodyText}`}>
            Foto atau ambil gambar, lalu ketuk titik warna di foto. Kode hex
            warnanya langsung masuk ke posisi kursor editor, beserta palet
            pendamping yang serasi. Foto hanya dibaca di HP kamu, tidak
            diunggah ke mana pun.
          </p>
          {notice ? (
            <p className="mt-3 rounded-lg bg-accent-soft px-3 py-2 text-sm font-medium text-accent-ink">
              {notice}
            </p>
          ) : null}

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="min-h-11 flex-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Ambil foto
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className={`min-h-11 flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${s.chip}`}
            >
              Pilih dari galeri
            </button>
            {hasPhoto ? (
              <button
                type="button"
                onClick={handleReset}
                className={`min-h-11 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${s.chip}`}
              >
                Ganti foto
              </button>
            ) : null}
          </div>

          {loading ? (
            <p className={`mt-3 text-sm ${s.bodyText}`}>Memuat foto...</p>
          ) : null}

          <div className="relative mt-3">
            <canvas
              ref={canvasRef}
              onPointerDown={handleTap}
              className={`block h-auto w-full rounded-lg border ${dark ? "border-white/10" : "border-line"} ${hasPhoto ? "" : "hidden"}`}
              style={{ touchAction: "manipulation" }}
              aria-label="Foto untuk mengambil warna, ketuk titik warna"
            />
            {!hasPhoto && !loading ? (
              <p
                className={`rounded-lg px-3 py-2.5 text-sm ${dark ? "bg-white/5 text-white/60" : "bg-surface-soft text-muted"}`}
              >
                Belum ada foto. Ambil foto atau pilih dari galeri dulu.
              </p>
            ) : null}
            {picked ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgba(0,0,0,0.5)]"
                style={{
                  left: `${picked.fx * 100}%`,
                  top: `${picked.fy * 100}%`,
                  backgroundColor: picked.hex,
                }}
              />
            ) : null}
          </div>

          {picked ? (
            <div className={`mt-3 rounded-lg border p-3 ${s.card}`}>
              <div className="flex items-center gap-3">
                <span
                  className="h-12 w-12 shrink-0 rounded-lg border border-black/10"
                  style={{ backgroundColor: picked.hex }}
                  aria-label={`Warna terpilih ${picked.hex}`}
                />
                <div className="min-w-0">
                  <p className={`font-mono text-base font-bold ${s.cardText}`}>
                    {picked.hex}
                  </p>
                  <p className={`text-xs ${s.cardMuted}`}>
                    RGB {picked.rgb.r}, {picked.rgb.g}, {picked.rgb.b}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleInsert(picked.hex)}
                  className="min-h-11 flex-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
                >
                  Sisipkan ke editor
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(picked.hex)}
                  className={`min-h-11 flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${s.chip}`}
                >
                  Salin
                </button>
              </div>
            </div>
          ) : null}

          {palette.length > 0 ? (
            <div className="mt-3">
              <p className={`text-xs font-semibold ${s.cardText}`}>
                Palet pendamping
              </p>
              <p className={`mt-0.5 text-xs leading-relaxed ${s.bodyText}`}>
                Lima warna yang serasi dengan warna pilihanmu, dihitung dari
                roda warna.
              </p>
              <ul className="mt-2 grid grid-cols-1 gap-2">
                {palette.map((c) => (
                  <li
                    key={c.id}
                    className={`flex items-center gap-3 rounded-lg border p-2.5 ${s.card}`}
                  >
                    <span
                      className="h-10 w-10 shrink-0 rounded-md border border-black/10"
                      style={{ backgroundColor: c.hex }}
                      aria-label={`Warna ${c.name} ${c.hex}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-semibold ${s.cardText}`}>
                        {c.name} ·{" "}
                        <span className="font-mono">{c.hex}</span>
                      </p>
                      <p className={`truncate text-[11px] ${s.cardMuted}`}>
                        {c.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleInsert(c.hex)}
                      className="min-h-11 shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
                    >
                      Sisipkan
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
