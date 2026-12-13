/**
 * Laporan Pola Kesalahan (Opus no 7).
 *
 * Mencatat jenis kesalahan yang sering terjadi, dikelompokkan per jenis,
 * lalu merangkumnya jadi laporan mingguan di dashboard. Sumbernya:
 *
 * - Pesan error runtime JavaScript dari preview latihan (dikirim iframe
 *   lewat postMessage tipe "error", diklasifikasi dari teks pesannya).
 * - Analisis statis saat Jalankan gagal: tag HTML tidak ditutup,
 *   properti CSS yang tidak dikenal, kurung atau tanda kutip JS yang
 *   tidak berpasangan.
 * - Jawaban kuis yang salah: dicatat sebagai pola konsep per jalur
 *   (HTML, CSS, atau JavaScript), memakai hook yang sama dengan
 *   Pengingat Ulang supaya tidak ada sistem pencatatan kedua.
 *
 * Semua fungsi di sini murni kecuali helper `*Now` di bawah, yang
 * membaca dan menulis localStorage. Disimpan di localStorage perangkat
 * saja (kunci `codexa-error-patterns-v1`), seperti Mesin Waktu dan
 * Pengingat Ulang. Tidak ada sinkronisasi Supabase, jadi laporan tidak
 * ikut pindah perangkat dan sama untuk tamu maupun akun.
 */

import { scanTags } from "@/lib/tag-pair";
import { parseLessonKey, todayStr } from "@/lib/review";
import { parseLocalDate, weekMondayLocal } from "@/lib/date";

export const ERROR_LOG_KEY = "codexa-error-patterns-v1";
/** Kejadian paling banyak yang disimpan, yang lama dibuang. */
export const ERROR_LOG_MAX_EVENTS = 500;

export type ErrorPatternId =
  | "tag-tidak-ditutup"
  | "kurung-kurang"
  | "tanda-kutip"
  | "variabel-tidak-ada"
  | "css-salah-ketik"
  | "bukan-fungsi"
  | "properti-kosong"
  | "const-diubah"
  | "rekursi-tanpa-henti"
  | "konsep-html"
  | "konsep-css"
  | "konsep-js"
  | "lainnya";

export type ErrorPattern = {
  id: ErrorPatternId;
  title: string;
  /** Penjelasan singkat, satu sampai dua kalimat. */
  explanation: string;
  /** Pelajaran yang membahas topik ini. */
  lessonKey: string;
  /** Kasus Detektif Bug yang melatih pola ini, kalau ada. */
  bugCaseId?: string;
};

