import type {
  Challenge,
  ChallengeLevel,
  ChallengeLanguage,
  ChallengeTest,
} from "./challenges";

/**
 * Tantangan Mingguan Bertema (Weekly Mini-Jam).
 *
 * Satu tantangan aktif per minggu, temanya berputar secara deterministik
 * dari daftar 8 tema berdasarkan nomor minggu ISO. Minggu berjalan Senin
 * 00:00 sampai Minggu 23:59 WIB (Asia/Jakarta), jadi hitung mundur dan
 * penentuan minggu memakai zona waktu WIB, bukan UTC.
 *
 * Id tantangan mingguan memakai format `mini-jam-YYYY-Www` (misal
 * `mini-jam-2026-W50`). Id itu yang dicatat di localStorage dan tabel
 * `challenge_submissions`, jadi riwayat minggu lalu tersimpan otomatis
 * tanpa tabel atau migrasi baru. Penilaian memakai grading yang sama
 * dengan tantangan biasa (lib/grade-challenge.ts).
 */

export const MINI_JAM_XP = 50;

export const MINI_JAM_PREFIX = "mini-jam-";

export type MiniJamTheme = {
  /** Label tema, misal "Profil Diri". */
  theme: string;
  /** Satu kalimat tentang tema minggu ini. */
  themeBlurb: string;
  title: string;
  level: ChallengeLevel;
  language: ChallengeLanguage;
  description: string;
  instructions: string;
  starterCode: string;
  tests: ChallengeTest[];
  explanation: string;
  hints: string[];
};

