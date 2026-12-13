/**
 * Penerjemah error JavaScript ke Bahasa Indonesia yang ramah pemula.
 *
 * Satu tabel aturan dipakai dua tempat:
 * - Di kode React (translateError / formatFriendlyError) untuk console
 *   workspace, terminal, dan hasil grading tantangan.
 * - Di dalam iframe preview (friendlyErrorRuntimeScript) untuk error
 *   latihan CodeRunner dan preview workspace, karena parent tidak bisa
 *   membaca isi iframe yang di-sandbox.
 *
 * Pesan asli selalu disimpan dan bisa dilihat, yang tampil utama adalah
 * versi ramahnya. Kalau tidak ada aturan yang cocok, pesan asli
 * ditampilkan apa adanya.
 */

export type FriendlyErrorRule = {
  /** Sumber regex (tanpa pembatas), dicocokkan case-insensitive. */
  pattern: string;
  /** Judul ramah, boleh memakai $1, $2 dari grup tangkapan. */
  title: string;
  /** Saran perbaikan singkat, boleh memakai $1, $2. */
  tip: string;
};

export type FriendlyError = {
  title: string;
  tip: string;
  original: string;
};

const RULES: FriendlyErrorRule[] = [
  {
    pattern: "(.+) is not defined",
    title: 'Variabel "$1" belum dibuat',
    tip: "Cek ejaan namanya, atau buat dulu dengan let $1 = ... sebelum dipakai.",
  },
  {
    pattern: "Can't find variable: (.+)",
    title: 'Variabel "$1" belum dibuat',
    tip: "Cek ejaan namanya, atau buat dulu dengan let $1 = ... sebelum dipakai.",
  },
  {
    pattern: "Cannot access '(.+)' before initialization",
    title: 'Variabel "$1" dipakai sebelum dibuat',
    tip: "Pindahkan baris let $1 = ... ke atas baris yang memakai $1.",
  },
  {
    pattern: "Cannot read properties of (undefined|null) \\(reading '(.+)'\\)",
    title: "Kamu membaca properti dari sesuatu yang kosong",
    tip: "Pastikan variabelnya sudah berisi nilai dulu sebelum membaca .$2, coba cek isinya dengan console.log.",
  },
  {
    pattern: "Cannot read property '(.+)' of (undefined|null)",
    title: "Kamu membaca properti dari sesuatu yang kosong",
    tip: "Pastikan variabelnya sudah berisi nilai dulu sebelum membaca .$1, coba cek isinya dengan console.log.",
  },
  {
    pattern: "(.+) is not a function",
    title: '"$1" bukan fungsi',
    tip: "Cek apakah $1 memang fungsi. Kalau isinya angka atau teks, hapus tanda kurung () di belakangnya.",
  },
  {
    pattern: "Cannot set propert(?:y|ies) of (undefined|null)",
    title: "Kamu mengisi properti dari sesuatu yang kosong",
    tip: "Buat dulu objeknya, misalnya let data = {}, sebelum mengisi data.nama.",
  },
  {
    pattern: "Assignment to constant variable",
    title: "Variabel const tidak bisa diubah",
    tip: "Ganti const menjadi let kalau nilainya memang perlu berubah.",
  },
  {
    pattern: "(.+) is not iterable",
    title: "Yang ini tidak bisa diulang satu per satu",
    tip: "for...of hanya bisa untuk daftar seperti array. Cek apakah variabelnya benar-benar array.",
  },
  {
    pattern: "Maximum call stack size exceeded",
    title: "Fungsi memanggil dirinya sendiri tanpa berhenti",
    tip: "Tambahkan kondisi berhenti di dalam fungsi, misalnya if yang mengembalikan nilai tanpa memanggil diri sendiri.",
  },
  {
    pattern: "Unexpected end of input",
    title: "Kode belum selesai, ada yang belum ketutup",
    tip: "Hitung kurung bukanya dan pastikan ada kurung tutup untuk setiap yang dibuka.",
  },
  {
    pattern: "missing \\) after argument list",
    title: "Ada kurung tutup yang kurang setelah daftar argumen",
    tip: "Cek pemanggilan fungsi dan pastikan tiap kurung buka punya pasangan tutup.",
  },
  {
    pattern: "Unexpected token '(.)'",
    title: "Ada tanda yang salah tempat",
    tip: "Cek kurung kurawal, kurung biasa, dan tanda kutip di sekitar baris ini, pastikan semua pasangan sudah ketutup.",
  },
  {
    pattern: "Unexpected identifier '?(.*?)'?",
    title: "Ada kata yang tidak dikenali di sini",
    tip: "Cek apakah ada kata kunci yang salah eja atau tanda yang kurang sebelum kata ini.",
  },
  {
    pattern: "Invalid or unexpected token",
    title: "Ada karakter yang tidak dikenal",
    tip: "Cek apakah ada tanda kutip yang tercampur atau karakter aneh di baris ini.",
  },
  {
    pattern: "Unexpected (string|number|keyword)",
    title: "Ada yang salah dengan penulisan kode",
    tip: "Cek baris ini, biasanya ada kurung atau kutip yang belum ketutup, atau tanda yang tertukar.",
  },
];