export const ERROR_PATTERNS: Record<ErrorPatternId, ErrorPattern> = {
  "tag-tidak-ditutup": {
    id: "tag-tidak-ditutup",
    title: "Tag HTML tidak ditutup",
    explanation:
      "Ada tag pembuka yang tidak punya pasangan penutup, jadi isi di bawahnya ikut tertelan ke dalam tag itu.",
    lessonKey: "html/struktur-dokumen",
    bugCaseId: "judul-tanpa-penutup",
  },
  "kurung-kurang": {
    id: "kurung-kurang",
    title: "Kurung kurang",
    explanation:
      "Ada kurung buka yang belum punya pasangan tutup, atau tanda yang kurang sebelum kata berikutnya.",
    lessonKey: "javascript/fungsi",
    bugCaseId: "kurung-kurang",
  },
  "tanda-kutip": {
    id: "tanda-kutip",
    title: "Tanda kutip tidak berpasangan",
    explanation:
      "Tanda kutip buka tidak ketemu pasangan tutupnya, jadi teksnya dibaca sebagai kode yang rusak.",
    lessonKey: "javascript/tipe-data",
  },
  "variabel-tidak-ada": {
    id: "variabel-tidak-ada",
    title: "Variabel belum dibuat",
    explanation:
      "Nama variabel dipakai tapi belum pernah dibuat, atau ejaannya beda dengan saat dibuat.",
    lessonKey: "javascript/variabel",
    bugCaseId: "nama-variabel-salah",
  },
  "css-salah-ketik": {
    id: "css-salah-ketik",
    title: "Properti CSS salah ketik",
    explanation:
      "Nama properti CSS tidak dikenali browser, biasanya karena salah ketik, jadi gayanya tidak nempel.",
    lessonKey: "css/pengenalan-css",
    bugCaseId: "warna-salah-ketik",
  },
  "bukan-fungsi": {
    id: "bukan-fungsi",
    title: "Memanggil yang bukan fungsi",
    explanation:
      "Sesuatu yang isinya bukan fungsi dipanggil dengan tanda kurung, biasanya karena namanya tertukar.",
    lessonKey: "javascript/fungsi",
  },
  "properti-kosong": {
    id: "properti-kosong",
    title: "Membaca properti dari nilai kosong",
    explanation:
      "Kode membaca properti dari sesuatu yang isinya kosong, jadi pastikan variabelnya sudah berisi nilai dulu.",
    lessonKey: "javascript/object",
  },
  "const-diubah": {
    id: "const-diubah",
    title: "Variabel const diubah",
    explanation:
      "Variabel yang dibuat dengan const tidak bisa diubah nilainya, ganti ke let kalau memang perlu berubah.",
    lessonKey: "javascript/variabel",
  },
  "rekursi-tanpa-henti": {
    id: "rekursi-tanpa-henti",
    title: "Fungsi memanggil diri tanpa berhenti",
    explanation:
      "Fungsi memanggil dirinya sendiri tanpa kondisi berhenti, jadi tumpukan panggilannya penuh.",
    lessonKey: "javascript/fungsi",
  },
  "konsep-html": {
    id: "konsep-html",
    title: "Konsep HTML belum kuat",
    explanation:
      "Jawaban kuis HTML ada yang salah, artinya konsep dasar HTML di pelajaran itu perlu diulang.",
    lessonKey: "html/pengenalan-html",
  },
  "konsep-css": {
    id: "konsep-css",
    title: "Konsep CSS belum kuat",
    explanation:
      "Jawaban kuis CSS ada yang salah, artinya konsep dasar CSS di pelajaran itu perlu diulang.",
    lessonKey: "css/pengenalan-css",
  },
  "konsep-js": {
    id: "konsep-js",
    title: "Konsep JavaScript belum kuat",
    explanation:
      "Jawaban kuis JavaScript ada yang salah, artinya konsep dasar JavaScript di pelajaran itu perlu diulang.",
    lessonKey: "javascript/pengenalan-javascript",
  },
  lainnya: {
    id: "lainnya",
    title: "Kesalahan lain",
    explanation:
      "Pesan error yang tidak cocok dengan pola yang dikenal, baca pesan aslinya dan cek baris yang ditunjuk.",
    lessonKey: "javascript/pengenalan-javascript",
  },
};

export type ErrorEventSource = "error" | "static" | "quiz";

export type ErrorEvent = {
  pattern: ErrorPatternId;
  /** Kunci "pathId/lessonId" tempat kesalahan terjadi. */
  lessonKey: string;
  /** Tanggal kejadian, YYYY-MM-DD. */
  at: string;
  source: ErrorEventSource;
};

export type ErrorLog = {
  events: ErrorEvent[];
};

export type WeeklyPatternRow = {
  pattern: ErrorPattern;
  count: number;
  /** Pelajaran tempat pola ini paling sering muncul minggu ini. */
  lessonKey: string;
};

/**
 * Klasifikasi pesan error runtime ke pola. Polanya mengikuti tabel
 * aturan pesan ramah di lib/friendly-errors.ts, supaya satu pesan
 * yang sama selalu jatuh ke pola yang sama.
 */
export function classifyErrorMessage(raw: string): ErrorPatternId {
  const msg = raw.trim();
  if (!msg) return "lainnya";
  if (/is not defined|can't find variable/i.test(msg)) {
    return "variabel-tidak-ada";
  }
  if (/is not a function/i.test(msg)) return "bukan-fungsi";
  if (
    /cannot read propert/i.test(msg) ||
    /cannot set propert/i.test(msg)
  ) {
    return "properti-kosong";
  }
  if (/assignment to constant/i.test(msg)) return "const-diubah";
  if (/maximum call stack/i.test(msg)) return "rekursi-tanpa-henti";
  if (/unexpected end of input|missing \) after argument list/i.test(msg)) {
    return "kurung-kurang";
  }
  if (/invalid or unexpected token/i.test(msg)) return "tanda-kutip";
  if (/unexpected token|unexpected identifier/i.test(msg)) {
    return "kurung-kurang";
  }
  return "lainnya";
}

