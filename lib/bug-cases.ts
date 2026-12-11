/**
 * Data kasus Detektif Bug (Opus no 1).
 * Pengguna diberi kode yang sengaja rusak dan tampilan target yang
 * seharusnya. Tugasnya: temukan dan perbaiki bug sampai preview cocok
 * dengan target. Penilaian memakai mekanisme yang sama dengan
 * tantangan (lib/grade-challenge.ts), jadi tidak ada sukses palsu:
 * lolos hanya kalau semua test lolos.
 *
 * Aturan penulisan kasus:
 * - Kode rusak harus benar-benar gagal di minimal satu test.
 * - Kode benar (fixedCode) harus lolos semua test.
 * - Gejala menjelaskan apa yang terlihat, bukan baris bug-nya.
 * - Hint bertahap: hint 1 paling samar, hint 3 paling mengarah,
 *   tapi tidak pernah menulis baris perbaikan yang sudah jadi.
 */

import type { ChallengeTest } from "./challenges";

export type BugLevel = "pemula" | "menengah";

export type BugLanguage = "html" | "css" | "javascript";

export type BugCase = {
  id: string;
  title: string;
  level: BugLevel;
  language: BugLanguage;
  description: string;
  /** Gejala yang terlihat di preview, tanpa membocorkan baris bug. */
  symptom: string;
  /** Kode rusak yang harus diperbaiki. */
  buggyCode: string;
  /** Kode benar, dipakai untuk preview target dan acuan test. */
  fixedCode: string;
  /** Penjelasan singkat tentang tampilan target yang benar. */
  targetNote: string;
  tests: ChallengeTest[];
  hints: string[];
  explanation: string;
  xp: number;
};

export const BUG_LEVEL_LABEL: Record<BugLevel, string> = {
  pemula: "Pemula",
  menengah: "Menengah",
};

export const BUG_LEVEL_XP: Record<BugLevel, number> = {
  pemula: 10,
  menengah: 15,
};

export const BUG_LEVEL_ORDER: BugLevel[] = ["pemula", "menengah"];

