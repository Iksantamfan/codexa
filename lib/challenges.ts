/**
 * Data tantangan coding Codexa (Fase 4).
 * 12 tantangan: 4 Pemula, 4 Menengah, 4 Lanjut.
 * Penilaian otomatis jalan di Web Worker (lihat lib/grade-challenge.ts):
 * test "js" dieksekusi dan hasilnya dibandingkan dengan nilai yang
 * diharapkan, test "code"/"text" membandingkan kode dan hasil render.
 * Tidak ada sukses palsu: lolos hanya kalau semua test lolos.
 */

import { getMiniJamChallenge } from "./mini-jam";

export type ChallengeLevel = "pemula" | "menengah" | "lanjut";

export type ChallengeLanguage = "html" | "css" | "javascript";

export type ChallengeTest = {
  label: string;
  kind: "code" | "text" | "js" | "regex";
  /** Untuk kind "code" atau "text": potongan yang harus ada. */
  needle?: string;
  /** Untuk kind "regex": pola yang harus cocok (case-insensitive). */
  pattern?: string;
  /**
   * Untuk kind "regex": sumber yang dicocokkan, "code" (bawaan) atau
   * "text" (teks hasil render). Dipakai supaya test tidak bisa lolos
   * hanya karena potongan teksnya muncul di tempat yang salah, misal
   * teks judul di dalam paragraf padahal yang diminta di h1.
   */
  source?: "code" | "text";
  /** Untuk kind "js": ekspresi yang dievaluasi setelah kode pengguna. */
  expr?: string;
  /** Untuk kind "js": nilai yang diharapkan (harus aman JSON). */
  expected?: unknown;
};

export type Challenge = {
  id: string;
  title: string;
  level: ChallengeLevel;
  language: ChallengeLanguage;
  description: string;
  instructions: string;
  starterCode: string;
  tests: ChallengeTest[];
  explanation: string;
  hints: string[];
  xp: number;
};

export const LEVEL_LABEL: Record<ChallengeLevel, string> = {
  pemula: "Pemula",
  menengah: "Menengah",
  lanjut: "Lanjut",
};

export const LEVEL_XP: Record<ChallengeLevel, number> = {
  pemula: 15,
  menengah: 25,
  lanjut: 40,
};

export const LEVEL_ORDER: ChallengeLevel[] = ["pemula", "menengah", "lanjut"];

/**
 * Label dan chip bahasa pemrograman, dipakai bersama ChallengeRunner
 * dan BugDetective yang sebelumnya masing-masing menduplikasi
 * pasangan konstanta ini.
 */
export const CODE_LANGUAGE_LABEL: Record<ChallengeLanguage, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

export const CODE_LANGUAGE_CHIP: Record<
  ChallengeLanguage,
  { background: string; color: string }
> = {
  html: { background: "#fff7ed", color: "#9a3412" },
  css: { background: "#eff6ff", color: "#1d4ed8" },
  javascript: { background: "#fefce8", color: "#854d0e" },
};

/**
 * Dokumen preview sederhana untuk tantangan HTML/CSS, dipakai bersama
 * ChallengeRunner dan BugDetective yang sebelumnya menduplikasi
 * fungsi ini. CSS dibungkus contoh halaman kecil, HTML dibungkus
 * dokumen lengkap kalau belum berupa dokumen.
 */
export function buildSimplePreviewDoc(
  code: string,
  language: string,
): string {
  if (language === "css") {
    return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33} ${code}</style></head><body><h1>Judul contoh</h1><p>Ini paragraf contoh untuk melihat hasil CSS kamu.</p><a href="#">Contoh link</a></body></html>`;
  }
  if (/<!doctype|<html/i.test(code)) return code;
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33}</style></head><body>${code}</body></html>`;
}