/** 8 tema yang berputar tiap minggu, berurutan dari minggu 1. */
export const MINI_JAM_THEMES: MiniJamTheme[] = [
  {
    theme: "Profil Diri",
    themeBlurb: "Perkenalkan dirimu lewat kartu profil.",
    title: "Kartu Profil",
    level: "pemula",
    language: "html",
    description:
      "Buat kartu profil dengan nama, foto, dan bio singkat.",
    instructions:
      "Buat elemen h1 berisi teks Aku Pembelajar. Lalu buat gambar (img) dengan src foto.jpg dan alt Foto profil. Terakhir, buat paragraf berisi Aku sedang belajar coding di Codexa.",
    starterCode: "<!-- Buat kartu profil di sini -->\n",
    tests: [
      { label: "Ada elemen h1", kind: "code", needle: "<h1>" },
      { label: 'Judul berisi "Aku Pembelajar"', kind: "text", needle: "Aku Pembelajar" },
      { label: 'Gambar punya alt "Foto profil"', kind: "code", needle: 'alt="Foto profil"' },
    ],
    explanation:
      "Kartu profil adalah gabungan judul, gambar, dan teks. h1 untuk nama, img dengan alt untuk foto, p untuk bio singkat.",
    hints: [
      "Kartu profil butuh tiga bagian: judul nama, gambar foto, dan satu paragraf bio.",
      "Judul pakai h1 berisi Aku Pembelajar, foto pakai img dengan src dan alt.",
      "Tulis <h1>Aku Pembelajar</h1>, lalu <img src=\"foto.jpg\" alt=\"Foto profil\">, lalu <p>Aku sedang belajar coding di Codexa.</p>.",
    ],
  },
  {
    theme: "Tombol Ajaib",
    themeBlurb: "Satu tombol, dua tampilan: biasa dan hover.",
    title: "Tombol Ajaib",
    level: "pemula",
    language: "css",
    description:
      "Beri gaya pada tombol dan ubah warnanya saat kursor menyentuhnya.",
    instructions:
      "Buat class .tombol dengan background #6d28d9 dan warna teks putih. Lalu buat .tombol:hover dengan background #5b21b6 dan border-radius 8px.",
    starterCode: "/* Tulis gaya tombol di sini */\n",
    tests: [
      { label: "Ada class .tombol", kind: "code", needle: ".tombol" },
      { label: "Tombol memakai #6d28d9", kind: "code", needle: "#6d28d9" },
      { label: "Ada gaya :hover", kind: "code", needle: ":hover" },
    ],
    explanation:
      ":hover adalah pseudo-class yang aktif saat kursor berada di atas elemen. Warna hover yang lebih gelap memberi umpan balik visual bahwa tombol bisa diklik.",
    hints: [
      "Satu class untuk tampilan biasa, satu lagi untuk saat kursor berada di atas tombol.",
      "Class .tombol mengatur background dan warna teks, .tombol:hover mengatur background dan sudut saat hover.",
      "Tulis .tombol { background: #6d28d9; color: #fff; } lalu .tombol:hover { background: #5b21b6; border-radius: 8px; }.",
    ],
  },
  {
    theme: "Hitung Cepat",
    themeBlurb: "Fungsi kecil untuk perkalian.",
    title: "Kalkulator Mini",
    level: "menengah",
    language: "javascript",
    description:
      "Tulis fungsi yang mengalikan dua angka dan mengembalikan hasilnya.",
    instructions:
      "Buat fungsi bernama kali yang menerima dua parameter a dan b, lalu kembalikan a * b dengan return.",
    starterCode: "function kali(a, b) {\n  \n}\n",
    tests: [
      { label: "kali(3, 4) sama dengan 12", kind: "js", expr: "kali(3, 4)", expected: 12 },
      { label: "kali(0, 5) sama dengan 0", kind: "js", expr: "kali(0, 5)", expected: 0 },
      { label: "kali(-2, 3) sama dengan -6", kind: "js", expr: "kali(-2, 3)", expected: -6 },
    ],
    explanation:
      "Fungsi harus mengembalikan nilai dengan return, bukan hanya mencetaknya. Test memanggil fungsi dengan angka berbeda, jadi jawaban harus benar untuk semua masukan.",
    hints: [
      "Fungsi harus mengembalikan nilai, bukan hanya mencetaknya. Ingat kata kunci untuk mengembalikan nilai.",
      "Di dalam fungsi kali, kembalikan hasil a dikali b.",
      "Tulis return a * b; di dalam fungsi kali.",
    ],
  },
  {
    theme: "Daftar Kegiatan",
    themeBlurb: "Hitung tugas yang sudah selesai.",
    title: "Hitung Tugas Selesai",
    level: "menengah",
    language: "javascript",
    description:
      "Hitung berapa tugas yang sudah selesai dari sebuah daftar.",
    instructions:
      "Buat fungsi bernama hitungSelesai yang menerima array berisi nilai true dan false, lalu kembalikan jumlah nilai true di dalamnya.",
    starterCode: "function hitungSelesai(selesai) {\n  \n}\n",
    tests: [
      { label: "hitungSelesai([true, false, true]) sama dengan 2", kind: "js", expr: "hitungSelesai([true, false, true])", expected: 2 },
      { label: "hitungSelesai([]) sama dengan 0", kind: "js", expr: "hitungSelesai([])", expected: 0 },
      { label: "hitungSelesai([false, false]) sama dengan 0", kind: "js", expr: "hitungSelesai([false, false])", expected: 0 },
    ],
    explanation:
      "Array.filter mengembalikan array baru berisi elemen yang lolos kondisi, lalu .length menghitung jumlahnya. Array kosong harus tetap mengembalikan 0.",
    hints: [
      "Hanya nilai true yang dihitung, nilai false dilewati.",
      "Saring dulu arraynya ke nilai true saja, lalu hitung panjang hasilnya.",
      "Kembalikan selesai.filter(function (v) { return v === true; }).length.",
    ],
  },
  {
    theme: "Galeri Foto",
    themeBlurb: "Susun tiga foto jadi satu galeri.",
    title: "Galeri Foto",
    level: "pemula",
    language: "html",
    description:
      "Buat galeri sederhana berisi judul dan tiga foto.",
    instructions:
      "Buat elemen h2 berisi teks Galeri Foto. Lalu buat tiga gambar: img dengan src foto1.jpg dan alt Foto 1, img dengan src foto2.jpg dan alt Foto 2, serta img dengan src foto3.jpg dan alt Foto 3.",
    starterCode: "<!-- Buat galeri foto di sini -->\n",
    tests: [
      { label: "Ada elemen h2", kind: "code", needle: "<h2>" },
      { label: 'Judul berisi "Galeri Foto"', kind: "text", needle: "Galeri Foto" },
      { label: 'Foto ketiga punya alt "Foto 3"', kind: "code", needle: 'alt="Foto 3"' },
    ],
    explanation:
      "Galeri adalah judul plus beberapa gambar. Setiap gambar wajib punya src dan alt, supaya jelas fotonya apa walau gambar gagal dimuat.",
    hints: [
      "Galeri butuh satu judul dan tiga gambar, tiap gambar punya sumber dan teks alternatif.",
      "Judul pakai h2 berisi Galeri Foto, tiap foto pakai img dengan src dan alt.",
      "Tulis <h2>Galeri Foto</h2> lalu tiga <img> dengan src foto1.jpg, foto2.jpg, foto3.jpg dan alt Foto 1, Foto 2, Foto 3.",
    ],
  },
  {
    theme: "Kartu Harga",
    themeBlurb: "Kartu harga yang rapi dan menarik.",
    title: "Kartu Harga",
    level: "menengah",
    language: "css",
    description:
      "Beri gaya pada kartu harga dengan bingkai ungu dan sudut membulat.",
    instructions:
      "Buat class .harga dengan background #fff, border 2px solid #6d28d9, dan border-radius 12px. Lalu buat .harga .angka dengan font-size 32px dan color #6d28d9.",
    starterCode: "/* Tulis gaya kartu harga di sini */\n",
    tests: [
      { label: "Ada class .harga", kind: "code", needle: ".harga" },
      { label: "Sudut membulat 12px", kind: "code", needle: "border-radius: 12px" },
      { label: "Warna memakai #6d28d9", kind: "code", needle: "#6d28d9" },
    ],
    explanation:
      "Kartu yang menonjol butuh bingkai dan sudut membulat. Selector .harga .angka menargetkan elemen angka di dalam kartu, bukan semua angka di halaman.",
    hints: [
      "Kartu butuh tiga hal: latar, bingkai, dan sudut membulat. Angkanya ditata terpisah.",
      "Class .harga mengatur background, border, dan border-radius. Selector .harga .angka mengatur ukuran dan warna angka.",
      "Tulis .harga { background: #fff; border: 2px solid #6d28d9; border-radius: 12px; } lalu .harga .angka { font-size: 32px; color: #6d28d9; }.",
    ],
  },
  {
    theme: "Pesan Terbalik",
    themeBlurb: "Balik kata dari belakang ke depan.",
    title: "Balik Kata",
    level: "menengah",
    language: "javascript",
    description:
      "Tulis fungsi yang membalik sebuah kata atau kalimat.",
    instructions:
      "Buat fungsi bernama balikKata yang menerima string teks dan mengembalikan teks yang sama dengan urutan huruf terbalik.",
    starterCode: "function balikKata(teks) {\n  \n}\n",
    tests: [
      { label: 'balikKata("halo") sama dengan "olah"', kind: "js", expr: 'balikKata("halo")', expected: "olah" },
      { label: 'balikKata("abc") sama dengan "cba"', kind: "js", expr: 'balikKata("abc")', expected: "cba" },
      { label: 'balikKata("") sama dengan ""', kind: "js", expr: 'balikKata("")', expected: "" },
    ],
    explanation:
      "String bisa dipecah jadi array huruf dengan split(\"\"), dibalik dengan reverse(), lalu digabung lagi dengan join(\"\"). String kosong tetap menghasilkan string kosong.",
    hints: [
      "Huruf harus dibalik urutannya: huruf pertama jadi terakhir.",
      "Pecah teks jadi array huruf, balik urutannya, lalu gabung lagi jadi teks.",
      "Kembalikan teks.split(\"\").reverse().join(\"\").",
    ],
  },
  {
    theme: "Kuis Kilat",
    themeBlurb: "Periksa jawaban kuis tanpa peduli huruf besar.",
    title: "Cek Jawaban Kuis",
    level: "menengah",
    language: "javascript",
    description:
      "Periksa apakah jawaban kuis benar, walau hurufnya beda besar kecil.",
    instructions:
      "Buat fungsi bernama cekJawaban yang menerima string jawaban dan mengembalikan true kalau jawaban, setelah di-trim dan diubah ke huruf kecil, sama dengan \"codexa\". Selain itu kembalikan false.",
    starterCode: "function cekJawaban(jawaban) {\n  \n}\n",
    tests: [
      { label: 'cekJawaban("Codexa") sama dengan true', kind: "js", expr: 'cekJawaban("Codexa")', expected: true },
      { label: 'cekJawaban("  codexa  ") sama dengan true', kind: "js", expr: 'cekJawaban("  codexa  ")', expected: true },
      { label: 'cekJawaban("Code") sama dengan false', kind: "js", expr: 'cekJawaban("Code")', expected: false },
    ],
    explanation:
      "trim() membuang spasi di ujung, toLowerCase() menyamakan huruf besar dan kecil, jadi jawaban yang benar tetap diterima walau diketik berbeda. Perbandingan harus memakai ===.",
    hints: [
      "Jawaban benar harus diterima walau ada spasi di ujung atau huruf besar di awal.",
      "Bersihkan jawaban dulu dengan trim(), samakan hurufnya dengan toLowerCase(), baru bandingkan.",
      "Kembalikan jawaban.trim().toLowerCase() === \"codexa\".",
    ],
  },
];

type WibParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

/** Komponen tanggal dan jam dalam zona waktu WIB (Asia/Jakarta). */
function wibParts(date: Date): WibParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

/** Senin 0 sampai Minggu 6, dihitung dari tanggal kalender. */
function weekdayMon0(year: number, month: number, day: number): number {
  const d = new Date(Date.UTC(year, month - 1, day));
  return (d.getUTCDay() + 6) % 7;
}

/**
 * Nomor minggu ISO dari tanggal WIB. Kamis dalam minggu menentukan tahun
 * ISO, jadi minggu 1 tahun 2026 mulai Senin 29 Desember 2025, dan
 * 1 Januari 2027 masih masuk minggu 53 tahun 2026.
 */
export function isoWeekOfWib(date: Date): { isoYear: number; isoWeek: number } {
  const { year, month, day } = wibParts(date);
  const d = new Date(Date.UTC(year, month - 1, day));
  const dayNum = weekdayMon0(year, month, day);
  d.setUTCDate(d.getUTCDate() - dayNum + 3);
  const isoYear = d.getUTCFullYear();
  const firstThursday = new Date(Date.UTC(isoYear, 0, 4));
  const firstDayNum = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNum + 3);
  const isoWeek =
    1 + Math.round((d.getTime() - firstThursday.getTime()) / 604800000);
  return { isoYear, isoWeek };
}