/** Properti CSS yang dikenal, untuk membedakan salah ketik dari yang sah. */
const KNOWN_CSS_PROPS = new Set([
  "accent-color",
  "align-content",
  "align-items",
  "align-self",
  "animation",
  "aspect-ratio",
  "backdrop-filter",
  "background",
  "background-color",
  "background-image",
  "background-position",
  "background-repeat",
  "background-size",
  "border",
  "border-bottom",
  "border-collapse",
  "border-color",
  "border-left",
  "border-radius",
  "border-right",
  "border-style",
  "border-top",
  "border-width",
  "bottom",
  "box-shadow",
  "box-sizing",
  "caret-color",
  "clear",
  "clip-path",
  "color",
  "column-gap",
  "content",
  "cursor",
  "display",
  "filter",
  "flex",
  "flex-basis",
  "flex-direction",
  "flex-grow",
  "flex-shrink",
  "flex-wrap",
  "float",
  "font-family",
  "font-size",
  "font-style",
  "font-weight",
  "gap",
  "grid",
  "grid-column",
  "grid-row",
  "grid-template-columns",
  "grid-template-rows",
  "height",
  "inset",
  "justify-content",
  "justify-self",
  "left",
  "letter-spacing",
  "line-height",
  "list-style",
  "list-style-type",
  "margin",
  "margin-bottom",
  "margin-left",
  "margin-right",
  "margin-top",
  "max-height",
  "max-width",
  "min-height",
  "min-width",
  "object-fit",
  "opacity",
  "order",
  "outline",
  "outline-offset",
  "overflow",
  "overflow-x",
  "overflow-y",
  "padding",
  "padding-bottom",
  "padding-left",
  "padding-right",
  "padding-top",
  "place-content",
  "place-items",
  "pointer-events",
  "position",
  "resize",
  "right",
  "row-gap",
  "scroll-behavior",
  "table-layout",
  "text-align",
  "text-decoration",
  "text-indent",
  "text-shadow",
  "text-transform",
  "top",
  "transform",
  "transition",
  "user-select",
  "vertical-align",
  "visibility",
  "white-space",
  "width",
  "word-spacing",
  "z-index",
]);

/** Tag HTML yang masih terbuka di akhir kode, null kalau semua ketutup. */
function findUnclosedTag(code: string): string | null {
  const stack: string[] = [];
  for (const tag of scanTags(code)) {
    if (tag.kind === "open") {
      stack.push(tag.tag);
    } else if (tag.kind === "close") {
      // Tag penutup hanya menutup tag yang sedang terbuka di atas
      // tumpukan. Sebelumnya penutup apa pun memotong tumpukan sampai
      // kemunculan terakhir nama itu, jadi tag yang tidak ditutup di
      // tengah (misal <span> di dalam <div>) ikut hilang dari laporan.
      if (stack.length > 0 && stack[stack.length - 1] === tag.tag) {
        stack.pop();
      }
    }
  }
  return stack.length > 0 ? stack[stack.length - 1] : null;
}

/** Properti CSS pertama yang tidak dikenal, null kalau semua dikenal. */
function findUnknownCssProp(code: string): string | null {
  const stripped = code.replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0;
  let buffer = "";
  for (let i = 0; i < stripped.length; i++) {
    const ch = stripped[i];
    if (ch === "{") {
      depth += 1;
      buffer = "";
      continue;
    }
    if (ch === "}") {
      if (depth >= 1) {
        const prop = readDeclarationProp(buffer);
        if (prop) return prop;
      }
      depth = Math.max(0, depth - 1);
      buffer = "";
      continue;
    }
    if (ch === ";" && depth >= 1) {
      const prop = readDeclarationProp(buffer);
      if (prop) return prop;
      buffer = "";
      continue;
    }
    buffer += ch;
  }
  if (depth >= 1) return readDeclarationProp(buffer);
  return null;
}