export const CHALLENGES: Challenge[] = [
  {
    id: "salam-html",
    title: "Salam Pembuka",
    level: "pemula",
    language: "html",
    description:
      "Buat judul dan paragraf pembuka untuk halaman profilmu.",
    instructions:
      "Tulis elemen h1 berisi teks Halo, Codexa, lalu sebuah paragraf yang menjelaskan bahwa kamu sedang belajar coding. Pastikan kedua elemen ada dan teksnya tepat.",
    starterCode: "<!-- Tulis judul h1 dan paragraf di sini -->\n",
    tests: [
      { label: "Ada elemen h1", kind: "code", needle: "<h1>" },
      {
        label: 'Judul h1 berisi "Halo, Codexa"',
        kind: "regex",
        pattern: "<h1[^>]*>\\s*Halo,\\s*Codexa\\s*</h1>",
      },
      { label: "Ada elemen paragraf", kind: "code", needle: "<p>" },
    ],
    explanation:
      "h1 adalah judul utama halaman dan hanya dipakai sekali. Paragraf memakai elemen p. Teks yang tampil dibaca dari hasil render, bukan dari kodenya saja.",
    hints: ["Judul utama dan paragraf memakai tag yang berbeda. Ingat pelajaran pertama tentang heading dan paragraf.", "Judulnya pakai h1, isinya Halo, Codexa. Paragrafnya pakai p, isinya satu kalimat tentang belajar coding.", "Tulis h1 berisi Halo, Codexa dan p berisi satu kalimat tentang belajar coding, teksnya harus sama persis seperti di instruksi."],
    xp: 15,
  },
  {
    id: "tautan-gambar",
    title: "Tautan dan Gambar",
    level: "pemula",
    language: "html",
    description:
      "Pasang tautan ke Codexa dan sebuah gambar dengan teks alternatif.",
    instructions:
      "Buat tautan (a) dengan href ke https://codexa-iksan-s-projects.vercel.app dan teks Kunjungi Codexa. Lalu buat gambar (img) dengan src kucing.jpg dan alt Kucing.",
    starterCode: "<!-- Tulis tautan dan gambar di sini -->\n",
    tests: [
      { label: "Ada tautan dengan href", kind: "code", needle: "<a href=" },
      {
        label: 'Tautan berisi teks "Kunjungi Codexa"',
        kind: "regex",
        pattern:
          "<a[^>]*href=[\"']https://codexa-iksan-s-projects\\.vercel\\.app[\"'][^>]*>\\s*Kunjungi\\s+Codexa\\s*</a>",
      },
      {
        label: 'Gambar punya alt "Kucing"',
        kind: "regex",
        pattern: "<img[^>]*alt=[\"']Kucing[\"']",
      },
    ],
    explanation:
      "Atribut href menentukan tujuan tautan, sedangkan alt menjelaskan gambar untuk pembaca layar dan saat gambar gagal dimuat. Keduanya wajib diisi dengan nilai yang benar.",
    hints: ["Tautan dan gambar sama-sama butuh atribut: tautan butuh tujuan, gambar butuh sumber dan teks alternatif.", "Tautan pakai tag a dengan href, teksnya di antara <a> dan </a>. Gambar pakai tag img dengan src dan alt.", "href diisi alamat Codexa, teks tautan Kunjungi Codexa, src gambar kucing.jpg, alt gambar Kucing."],
    xp: 15,
  },
  {
    id: "judul-ungu",
    title: "Judul Berwarna Ungu",
    level: "pemula",
    language: "css",
    description:
      "Beri warna ungu dan ukuran besar pada judul halaman.",
    instructions:
      "Atur selector h1: warna teks #6d28d9 dan ukuran font 32px.",
    starterCode: "h1 {\n  \n}\n",
    tests: [
      { label: "Ada properti color", kind: "code", needle: "color" },
      { label: "Warna memakai #6d28d9", kind: "code", needle: "#6d28d9" },
      { label: "Ukuran font 32px", kind: "code", needle: "font-size: 32px" },
    ],
    explanation:
      "Warna ungu #6d28d9 adalah warna aksen Codexa. Properti color mengatur warna teks, font-size mengatur besar huruf. Nilai heksadesimal harus ditulis lengkap.",
    hints: ["Warna dan ukuran huruf diatur di dalam selector yang menargetkan judul.", "Selector-nya h1, propertinya color untuk warna dan font-size untuk ukuran.", "Di dalam h1 tulis color: #6d28d9; lalu font-size: 32px;."],
    xp: 15,
  },
  {
    id: "jumlah-dua-angka",
    title: "Jumlah Dua Angka",
    level: "pemula",
    language: "javascript",
    description:
      "Tulis fungsi yang menjumlahkan dua angka dan mengembalikan hasilnya.",
    instructions:
      "Buat fungsi bernama jumlah yang menerima dua parameter a dan b, lalu kembalikan a + b dengan return.",
    starterCode: "function jumlah(a, b) {\n  \n}\n",
    tests: [
      { label: "jumlah(2, 3) sama dengan 5", kind: "js", expr: "jumlah(2, 3)", expected: 5 },
      { label: "jumlah(-1, 1) sama dengan 0", kind: "js", expr: "jumlah(-1, 1)", expected: 0 },
      { label: "jumlah(10, 15) sama dengan 25", kind: "js", expr: "jumlah(10, 15)", expected: 25 },
    ],
    explanation:
      "Fungsi harus mengembalikan nilai dengan return, bukan hanya mencetaknya. Test memanggil fungsi dengan angka berbeda, jadi jawaban harus benar untuk semua masukan.",
    hints: ["Fungsi harus mengembalikan nilai, bukan hanya mencetaknya. Ingat kata kunci untuk mengembalikan nilai.", "Di dalam fungsi jumlah, kembalikan hasil a ditambah b.", "Tulis return a + b; di dalam fungsi jumlah."],
    xp: 15,
  },
  {
    id: "daftar-belanja",
    title: "Daftar Belanja",
    level: "menengah",
    language: "html",
    description:
      "Susun daftar belanja dengan list tidak berurutan dan class khusus.",
    instructions:
      "Buat elemen ul dengan class belanja, berisi tiga item li: Beras, Telur, dan Minyak.",
    starterCode: "<ul>\n  <li></li>\n</ul>\n",
    tests: [
      { label: 'List memakai class "belanja"', kind: "code", needle: "class=\"belanja\"" },
      { label: 'Item berisi "Beras"', kind: "text", needle: "Beras" },
      { label: 'Item berisi "Telur"', kind: "text", needle: "Telur" },
      { label: 'Item berisi "Minyak"', kind: "text", needle: "Minyak" },
    ],
    explanation:
      "ul adalah list tidak berurutan, tiap item dibungkus li. Class dipakai supaya list ini bisa ditata berbeda dari list lain lewat CSS.",
    hints: ["Daftar tidak berurutan memakai satu tag pembungkus, tiap barang memakai tag item yang sama.", "Pembungkusnya ul dengan class belanja, tiap barang dibungkus li.", "Tulis <ul class=\"belanja\"> lalu tiga <li> berisi Beras, Telur, dan Minyak."],
    xp: 25,
  },
  {
    id: "tombol-hover",
    title: "Tombol dengan Hover",
    level: "menengah",
    language: "css",
    description:
      "Beri gaya pada tombol dan ubah warnanya saat kursor menyentuhnya.",
    instructions:
      "Buat class .tombol dengan background #6d28d9 dan warna teks putih. Lalu buat .tombol:hover dengan background #5b21b6.",
    starterCode: "/* Tulis gaya tombol di sini */\n",
    tests: [
      { label: "Ada selector .tombol", kind: "code", needle: ".tombol" },
      {
        label: "Ada selector .tombol:hover",
        kind: "regex",
        pattern: "\\.tombol\\s*:hover\\s*\\{",
      },
      {
        label: "Hover memakai #5b21b6",
        kind: "regex",
        pattern: "\\.tombol\\s*:hover\\s*\\{[^}]*#5b21b6",
      },
    ],
    explanation:
      ":hover adalah pseudo-class yang aktif saat kursor berada di atas elemen. Warna hover yang lebih gelap memberi umpan balik visual bahwa tombol bisa diklik.",
    hints: ["Satu class untuk tampilan biasa, satu lagi untuk saat kursor berada di atas tombol.", "Class .tombol mengatur background dan warna teks, .tombol:hover mengatur background saat hover.", "Tulis .tombol { background: #6d28d9; color: #fff; } lalu .tombol:hover { background: #5b21b6; }."],
    xp: 25,
  },
  {
    id: "angka-terbesar",
    title: "Angka Terbesar",
    level: "menengah",
    language: "javascript",
    description:
      "Cari angka terbesar di dalam sebuah array.",
    instructions:
      "Buat fungsi bernama cariTerbesar yang menerima array angka dan mengembalikan angka terbesar di dalamnya. Boleh memakai Math.max atau perulangan sendiri.",
    starterCode: "function cariTerbesar(arr) {\n  \n}\n",
    tests: [
      { label: "cariTerbesar([1, 5, 3]) sama dengan 5", kind: "js", expr: "cariTerbesar([1, 5, 3])", expected: 5 },
      { label: "cariTerbesar([-2, -8, -1]) sama dengan -1", kind: "js", expr: "cariTerbesar([-2, -8, -1])", expected: -1 },
      { label: "cariTerbesar([7]) sama dengan 7", kind: "js", expr: "cariTerbesar([7])", expected: 7 },
    ],
    explanation:
      "Perhatikan kasus angka negatif: nilai awal pembanding tidak boleh 0, karena 0 lebih besar dari semua angka negatif. Mulailah dari elemen pertama array.",
    hints: ["Ada cara cepat bawaan JavaScript untuk mencari nilai terbesar dari sekumpulan angka.", "Math.max bisa menerima banyak angka sekaligus, dan ...arr mengubah array menjadi daftar angka.", "Kembalikan Math.max(...arr), atau bandingkan tiap elemen dengan nilai terbesar sejauh ini mulai dari elemen pertama."],
    xp: 25,
  },
  {
    id: "saring-genap",
    title: "Saring Angka Genap",
    level: "menengah",
    language: "javascript",
    description:
      "Ambil hanya angka genap dari sebuah array.",
    instructions:
      "Buat fungsi bernama saringGenap yang menerima array angka dan mengembalikan array baru berisi angka genap saja, dengan urutan yang sama.",
    starterCode: "function saringGenap(arr) {\n  \n}\n",
    tests: [
      { label: "saringGenap([1, 2, 3, 4]) sama dengan [2, 4]", kind: "js", expr: "saringGenap([1, 2, 3, 4])", expected: [2, 4] },
      { label: "saringGenap([]) sama dengan []", kind: "js", expr: "saringGenap([])", expected: [] },
      { label: "saringGenap([1, 3, 5]) sama dengan []", kind: "js", expr: "saringGenap([1, 3, 5])", expected: [] },
    ],
    explanation:
      "Array.filter mengembalikan array baru berisi elemen yang lolos kondisi. Angka genap adalah angka yang habis dibagi 2 (sisa bagi 0). Array kosong harus tetap mengembalikan array kosong.",
    hints: ["Ada method array yang mengembalikan array baru berisi elemen yang lolos satu syarat.", "Method-nya filter, syaratnya angka genap yaitu angka yang habis dibagi 2.", "Kembalikan arr.filter(function (n) { return n % 2 === 0; })."],
    xp: 25,
  },
  {
    id: "validasi-nama",
    title: "Validasi Nama",
    level: "lanjut",
    language: "javascript",
    description:
      "Periksa apakah sebuah nama cukup panjang untuk diterima.",
    instructions:
      "Buat fungsi bernama validasiNama yang menerima string nama dan mengembalikan true kalau nama setelah di-trim panjangnya minimal 3 karakter, selain itu false.",
    starterCode: "function validasiNama(nama) {\n  \n}\n",
    tests: [
      { label: 'validasiNama("Bu") sama dengan false', kind: "js", expr: 'validasiNama("Bu")', expected: false },
      { label: 'validasiNama("Budi") sama dengan true', kind: "js", expr: 'validasiNama("Budi")', expected: true },
      { label: 'validasiNama("   ") sama dengan false', kind: "js", expr: 'validasiNama("   ")', expected: false },
    ],
    explanation:
      "trim() membuang spasi di awal dan akhir, jadi string berisi spasi saja panjangnya jadi 0. Validasi seperti ini dipakai sebelum data form dikirim.",
    hints: ["Nama yang valid harus dibersihkan dulu dari spasi di ujung, baru diukur panjangnya.", "Pakai trim() untuk membuang spasi, lalu cek length-nya minimal 3.", "Kembalikan nama.trim().length >= 3."],
    xp: 40,
  },
  {
    id: "urutkan-angka",
    title: "Urutkan Angka",
    level: "lanjut",
    language: "javascript",
    description:
      "Urutkan array angka dari kecil ke besar tanpa mengubah array asli.",
    instructions:
      "Buat fungsi bernama urutkan yang menerima array angka dan mengembalikan array baru yang terurut dari kecil ke besar. Jangan ubah array yang masuk.",
    starterCode: "function urutkan(arr) {\n  \n}\n",
    tests: [
      { label: "urutkan([3, 1, 2]) sama dengan [1, 2, 3]", kind: "js", expr: "urutkan([3, 1, 2])", expected: [1, 2, 3] },
      { label: "urutkan([5, 5, 1]) sama dengan [1, 5, 5]", kind: "js", expr: "urutkan([5, 5, 1])", expected: [1, 5, 5] },
      { label: "urutkan([]) sama dengan []", kind: "js", expr: "urutkan([])", expected: [] },
    ],
    explanation:
      "sort() bawaan mengubah array asli dan mengurutkan sebagai string kalau tanpa pembanding. Salin dulu dengan [...arr], lalu sort dengan pembanding (a, b) => a - b.",
    hints: ["Sort bawaan mengurutkan sebagai teks dan mengubah array asli, jadi perlu dua langkah pengaman.", "Salin dulu arraynya, lalu sort dengan fungsi pembanding yang mengurangkan dua angka.", "Kembalikan [...arr].sort(function (a, b) { return a - b; })."],
    xp: 40,
  },
  {
    id: "hitung-kata",
    title: "Hitung Kata",
    level: "lanjut",
    language: "javascript",
    description:
      "Hitung berapa kata dalam sebuah kalimat, walau spasinya berantakan.",
    instructions:
      "Buat fungsi bernama hitungKata yang menerima string dan mengembalikan jumlah katanya. Spasi berlebih di awal, akhir, atau tengah kalimat tidak boleh dihitung sebagai kata. String kosong hasilnya 0.",
    starterCode: "function hitungKata(teks) {\n  \n}\n",
    tests: [
      { label: 'hitungKata("halo dunia") sama dengan 2', kind: "js", expr: 'hitungKata("halo dunia")', expected: 2 },
      { label: 'hitungKata("") sama dengan 0', kind: "js", expr: 'hitungKata("")', expected: 0 },
      { label: 'hitungKata("  satu   dua  ") sama dengan 2', kind: "js", expr: 'hitungKata("  satu   dua  ")', expected: 2 },
    ],
    explanation:
      "teks.trim().split(/\\s+/) memecah kalimat berdasarkan spasi, tapi string kosong setelah trim tetap menghasilkan satu elemen kosong. Tangani kasus kosong dulu sebelum membagi.",
    hints: ["Jumlah kata dihitung dari potongan teks setelah spasi berlebih dibersihkan.", "Bersihkan dengan trim(), lalu pecah dengan split(/\\s+/) dan hitung panjang hasilnya.", "Kalau teks setelah trim kosong, kembalikan 0. Kalau tidak, kembalikan teks.trim().split(/\\s+/).length."],
    xp: 40,
  },
  {
    id: "ambil-data",
    title: "Ambil Data Async",
    level: "lanjut",
    language: "javascript",
    description:
      "Tulis fungsi async yang mengembalikan data pengguna sebagai Promise.",
    instructions:
      "Buat fungsi bernama ambilData yang mengembalikan Promise dan resolve dengan objek { nama: \"Codexa\", level: 1 }. Boleh memakai async function atau new Promise.",
    starterCode: "async function ambilData() {\n  \n}\n",
    tests: [
      { label: "(await ambilData()).nama sama dengan Codexa", kind: "js", expr: "(await ambilData()).nama", expected: "Codexa" },
      { label: "(await ambilData()).level sama dengan 1", kind: "js", expr: "(await ambilData()).level", expected: 1 },
      { label: "ambilData() mengembalikan objek dengan 2 properti", kind: "js", expr: "Object.keys(await ambilData()).length", expected: 2 },
    ],
    explanation:
      "async function selalu mengembalikan Promise. Nilai yang di-return menjadi nilai resolve Promise tersebut, sehingga bisa diambil dengan await. Pola ini dipakai saat mengambil data dari API.",
    hints: ["Fungsi harus mengembalikan Promise yang isinya objek dengan dua properti.", "Cara termudah: async function, nilai yang di-return otomatis jadi isi Promise.", "Tulis async function ambilData() { return { nama: \"Codexa\", level: 1 }; }."],
    xp: 40,
  },
];

export function getChallenge(id: string): Challenge | undefined {
  return (
    CHALLENGES.find((c) => c.id === id) ?? getMiniJamChallenge(id)
  );
}

export function challengesByLevel(level: ChallengeLevel): Challenge[] {
  return CHALLENGES.filter((c) => c.level === level);
}

export function totalChallengeXp(): number {
  return CHALLENGES.reduce((sum, c) => sum + c.xp, 0);
}