/**
 * Regex dikompilasi sekali di level modul, bukan `new RegExp` tiap
 * aturan tiap kali translateError dipanggil.
 */
const COMPILED_RULES = RULES.map((rule) => ({
  ...rule,
  re: new RegExp(rule.pattern, "i"),
}));

/** Buang awalan "Error: ", "Uncaught ..." dan "ReferenceError: " dari pesan. */
function normalizeErrorMessage(raw: string): string {
  return raw
    .trim()
    .replace(
      /^(Uncaught\s+)?(Error|ReferenceError|TypeError|SyntaxError|RangeError)\s*:\s*/i,
      "",
    )
    .trim();
}

function fill(template: string, match: RegExpMatchArray): string {
  let out = template;
  for (let i = 1; i < match.length; i++) {
    out = out.split("$" + i).join(match[i] ?? "");
  }
  return out;
}

/** Terjemahkan pesan error mentah. Kembalikan null kalau tidak ada aturan yang cocok. */
export function translateError(raw: string): FriendlyError | null {
  const original = raw.trim();
  if (!original) return null;
  const msg = normalizeErrorMessage(original);
  for (const rule of COMPILED_RULES) {
    const m = msg.match(rule.re);
    if (m) {
      return {
        title: fill(rule.title, m),
        tip: fill(rule.tip, m),
        original,
      };
    }
  }
  return null;
}

/**
 * Versi teks polos untuk tempat yang tidak bisa merender React
 * (terminal xterm dan teks di dalam iframe): satu baris ramah yang
 * tetap menyertakan pesan asli di akhir. Kalau tidak ada aturan yang
 * cocok, pesan asli dikembalikan apa adanya.
 */
export function formatFriendlyError(raw: string): string {
  const friendly = translateError(raw);
  if (!friendly) return raw;
  return `${friendly.title}. ${friendly.tip} (Pesan asli: ${friendly.original})`;
}

/**
 * Cuplikan JavaScript mandiri untuk iframe preview. Dibangun dari tabel
 * aturan yang sama supaya terjemahan di dalam iframe tidak melenceng
 * dari terjemahan di parent. Mendefinisikan
 * window.__codexaFriendlyError(raw) yang mengembalikan string ramah
 * atau null. Cuplikan tidak memakai backtick atau ${} supaya aman
 * disisipkan ke dalam template literal srcDoc.
 */
export function friendlyErrorRuntimeScript(): string {
  const rulesJson = JSON.stringify(RULES);
  return [
    "(function(){",
    "var RULES=" + rulesJson + ";",
    'function clean(s){return String(s).replace(/^(Uncaught\\s+)?(Error|ReferenceError|TypeError|SyntaxError|RangeError)\\s*:\\s*/i,"").replace(/^\\s+|\\s+$/g,"");}',
    'function fill(t,m){var o=t;for(var i=1;i<m.length;i++){o=o.split("$"+i).join(m[i]||"");}return o;}',
    "window.__codexaFriendlyError=function(raw){",
    'var original=String(raw).replace(/^\\s+|\\s+$/g,"");',
    "if(!original)return null;",
    "var msg=clean(original);",
    "for(var i=0;i<RULES.length;i++){",
    'var m=msg.match(new RegExp(RULES[i].pattern,"i"));',
    'if(m){return fill(RULES[i].title,m)+". "+fill(RULES[i].tip,m)+" (Pesan asli: "+original+")";}',
    "}",
    "return null;",
    "};",
    "})();",
  ].join("\n");
}