export const BUG_CASES: BugCase[] = [
  {
    id: "judul-tanpa-penutup",
    title: "Judul yang Menelan Paragraf",
    level: "pemula",
    language: "html",
    description:
      "Paragraf di bawah judul ikut tampil besar seperti judul. Cari tag yang lupa ditutup.",
    symptom:
      "Paragraf ikut jadi besar dan tebal seperti judul, padahal seharusnya tampil biasa.",
    buggyCode: "<h1>Halo, Codexa\n<p>Belajar coding itu seru.</p>\n",
    fixedCode: "<h1>Halo, Codexa</h1>\n<p>Belajar coding itu seru.</p>\n",
    targetNote:
      "Judul tampil besar dan tebal, paragraf di bawahnya tampil biasa.",
    tests: [
      { label: "Ada tag penutup h1", kind: "code", needle: "</h1>" },
      { label: 'Judul berisi "Halo, Codexa"', kind: "text", needle: "Halo, Codexa" },
      {
        label: 'Paragraf berisi "Belajar coding itu seru."',
        kind: "text",
        needle: "Belajar coding itu seru.",
      },
    ],
    hints: [
      "Kalau satu elemen ikut menelan elemen di bawahnya, biasanya ada tag yang dibuka tapi tidak ditutup.",
      "Bandingkan tag pembuka dan tag penutup di kode ini, satu pasang tidak lengkap.",
      "Cek bagian judul: tag pembukanya ada, tag penutupnya hilang. Tutup judul itu sebelum paragraf dimulai.",
    ],
    explanation:
      "Tag h1 yang tidak ditutup membuat browser menganggap semua teks setelahnya masih bagian dari judul, termasuk paragraf. Setiap tag yang dibuka harus ditutup, kecuali tag void seperti img dan br.",
    xp: 10,
  },
  {
    id: "tautan-herf",
    title: "Tautan yang Tidak Bisa Diklik",
    level: "pemula",
    language: "html",
    description:
      "Tautan tampil sebagai teks biasa dan tidak bisa diklik. Cari salah ketik pada atributnya.",
    symptom:
      "Teks Kunjungi Codexa tampil polos, tidak berwarna biru dan tidak bisa diklik.",
    buggyCode:
      '<a herf="https://codexa-iksan-s-projects.vercel.app">Kunjungi Codexa</a>\n',
    fixedCode:
      '<a href="https://codexa-iksan-s-projects.vercel.app">Kunjungi Codexa</a>\n',
    targetNote:
      "Teks Kunjungi Codexa tampil sebagai tautan biru yang bisa diklik.",
    tests: [
      {
        label: "Tautan memakai atribut href",
        kind: "code",
        needle: 'href="https://codexa-iksan-s-projects.vercel.app"',
      },
      { label: 'Tautan berisi teks "Kunjungi Codexa"', kind: "text", needle: "Kunjungi Codexa" },
    ],
    hints: [
      "Tautan butuh satu atribut yang memberi tahu browser alamat tujuannya. Kalau atribut itu salah tulis, browser mengabaikannya.",
      "Perhatikan huruf per huruf pada nama atribut di tag a, ada satu huruf yang tertukar.",
      "Nama atribut yang benar diawali huruf h, bukan huruf yang tertulis sekarang. Perbaiki ejaan atribut itu.",
    ],
    explanation:
      "Atribut href menentukan alamat tujuan tautan. Kalau tertulis herf, browser tidak mengenalinya dan tautan tidak terbentuk. Salah ketik satu huruf pada nama atribut cukup untuk membuat fitur hilang total.",
    xp: 10,
  },
  {
    id: "class-tanpa-kutip",
    title: "Gaya yang Tidak Nempel",
    level: "pemula",
    language: "html",
    description:
      "Paragraf sudah diberi class, tapi warnanya tidak berubah. Cari kesalahan pada penulisan atribut class.",
    symptom:
      "Paragraf tetap hitam dan biasa, padahal class teks seharusnya membuatnya ungu dan tebal.",
    buggyCode:
      '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>.teks { color: #6d28d9; font-weight: bold; }</style></head><body><p class=teks penting>Ini paragraf penting.</p></body></html>\n',
    fixedCode:
      '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>.teks { color: #6d28d9; font-weight: bold; }</style></head><body><p class="teks penting">Ini paragraf penting.</p></body></html>\n',
    targetNote:
      "Paragraf tampil ungu dan tebal sesuai gaya class teks.",
    tests: [
      {
        label: 'Class ditulis lengkap "teks penting"',
        kind: "code",
        needle: 'class="teks penting"',
      },
      {
        label: 'Paragraf berisi "Ini paragraf penting."',
        kind: "text",
        needle: "Ini paragraf penting.",
      },
    ],
    hints: [
      "Nilai atribut yang berisi spasi harus dibungkus supaya dibaca sebagai satu nilai utuh.",
      "Perhatikan cara nilai class ditulis di tag p: ada spasi di dalam nilainya.",
      "Bungkus seluruh nilai class dengan tanda kutip, dari teks sampai penting, supaya dibaca sebagai satu class.",
    ],
    explanation:
      "Nilai atribut tanpa tanda kutip berhenti di spasi pertama, jadi class yang terbaca hanya teks dan kata penting dibuang. Kalau nilai atribut berisi spasi, selalu bungkus dengan tanda kutip.",
    xp: 10,
  },
  {
    id: "daftar-tanpa-pembungkus",
    title: "Daftar yang Kehilangan Poinnya",
    level: "menengah",
    language: "html",
    description:
      "Item belanja tampil tanpa tanda poin di depannya. Cari pembungkus daftar yang hilang.",
    symptom:
      "Beras, Telur, dan Minyak tampil sebagai baris teks biasa tanpa tanda poin di depannya.",
    buggyCode: "<li>Beras</li>\n<li>Telur</li>\n<li>Minyak</li>\n",
    fixedCode:
      "<ul>\n  <li>Beras</li>\n  <li>Telur</li>\n  <li>Minyak</li>\n</ul>\n",
    targetNote:
      "Tiga barang tampil sebagai daftar berpoin: Beras, Telur, Minyak.",
    tests: [
      { label: "Ada pembuka daftar ul", kind: "code", needle: "<ul>" },
      { label: "Ada penutup daftar ul", kind: "code", needle: "</ul>" },
      { label: 'Daftar berisi "Minyak"', kind: "text", needle: "Minyak" },
    ],
    hints: [
      "Item li tidak berdiri sendiri, ia butuh satu pembungkus daftar supaya tampil sebagai daftar.",
      "Pembungkus daftar tidak berurutan memakai tag yang sama dengan nama daftarnya.",
      "Bungkus ketiga item li dengan tag pembuka dan penutup daftar tidak berurutan.",
    ],
    explanation:
      "Elemen li hanya bermakna di dalam ul atau ol. Tanpa pembungkusnya, browser menampilkan li sebagai teks biasa tanpa tanda poin. Struktur HTML selalu berpasangan: pembungkus dan isinya.",
    xp: 15,
  },
  {
    id: "warna-salah-ketik",
    title: "Ungu yang Tidak Muncul",
    level: "pemula",
    language: "css",
    description:
      "Judul sudah diberi warna ungu, tapi tetap hitam. Cari salah ketik pada nama propertinya.",
    symptom:
      "Judul tampil besar seperti yang diminta, tapi warnanya tetap hitam, bukan ungu.",
    buggyCode: "h1 {\n  colr: #6d28d9;\n  font-size: 32px;\n}\n",
    fixedCode: "h1 {\n  color: #6d28d9;\n  font-size: 32px;\n}\n",
    targetNote:
      "Judul tampil ungu #6d28d9 dan besar 32px.",
    tests: [
      { label: "Warna memakai #6d28d9", kind: "code", needle: "color: #6d28d9" },
      { label: "Ukuran font 32px", kind: "code", needle: "font-size: 32px" },
    ],
    hints: [
      "Satu properti jalan, satu lagi tidak. Properti yang tidak jalan itu namanya tidak dikenali browser.",
      "Perhatikan huruf per huruf pada nama properti warna di baris pertama.",
      "Nama properti warna yang benar memakai lima huruf, ada satu huruf yang hilang di tengah. Lengkapi ejaannya.",
    ],
    explanation:
      "Browser mengabaikan properti yang namanya tidak dikenal, tanpa pesan error. Karena colr bukan nama properti yang sah, baris itu dilewati dan judul tetap hitam, sementara font-size yang benar tetap jalan.",
    xp: 10,
  },
  {
    id: "ukuran-tanpa-satuan",
    title: "Judul yang Tetap Kecil",
    level: "pemula",
    language: "css",
    description:
      "Ukuran font sudah ditulis 32, tapi judul tetap kecil. Cari satuan yang hilang.",
    symptom:
      "Judul tampil ungu seperti yang diminta, tapi ukurannya tetap kecil seperti teks biasa.",
    buggyCode: "h1 {\n  color: #6d28d9;\n  font-size: 32;\n}\n",
    fixedCode: "h1 {\n  color: #6d28d9;\n  font-size: 32px;\n}\n",
    targetNote:
      "Judul tampil ungu #6d28d9 dan besar 32px.",
    tests: [
      { label: "Warna memakai #6d28d9", kind: "code", needle: "color: #6d28d9" },
      { label: "Ukuran font 32px", kind: "code", needle: "font-size: 32px" },
    ],
    hints: [
      "Satu properti jalan, satu lagi tidak. Nilai yang tidak jalan itu kurang satu bagian penting.",
      "Perhatikan nilai font-size: angka saja tidak cukup, browser butuh tahu satuannya.",
      "Tambahkan satuan piksel di belakang angka 32, supaya browser tahu seberapa besar yang dimaksud.",
    ],
    explanation:
      "Nilai panjang di CSS wajib memakai satuan, kecuali angka 0. font-size: 32 tanpa satuan dianggap tidak sah dan diabaikan browser, jadi judul tetap kecil. Selalu tulis px, em, atau rem di belakang angka ukuran.",
    xp: 10,
  },
  {
    id: "titik-koma-hilang",
    title: "Dua Gaya yang Ikut Hilang",
    level: "menengah",
    language: "css",
    description:
      "Warna dan ukuran judul sama-sama tidak jalan, padahal keduanya sudah ditulis. Cari tanda kecil yang hilang di antara keduanya.",
    symptom:
      "Judul tetap hitam dan kecil, padahal warna ungu dan ukuran 32px sudah ditulis di dalam h1.",
    buggyCode: "h1 {\n  color: #6d28d9\n  font-size: 32px;\n}\n",
    fixedCode: "h1 {\n  color: #6d28d9;\n  font-size: 32px;\n}\n",
    targetNote:
      "Judul tampil ungu #6d28d9 dan besar 32px.",
    tests: [
      { label: "Warna memakai #6d28d9", kind: "code", needle: "color: #6d28d9;" },
      { label: "Ukuran font 32px", kind: "code", needle: "font-size: 32px" },
    ],
    hints: [
      "Dua baris berurutan sama-sama gagal, padahal tiap baris terlihat benar kalau dibaca sendiri.",
      "Browser membaca dua baris itu sebagai satu deklarasi yang rusak, karena pemisah antar deklarasi hilang.",
      "Akhiri baris warna dengan tanda yang memisahkan satu deklarasi dari deklarasi berikutnya, sebelum baris font-size.",
    ],
    explanation:
      "Setiap deklarasi CSS harus diakhiri titik koma. Tanpa titik koma setelah nilai warna, browser menggabungkan baris warna dan baris ukuran menjadi satu deklarasi yang tidak sah, lalu membuang keduanya. Satu tanda kecil bisa mematikan dua gaya sekaligus.",
    xp: 15,
  },
  {
    id: "nama-variabel-salah",
    title: "Total yang Tidak Pernah Jadi",
    level: "pemula",
    language: "javascript",
    description:
      "Kode menghitung total belanja, tapi hasilnya tidak pernah muncul. Cari nama variabel yang salah ketik.",
    symptom:
      "Tidak ada hasil sama sekali, dan console menampilkan error bahwa sebuah nama tidak ditemukan.",
    buggyCode:
      "const harga = 5000;\nconst jumlah = 3;\nlet total = harga * jml;\n",
    fixedCode:
      "const harga = 5000;\nconst jumlah = 3;\nlet total = harga * jumlah;\n",
    targetNote:
      "total harus bernilai 15000 (5000 dikali 3).",
    tests: [
      { label: "total sama dengan 15000", kind: "js", expr: "total", expected: 15000 },
      { label: "total + 500 sama dengan 15500", kind: "js", expr: "total + 500", expected: 15500 },
    ],
    hints: [
      "Error-nya menyebut sebuah nama yang tidak ditemukan. Cari nama itu di baris perhitungan.",
      "Bandingkan nama variabel yang dipakai menghitung dengan nama variabel yang dideklarasikan di atasnya.",
      "Nama variabel di baris perhitungan kehilangan beberapa huruf di tengah. Samakan dengan nama yang dideklarasikan.",
    ],
    explanation:
      "JavaScript membedakan nama yang hanya beda satu huruf: jml dan jumlah adalah dua nama berbeda. Karena jml tidak pernah dideklarasikan, baris perhitungan error dan total tidak pernah terisi. Selalu samakan ejaan nama variabel di semua tempat pemakaiannya.",
    xp: 10,
  },
  {
    id: "operator-tertukar",
    title: "Jumlah yang Malah Berkurang",
    level: "menengah",
    language: "javascript",
    description:
      "Fungsi jumlah berjalan tanpa error, tapi hasilnya selalu salah. Cari operator yang tertukar.",
    symptom:
      "jumlah(2, 3) menghasilkan -1, bukan 5. Tidak ada error, tapi angkanya tidak masuk akal.",
    buggyCode: "function jumlah(a, b) {\n  return a - b;\n}\n",
    fixedCode: "function jumlah(a, b) {\n  return a + b;\n}\n",
    targetNote:
      "jumlah(2, 3) harus menghasilkan 5 dan jumlah(10, 4) harus menghasilkan 14.",
    tests: [
      { label: "jumlah(2, 3) sama dengan 5", kind: "js", expr: "jumlah(2, 3)", expected: 5 },
      { label: "jumlah(10, 4) sama dengan 14", kind: "js", expr: "jumlah(10, 4)", expected: 14 },
    ],
    hints: [
      "Kode jalan tanpa error, jadi masalahnya bukan ejaan atau tanda yang hilang, melainkan logika di dalamnya.",
      "Hasilnya selalu lebih kecil dari yang seharusnya. Perhatikan tanda hitung di dalam return.",
      "Fungsi ini harusnya menjumlahkan, tapi tanda yang dipakai sekarang malah mengurangkan. Ganti tanda hitungnya.",
    ],
    explanation:
      "Bug logika adalah bug yang paling licin: kode jalan tanpa error, tapi hasilnya salah. Di sini operator kurang dipakai padahal yang dibutuhkan tambah. Cara menangkapnya adalah menguji fungsi dengan angka yang jawabannya sudah kita tahu.",
    xp: 15,
  },
  {
    id: "kurung-kurang",
    title: "Fungsi yang Tidak Pernah Selesai",
    level: "menengah",
    language: "javascript",
    description:
      "Fungsi salam tidak bisa dipanggil sama sekali. Cari penutup yang hilang di akhir fungsi.",
    symptom:
      "Semua test gagal dan console menampilkan error sintaks, padahal isi fungsinya terlihat benar.",
    buggyCode: 'function salam(nama) {\n  return "Halo, " + nama;\n',
    fixedCode: 'function salam(nama) {\n  return "Halo, " + nama;\n}\n',
    targetNote:
      'salam("Budi") harus menghasilkan "Halo, Budi".',
    tests: [
      {
        label: 'salam("Budi") sama dengan "Halo, Budi"',
        kind: "js",
        expr: 'salam("Budi")',
        expected: "Halo, Budi",
      },
      {
        label: 'salam("Sari") sama dengan "Halo, Sari"',
        kind: "js",
        expr: 'salam("Sari")',
        expected: "Halo, Sari",
      },
    ],
    hints: [
      "Error sintaks berarti struktur kodenya tidak seimbang: ada yang dibuka tapi tidak ditutup.",
      "Hitung kurung kurawal buka dan tutup di fungsi ini, jumlahnya tidak sama.",
      "Fungsi ini dibuka dengan kurung kurawal tapi tidak pernah ditutup. Tambahkan penutupnya di baris terakhir.",
    ],
    explanation:
      "Setiap kurung kurawal buka harus punya pasangan tutup. Tanpa penutup, JavaScript menganggap fungsi tidak pernah selesai dan menolak seluruh kode. Biasakan menghitung pasangan kurung setiap kali menulis blok baru.",
    xp: 15,
  },
];

export function getBugCase(id: string): BugCase | undefined {
  return BUG_CASES.find((c) => c.id === id);
}

export function bugCasesByLevel(level: BugLevel): BugCase[] {
  return BUG_CASES.filter((c) => c.level === level);
}

export function totalBugCaseXp(): number {
  return BUG_CASES.reduce((sum, c) => sum + c.xp, 0);
}
