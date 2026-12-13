"use client";

import { useEffect, useRef, useState } from "react";
import {
  commandsForLanguage,
  matchVoiceCommand,
} from "@/lib/voice-dictation";
import { CODE_LANGUAGE_LABEL } from "@/lib/challenges";
import type {
  VoiceCommandMatch,
  VoiceLanguage,
} from "@/lib/voice-dictation";

/**
 * Dikte Kode Suara (Opus no 2).
 * Tombol mikrofon mendengarkan perintah Bahasa Indonesia lewat
 * Web Speech API bawaan browser, lalu perintah diubah jadi kode dan
 * disisipkan ke posisi kursor editor. Pemetaan perintah ke kode
 * dilakukan di perangkat (lib/voice-dictation), tanpa layanan luar
 * dan tanpa kunci API. Pengenalan suara itu sendiri disediakan
 * browser: Safari iPhone belum mendukungnya, jadi di sana mikrofon
 * tidak bisa dipakai, tapi daftar perintah di bawah tetap bisa
 * diketuk untuk menyisipkan kode.
 */

// lib.dom di proyek ini tidak mendeklarasikan antarmuka utama
// SpeechRecognition, jadi dideklarasikan minimal di sini.
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionResultItem;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function errorMessage(error: string): string | null {
  if (error === "aborted") return null;
  if (error === "not-allowed" || error === "service-not-allowed") {
    return "Izin mikrofon ditolak. Izinkan mikrofon untuk browser ini di pengaturan HP atau browser, lalu coba lagi.";
  }
  if (error === "no-speech") {
    return "Tidak ada suara yang terdengar. Coba bicara lebih jelas dan dekat dengan mikrofon.";
  }
  if (error === "audio-capture") {
    return "Mikrofon tidak ditemukan di perangkat ini.";
  }
  if (error === "network") {
    return "Pengenalan suara butuh internet di browser ini. Periksa koneksi lalu coba lagi.";
  }
  return "Pengenalan suara gagal. Coba lagi atau ketuk salah satu perintah di bawah.";
}