export function miniJamId(isoYear: number, isoWeek: number): string {
  return `${MINI_JAM_PREFIX}${isoYear}-W${String(isoWeek).padStart(2, "0")}`;
}

export function isMiniJamId(id: string): boolean {
  return id.startsWith(MINI_JAM_PREFIX) && parseMiniJamId(id) !== null;
}

export function parseMiniJamId(
  id: string,
): { isoYear: number; isoWeek: number } | null {
  const m = /^mini-jam-(\d{4})-W(\d{2})$/.exec(id);
  if (!m) return null;
  const isoYear = Number(m[1]);
  const isoWeek = Number(m[2]);
  if (isoWeek < 1 || isoWeek > 53) return null;
  return { isoYear, isoWeek };
}

export function weekLabel(isoYear: number, isoWeek: number): string {
  return `Minggu ${isoWeek}, ${isoYear}`;
}

export type MiniJamWeek = {
  challenge: Challenge;
  theme: string;
  themeBlurb: string;
  isoYear: number;
  isoWeek: number;
  label: string;
};

/** Tema minggu ke-n ditentukan dari nomor minggu, berputar 8 tema. */
export function miniJamForWeek(isoYear: number, isoWeek: number): MiniJamWeek {
  const theme =
    MINI_JAM_THEMES[(isoWeek - 1) % MINI_JAM_THEMES.length];
  return {
    challenge: {
      id: miniJamId(isoYear, isoWeek),
      title: theme.title,
      level: theme.level,
      language: theme.language,
      description: theme.description,
      instructions: theme.instructions,
      starterCode: theme.starterCode,
      tests: theme.tests,
      explanation: theme.explanation,
      hints: theme.hints,
      xp: MINI_JAM_XP,
    },
    theme: theme.theme,
    themeBlurb: theme.themeBlurb,
    isoYear,
    isoWeek,
    label: weekLabel(isoYear, isoWeek),
  };
}

export function currentMiniJam(now: Date): MiniJamWeek {
  const { isoYear, isoWeek } = isoWeekOfWib(now);
  return miniJamForWeek(isoYear, isoWeek);
}

/** Tantangan mingguan untuk satu id, atau undefined kalau id tidak cocok. */
export function getMiniJamChallenge(id: string): Challenge | undefined {
  const parsed = parseMiniJamId(id);
  if (!parsed) return undefined;
  return miniJamForWeek(parsed.isoYear, parsed.isoWeek).challenge;
}

export type WeekCountdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
};

/** Sisa waktu sampai Minggu 23:59:59 WIB dari tanggal minggu ini. */
export function weekEndCountdown(now: Date): WeekCountdown {
  const { year, month, day, hour, minute, second } = wibParts(now);
  const daysLeft = 6 - weekdayMon0(year, month, day);
  const totalSeconds =
    daysLeft * 86400 +
    (23 * 3600 + 59 * 60 + 59) -
    (hour * 3600 + minute * 60 + second);
  const total = Math.max(0, totalSeconds);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    totalSeconds: total,
  };
}

/** "2 hari 4 jam 12 menit", bagian nol dilewati kecuali menit. */
export function formatCountdown(c: WeekCountdown): string {
  if (c.totalSeconds <= 0) return "kurang dari 1 menit lagi";
  const parts: string[] = [];
  if (c.days > 0) parts.push(`${c.days} hari`);
  if (c.hours > 0) parts.push(`${c.hours} jam`);
  parts.push(`${c.minutes} menit`);
  return parts.join(" ");
}