/** Nama properti dari satu deklarasi, null kalau sah atau bukan deklarasi. */
function readDeclarationProp(declaration: string): string | null {
  const m = /^\s*([a-zA-Z-]+)\s*:/.exec(declaration);
  if (!m) return null;
  const prop = (m[1] ?? "").toLowerCase();
  if (!prop || prop.startsWith("--") || prop.startsWith("-")) return null;
  return KNOWN_CSS_PROPS.has(prop) ? null : prop;
}

/**
 * Pindai kode JavaScript dengan mesin state sederhana: lewati string,
 * template literal, komentar, dan regex literal, lalu cek pasangan
 * kurung. Kembalikan pola yang ditemukan, null kalau tidak ada yang aneh.
 *
 * Dua hal yang dulu salah: regex literal (`/pola/` yang berisi `//`
 * atau `/*`) dibaca sebagai awal komentar, dan string di dalam
 * `${...}` template literal tidak dilacak, jadi `}` di dalam string
 * itu menutup ekspresi terlalu cepat. Keduanya diperbaiki di sini:
 * `/` hanya dianggap awal regex kalau token sebelumnya mengizinkan
 * regex (bukan sesudah identifier, angka, `)` atau `]`), dan konteks
 * bersarang (template -> ekspresi -> string/template) dilacak lewat
 * tumpukan konteks.
 */
function findJsImbalance(code: string): ErrorPatternId | null {
  const stack: string[] = [];
  const OPEN = new Set(["{", "[", "("]);
  const CLOSE: Record<string, string> = { "}": "{", "]": "[", ")": "(" };
  // Konteks bersarang: "code" untuk kode biasa dan isi ${...},
  // "tpl" untuk isi template literal, "sq"/"dq" string, "regex",
  // "line"/"block" komentar.
  const ctx: string[] = ["code"];
  let escaped = false;
  // Token signifikan terakhir di konteks kode saat ini, untuk membedakan
  // `/` pembagi dengan `/` awal regex.
  let prevSig = "";
  let prevWord = "";
  let word = "";
  const REGEX_AFTER_WORD = new Set([
    "return", "typeof", "case", "delete", "void", "in", "of", "new",
    "instanceof", "yield", "await", "throw", "else", "do",
  ]);
  const REGEX_AFTER_CHAR = new Set([
    "", "(", "[", "{", ",", "=", ":", ";", "!", "&", "|", "?", "+",
    "-", "*", "%", "<", ">", "^", "~",
  ]);

  const top = () => ctx[ctx.length - 1];
  const noteWordEnd = () => {
    if (word) {
      prevWord = word;
      word = "";
      // Identifier selesai dibaca: token terakhir adalah nilai, jadi
      // `/` sesudahnya adalah pembagi, bukan awal regex.
      prevSig = "x";
    }
  };

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const next = code[i + 1] ?? "";
    const state = top();

    if (state === "line") {
      if (ch === "\n") ctx.pop();
      continue;
    }
    if (state === "block") {
      if (ch === "*" && next === "/") {
        ctx.pop();
        i += 1;
      }
      continue;
    }
    if (state === "sq" || state === "dq") {
      const quote = state === "sq" ? "'" : '"';
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === quote) ctx.pop();
      else if (ch === "\n") return "tanda-kutip";
      continue;
    }
    if (state === "regex") {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === "[") {
        ctx.push("regexClass");
        continue;
      }
      if (ch === "\n") return "kurung-kurang";
      if (ch === "/") {
        ctx.pop();
        // Lewati flag regex (g, i, m, s, u, y).
        while (/[a-z]/i.test(code[i + 1] ?? "")) i += 1;
        prevSig = "/";
        prevWord = "";
      }
      continue;
    }
    if (state === "regexClass") {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === "]") ctx.pop();
      else if (ch === "\n") return "kurung-kurang";
      continue;
    }
    if (state === "tpl") {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === "`") {
        ctx.pop();
        continue;
      }
      if (ch === "$" && next === "{") {
        stack.push("${");
        ctx.push("code");
        prevSig = "";
        prevWord = "";
        word = "";
        i += 1;
        continue;
      }
      continue;
    }
    // state code (kode biasa atau isi ${...})
    if (ch === "/" && next === "/") {
      noteWordEnd();
      ctx.push("line");
      i += 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      noteWordEnd();
      ctx.push("block");
      i += 1;
      continue;
    }
    if (ch === "/" && (REGEX_AFTER_CHAR.has(prevSig) || REGEX_AFTER_WORD.has(prevWord))) {
      noteWordEnd();
      ctx.push("regex");
      prevSig = "";
      prevWord = "";
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      word += ch;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      noteWordEnd();
      prevSig = "0";
      continue;
    }
    if (ch === "'" || ch === '"') {
      noteWordEnd();
      ctx.push(ch === "'" ? "sq" : "dq");
      prevSig = ch;
      continue;
    }
    if (ch === "`") {
      noteWordEnd();
      ctx.push("tpl");
      prevSig = "`";
      continue;
    }
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      noteWordEnd();
      continue;
    }
    noteWordEnd();
    if (OPEN.has(ch)) {
      stack.push(ch);
      prevSig = ch;
      continue;
    }
    if (ch in CLOSE) {
      const t = stack.pop();
      if (ch === "}") {
        if (t === "${") {
          // Tutup ekspresi ${...}, kembali ke template literal.
          ctx.pop();
          prevSig = "}";
          continue;
        }
        if (t !== "{") return "kurung-kurang";
        prevSig = "}";
        continue;
      }
      if (t !== CLOSE[ch]) return "kurung-kurang";
      prevSig = ch;
      continue;
    }
    prevSig = ch;
  }
  const state = top();
  if (state === "sq" || state === "dq" || state === "tpl" || state === "regex") {
    return "tanda-kutip";
  }
  if (stack.length > 0) return "kurung-kurang";
  return null;
}