export default function VoiceDictation({
  language,
  onInsert,
  onUndo,
  variant = "light",
}: {
  language: VoiceLanguage;
  /** Sisipkan kode hasil dikte ke posisi kursor editor. */
  onInsert: (code: string, cursorOffset?: number) => void;
  /** Urungkan sisipan terakhir, kalau editor menyediakan undo. */
  onUndo?: () => void;
  /** "light" untuk halaman terang, "dark" untuk area editor workspace. */
  variant?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  /** null sebelum pengecekan dukungan selesai di mount. */
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [lastHeard, setLastHeard] = useState("");
  const [lastMatch, setLastMatch] = useState<VoiceCommandMatch | null>(null);
  const [message, setMessage] = useState<{
    kind: "ok" | "warn";
    text: string;
  } | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const ctorRef = useRef<SpeechRecognitionCtor | null>(null);
  const messageTimerRef = useRef<number | null>(null);
  // Teks final terakhir yang sudah diproses di sesi dengar ini:
  // sebagian browser memanggil onresult dua kali untuk hasil final
  // yang sama (resultIndex tumpang tindih), tanpa ini perintah
  // yang sama tersisip dua kali.
  const lastFinalRef = useRef<string | null>(null);

  const dark = variant === "dark";
  const s = {
    container: dark
      ? "border-b border-white/10 bg-[#211d33]"
      : "rounded-card border border-line bg-surface",
    headerText: dark ? "text-white" : "text-ink",
    headerHint: dark ? "text-white/60" : "text-muted",
    bodyText: dark ? "text-white/60" : "text-muted",
    chip: dark
      ? "border-white/15 bg-white/5 text-white/85 hover:bg-white/10"
      : "border-line bg-surface-soft text-ink hover:bg-surface",
    card: dark ? "border-white/10 bg-white/5" : "border-line bg-surface-soft",
    cardText: dark ? "text-white" : "text-ink",
    cardMuted: dark ? "text-white/60" : "text-muted",
  };

  const showMessage = (kind: "ok" | "warn", text: string) => {
    setMessage({ kind, text });
    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current);
    }
    messageTimerRef.current = window.setTimeout(() => setMessage(null), 5000);
  };

  useEffect(() => {
    ctorRef.current = getSpeechRecognitionCtor();
    setSupported(ctorRef.current !== null);
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Abaikan, komponen sudah dilepas.
      }
      recognitionRef.current = null;
      if (messageTimerRef.current !== null) {
        window.clearTimeout(messageTimerRef.current);
      }
    };
  }, []);

  const insertMatch = (match: VoiceCommandMatch, said: string) => {
    onInsert(match.code, match.cursorOffset);
    setLastMatch(match);
    setLastHeard(said);
    showMessage("ok", `Kode ${match.label} disisipkan ke editor.`);
  };

  const startListening = () => {
    const Ctor = ctorRef.current;
    if (!Ctor) {
      showMessage(
        "warn",
        "Browser ini belum mendukung pengenalan suara. Coba buka Codexa di Chrome Android atau Chrome di laptop.",
      );
      return;
    }
    try {
      recognitionRef.current?.abort();
    } catch {
      // Abaikan, buat pengenal baru.
    }
    const recognition = new Ctor();
    recognition.lang = "id-ID";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      let interim = "";
      let finalText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) finalText += text;
        else interim += text;
      }
      if (interim) setHeard(interim);
      if (finalText) {
        const said = finalText.trim();
        // Hasil final yang sama dari event ganda dilewati.
        if (said && said === lastFinalRef.current) return;
        lastFinalRef.current = said;
        setHeard("");
        setLastHeard(said);
        const match = matchVoiceCommand(said, language);
        if (match) {
          insertMatch(match, said);
        } else {
          setLastMatch(null);
          showMessage(
            "warn",
            `Perintah "${said}" belum dikenali. Coba salah satu perintah di bawah.`,
          );
        }
      }
    };
    recognition.onerror = (event) => {
      const text = errorMessage(event.error);
      if (text) showMessage("warn", text);
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    setHeard("");
    setMessage(null);
    lastFinalRef.current = null;
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
      recognitionRef.current = null;
      showMessage("warn", "Mikrofon tidak bisa dimulai. Coba lagi.");
    }
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      setListening(false);
      recognitionRef.current = null;
    }
  };

  const commands = commandsForLanguage(language);

  return (
    <div className={s.container}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`flex min-h-11 w-full items-center justify-between px-4 text-left text-sm font-semibold ${s.headerText}`}
      >
        <span>Dikte Kode Suara</span>
        <span className={`text-xs font-medium ${s.headerHint}`} aria-hidden="true">
          {open ? "Tutup" : "Bicara, jadi kode"}
        </span>
      </button>
      {open ? (
        <div
          className={`border-t px-4 py-3 ${dark ? "border-white/10" : "border-line"}`}
        >
          <p className={`text-xs leading-relaxed ${s.bodyText}`}>
            Tekan mikrofon lalu ucapkan perintah, misal &quot;buat paragraf
            isi halo&quot;. Suara dikenali oleh browser, perintah diubah jadi
            kode di HP kamu, lalu langsung masuk ke posisi kursor editor.
          </p>

          {supported === false ? (
            <p className="mt-3 rounded-lg bg-accent-soft px-3 py-2 text-sm font-medium text-accent-ink">
              Browser ini belum mendukung pengenalan suara, jadi tombol
              mikrofon tidak bisa dipakai di sini. Safari iPhone termasuk yang
              belum mendukung. Perintah di bawah tetap bisa diketuk untuk
              menyisipkan kodenya, dan mikrofon bisa dipakai di Chrome Android
              atau Chrome di laptop.
            </p>
          ) : null}

          {message ? (
            <p
              aria-live="polite"
              className={`mt-3 rounded-lg px-3 py-2 text-sm font-medium ${
                message.kind === "ok"
                  ? "bg-accent-soft text-accent-ink"
                  : dark
                    ? "bg-white/10 text-white"
                    : "bg-surface-soft text-ink"
              }`}
            >
              {message.text}
            </p>
          ) : null}

          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              disabled={supported === false}
              onClick={listening ? stopListening : startListening}
              aria-label={
                listening ? "Berhenti mendengarkan" : "Mulai mendengarkan"
              }
              className={`flex min-h-11 min-w-11 items-center justify-center rounded-full px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-40 ${
                listening
                  ? "bg-danger hover:opacity-90"
                  : "bg-accent hover:bg-accent-strong"
              }`}
            >
              {listening ? (
                <>
                  <span
                    aria-hidden="true"
                    className="mr-2 h-2 w-2 animate-pulse rounded-full bg-white"
                  />
                  Berhenti
                </>
              ) : (
                "Mulai bicara"
              )}
            </button>
            <p className={`text-xs leading-relaxed ${s.bodyText}`} aria-live="polite">
              {listening
                ? heard
                  ? `Kamu bilang: ${heard}`
                  : "Mendengarkan, ucapkan perintahmu."
                : supported === false
                  ? "Mikrofon tidak tersedia di browser ini."
                  : "Satu perintah sekali dengar, lalu ketuk lagi untuk perintah berikutnya."}
            </p>
          </div>

          {lastHeard && lastMatch ? (
            <div className={`mt-3 rounded-lg border p-3 ${s.card}`}>
              <p className={`text-xs font-semibold ${s.cardText}`}>
                Terakhir: &quot;{lastHeard}&quot; jadi {lastMatch.label}
              </p>
              <p
                className={`mt-2 overflow-x-auto whitespace-pre rounded-lg border px-3 py-2 font-mono text-[13px] ${
                  dark
                    ? "border-white/10 bg-black/30 text-white/85"
                    : "border-line bg-surface text-ink"
                }`}
              >
                {lastMatch.code}
              </p>
              {onUndo ? (
                <button
                  type="button"
                  onClick={() => {
                    onUndo();
                    setLastMatch(null);
                    showMessage("ok", "Sisipan terakhir dibatalkan.");
                  }}
                  className="mt-2 min-h-11 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
                >
                  Batalkan sisipan
                </button>
              ) : null}
            </div>
          ) : null}

          <div className="mt-3">
            <p className={`text-xs font-semibold ${s.cardText}`}>
              Perintah yang bisa dipakai ({CODE_LANGUAGE_LABEL[language]})
            </p>
            <p className={`mt-0.5 text-xs leading-relaxed ${s.bodyText}`}>
              Ketuk perintah untuk menyisipkan kodenya langsung, tanpa
              mikrofon.
            </p>
            <ul className="mt-2 grid grid-cols-1 gap-2">
              {commands.map((cmd) => (
                <li key={cmd.id}>
                  <button
                    type="button"
                    onClick={() => {
                      const m = matchVoiceCommand(cmd.say, language);
                      if (m) insertMatch(m, cmd.say);
                    }}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${s.chip}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-xs font-semibold">
                        {cmd.say}
                      </span>
                      <span className={`block truncate text-[11px] ${s.cardMuted}`}>
                        {cmd.description}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 text-[11px] font-semibold ${s.cardMuted}`}
                      aria-hidden="true"
                    >
                      Sisipkan
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