/**
 * Analisis statis kode saat Jalankan gagal. Hanya mengembalikan pola
 * kalau ada bukti konkret di kode, null kalau kodenya terlihat bersih
 * (misalnya cek gagal karena isi yang diharapkan belum ada).
 */
export function analyzeCode(
  code: string,
  language: string,
): ErrorPatternId | null {
  if (language === "html") {
    return findUnclosedTag(code) ? "tag-tidak-ditutup" : null;
  }
  if (language === "css") {
    return findUnknownCssProp(code) ? "css-salah-ketik" : null;
  }
  if (language === "javascript") {
    return findJsImbalance(code);
  }
  return null;
}

/** Senin minggu ini sebagai YYYY-MM-DD, dihitung di kalender lokal. */
export function weekMonday(today: string = todayStr()): string {
  return weekMondayLocal(today);
}

/** Label rentang minggu ini, misal "7-13 Des 2026". */
export function weekRangeLabel(today: string = todayStr()): string {
  const monday = weekMonday(today);
  const base = parseLocalDate(monday);
  if (!base) return monday;
  const sunday = new Date(base);
  sunday.setDate(sunday.getDate() + 6);
  const fmt = (d: Date) =>
    d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const start = fmt(base);
  const end = fmt(sunday);
  const startDay = base.getDate();
  const sameMonthYear =
    base.getMonth() === sunday.getMonth() &&
    base.getFullYear() === sunday.getFullYear();
  if (sameMonthYear) {
    const monthYear = base.toLocaleDateString("id-ID", {
      month: "short",
      year: "numeric",
    });
    return `${startDay}-${sunday.getDate()} ${monthYear}`;
  }
  return `${start} - ${end}`;
}

export function emptyErrorLog(): ErrorLog {
  return { events: [] };
}

function normalizeEvent(raw: unknown): ErrorEvent | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (
    typeof r.pattern !== "string" ||
    !(r.pattern in ERROR_PATTERNS)
  ) {
    return null;
  }
  if (
    typeof r.lessonKey !== "string" ||
    !parseLessonKey(r.lessonKey)
  ) {
    return null;
  }
  if (
    typeof r.at !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(r.at) ||
    Number.isNaN(Date.parse(`${r.at}T00:00:00Z`))
  ) {
    return null;
  }
  if (r.source !== "error" && r.source !== "static" && r.source !== "quiz") {
    return null;
  }
  return {
    pattern: r.pattern as ErrorPatternId,
    lessonKey: r.lessonKey,
    at: r.at,
    source: r.source,
  };
}

/** Bersihkan data simpanan yang rusak atau dari versi lama. */
export function normalizeErrorLog(raw: unknown): ErrorLog {
  if (typeof raw !== "object" || raw === null) return emptyErrorLog();
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.events)) return emptyErrorLog();
  const events: ErrorEvent[] = [];
  for (const entry of r.events) {
    const event = normalizeEvent(entry);
    if (event) events.push(event);
  }
  return { events: events.slice(-ERROR_LOG_MAX_EVENTS) };
}

export function loadErrorLog(): ErrorLog {
  if (typeof window === "undefined") return emptyErrorLog();
  try {
    const raw = window.localStorage.getItem(ERROR_LOG_KEY);
    if (!raw) return emptyErrorLog();
    return normalizeErrorLog(JSON.parse(raw) as unknown);
  } catch {
    return emptyErrorLog();
  }
}

export function saveErrorLog(log: ErrorLog): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(log));
  } catch {
    // Penyimpanan penuh atau tidak tersedia, sesi ini tetap jalan.
  }
}

/** Catat satu kejadian kesalahan. Kejadian lama dibuang saat penuh. */
export function recordError(
  log: ErrorLog,
  pattern: ErrorPatternId,
  lessonKey: string,
  source: ErrorEventSource,
  at: string = todayStr(),
): ErrorLog {
  if (!parseLessonKey(lessonKey)) return log;
  const events = [...log.events, { pattern, lessonKey, at, source }];
  return { events: events.slice(-ERROR_LOG_MAX_EVENTS) };
}

/** Jumlah kejadian minggu ini (Senin sampai hari ini). */
export function weekTotal(log: ErrorLog, today: string = todayStr()): number {
  const monday = weekMonday(today);
  return log.events.filter((e) => e.at >= monday && e.at <= today).length;
}

/**
 * Rangkuman minggu ini: pola diurutkan dari yang paling sering,
 * masing-masing dengan pelajaran tempat pola itu paling sering muncul.
 */
export function weeklySummary(
  log: ErrorLog,
  today: string = todayStr(),
): WeeklyPatternRow[] {
  const monday = weekMonday(today);
  const counts = new Map<ErrorPatternId, number>();
  const lessons = new Map<ErrorPatternId, Map<string, number>>();
  for (const event of log.events) {
    if (event.at < monday || event.at > today) continue;
    counts.set(event.pattern, (counts.get(event.pattern) ?? 0) + 1);
    const perLesson = lessons.get(event.pattern) ?? new Map<string, number>();
    perLesson.set(
      event.lessonKey,
      (perLesson.get(event.lessonKey) ?? 0) + 1,
    );
    lessons.set(event.pattern, perLesson);
  }
  const rows: WeeklyPatternRow[] = [];
  for (const [patternId, count] of counts) {
    const perLesson = lessons.get(patternId) ?? new Map<string, number>();
    let lessonKey = ERROR_PATTERNS[patternId].lessonKey;
    let best = 0;
    for (const [key, n] of perLesson) {
      if (n > best) {
        best = n;
        lessonKey = key;
      }
    }
    rows.push({ pattern: ERROR_PATTERNS[patternId], count, lessonKey });
  }
  rows.sort(
    (a, b) =>
      b.count - a.count || a.pattern.title.localeCompare(b.pattern.title),
  );
  return rows;
}

/** Helper perangkat: catat satu kejadian kesalahan. */
export function recordErrorNow(
  pattern: ErrorPatternId,
  lessonKey: string,
  source: ErrorEventSource,
): void {
  saveErrorLog(recordError(loadErrorLog(), pattern, lessonKey, source));
}

/** Helper perangkat: jawaban kuis salah dicatat sebagai pola konsep. */
export function recordQuizPatternNow(
  lessonKey: string,
  pathId: string,
): void {
  const pattern: ErrorPatternId =
    pathId === "html"
      ? "konsep-html"
      : pathId === "css"
        ? "konsep-css"
        : pathId === "javascript"
          ? "konsep-js"
          : "lainnya";
  recordErrorNow(pattern, lessonKey, "quiz");
}
