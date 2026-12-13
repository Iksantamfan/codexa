/**
 * Dikte Kode Suara (Opus no 2).
 * Pemetaan perintah suara Bahasa Indonesia ke potongan kode.
 * Logika murni, bisa diuji Node. Pengenalan suara sendiri memakai
 * Web Speech API bawaan browser (lihat VoiceDictation); di sini hanya
 * teks yang sudah didengar yang diubah menjadi kode, tanpa layanan
 * luar dan tanpa kunci API.
 */

export type VoiceLanguage = "html" | "css" | "javascript";

export type VoiceCommandMatch = {
  id: string;
  label: string;
  code: string;
  /** Posisi kursor di dalam kode yang disisipkan, dihitung dari awal kode. */
  cursorOffset: number;
};

export type VoiceCommand = {
  id: string;
  languages: VoiceLanguage[];
  /** Contoh ucapan yang ditampilkan di daftar perintah. */
  say: string;
  description: string;
  match: (text: string) => VoiceCommandMatch | null;
};

/** Rapikan hasil dengar: huruf kecil, spasi tunggal, tanpa tanda baca akhir. */
export function normalizeTranscript(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

const VERB_PREFIX = /^(?:buat|buatkan|tambah|tambahkan|sisipkan|tulis|tuliskan|bikin)\s+/;

/** Buang kata kerja di awal perintah, misal "buat paragraf" jadi "paragraf". */
function stripVerb(text: string): string {
  return text.replace(VERB_PREFIX, "");
}

const NUMBER_WORDS: Record<string, number> = {
  satu: 1,
  dua: 2,
  tiga: 3,
  empat: 4,
  lima: 5,
  enam: 6,
  tujuh: 7,
  delapan: 8,
  sembilan: 9,
  sepuluh: 10,
  sebelas: 11,
  "dua belas": 12,
  "tiga belas": 13,
  "empat belas": 14,
  "lima belas": 15,
  "enam belas": 16,
  "tujuh belas": 17,
  "delapan belas": 18,
  "sembilan belas": 19,
  "dua puluh": 20,
};

/**
 * Baca angka dari teks: angka ("20", "20 piksel") atau kata bilangan
 * ("dua", "dua puluh"). null kalau tidak ada angka. Kata yang lebih
 * panjang dicek dulu supaya "dua belas" tidak terbaca "dua".
 */
export function parseSpokenNumber(text: string): number | null {
  const digits = /(\d+)/.exec(text);
  if (digits) return parseInt(digits[1], 10);
  const words = text.trim();
  const keys = Object.keys(NUMBER_WORDS).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (words === key || words.startsWith(key + " ")) {
      return NUMBER_WORDS[key];
    }
  }
  return null;
}

/** Nama warna yang biasa diucapkan, dipetakan ke nilai CSS. */
export const COLOR_WORDS: Record<string, string> = {
  merah: "red",
  biru: "blue",
  hijau: "green",
  kuning: "yellow",
  ungu: "purple",
  oranye: "orange",
  pink: "pink",
  hitam: "black",
  putih: "white",
  "abu-abu": "gray",
  coklat: "brown",
  cokelat: "brown",
  tosca: "teal",
  marun: "maroon",
};

/** Isi setelah kata "isi", misal "paragraf isi halo" jadi "halo". */
function contentAfter(text: string): string | null {
  const m = /^(.+?)\s+isi\s+(.+)$/.exec(text);
  return m ? m[2].trim() : null;
}

/** Kata pertama dari teks, misal "judul dua" jadi "judul". */
function firstWord(text: string): string {
  return text.split(" ")[0] ?? "";
}

function escapeJsString(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function matchWith(
  id: string,
  label: string,
  code: string,
  cursorOffset: number,
): VoiceCommandMatch {
  return { id, label, code, cursorOffset };
}

/** Pasangkan tag pembuka dan penutup di sekitar isi, kursor di akhir. */
function wrappedTag(
  id: string,
  label: string,
  open: string,
  close: string,
  content: string,
): VoiceCommandMatch {
  const code = `${open}${content}${close}`;
  return matchWith(id, label, code, code.length);
}

const VOICE_COMMANDS: VoiceCommand[] = [
  {
    id: "paragraf",
    languages: ["html"],
    say: "buat paragraf isi halo",
    description: "Paragraf teks, misal <p>halo</p>.",
    match: (text) => {
      const body = stripVerb(text);
      if (firstWord(body) !== "paragraf") return null;
      const content = contentAfter(body);
      if (content === null) {
        if (body !== "paragraf") return null;
        return matchWith("paragraf", "Paragraf", "<p></p>", 3);
      }
      return wrappedTag("paragraf", "Paragraf", "<p>", "</p>", content);
    },
  },
  {
    id: "judul",
    languages: ["html"],
    say: "buat judul dua isi halo",
    description: "Judul besar, dari h1 sampai h6.",
    match: (text) => {
      const body = stripVerb(text);
      if (firstWord(body) !== "judul") return null;
      const m =
        /^judul(?:\s+(satu|dua|tiga|empat|lima|enam|[1-6]))?(?:\s+isi\s+(.+))?$/.exec(
          body,
        );
      if (!m) return null;
      const level = m[1] ? parseSpokenNumber(m[1]) ?? 1 : 1;
      const content = m[2] ? m[2].trim() : "";
      return wrappedTag(
        "judul",
        `Judul h${level}`,
        `<h${level}>`,
        `</h${level}>`,
        content,
      );
    },
  },
  {
    id: "tombol",
    languages: ["html"],
    say: "buat tombol isi kirim",
    description: "Tombol yang bisa diklik.",
    match: (text) => {
      const body = stripVerb(text);
      if (firstWord(body) !== "tombol") return null;
      const content = contentAfter(body);
      if (content === null) {
        if (body !== "tombol") return null;
        return matchWith("tombol", "Tombol", "<button></button>", 8);
      }
      return wrappedTag("tombol", "Tombol", "<button>", "</button>", content);
    },
  },
  {
    id: "tautan",
    languages: ["html"],
    say: "buat tautan isi klik di sini",
    description: "Tautan ke halaman lain.",
    match: (text) => {
      const body = stripVerb(text);
      if (firstWord(body) !== "tautan" && firstWord(body) !== "link") {
        return null;
      }
      const content = contentAfter(body) ?? "teks tautan";
      return wrappedTag(
        "tautan",
        "Tautan",
        '<a href="https://contoh.com">',
        "</a>",
        content,
      );
    },
  },
  {
    id: "gambar",
    languages: ["html"],
    say: "buat gambar",
    description: "Gambar dengan alamat file dan teks pengganti.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "gambar") return null;
      const code = '<img src="gambar.jpg" alt="deskripsi gambar">';
      return matchWith("gambar", "Gambar", code, code.length);
    },
  },
  {
    id: "daftar",
    languages: ["html"],
    say: "buat daftar",
    description: "Daftar tanpa nomor, titik di depan tiap baris.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "daftar") return null;
      const code = "<ul>\n  <li></li>\n  <li></li>\n</ul>";
      return matchWith("daftar", "Daftar", code, "<ul>\n  <li>".length);
    },
  },
  {
    id: "daftar-bernomor",
    languages: ["html"],
    say: "buat daftar bernomor",
    description: "Daftar bernomor 1, 2, 3.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "daftar bernomor") return null;
      const code = "<ol>\n  <li></li>\n  <li></li>\n</ol>";
      return matchWith(
        "daftar-bernomor",
        "Daftar bernomor",
        code,
        "<ol>\n  <li>".length,
      );
    },
  },
  {
    id: "tabel",
    languages: ["html"],
    say: "buat tabel",
    description: "Tabel kecil 2 kolom dan 2 baris.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "tabel") return null;
      const code =
        "<table>\n  <tr>\n    <th>Judul 1</th>\n    <th>Judul 2</th>\n  </tr>\n  <tr>\n    <td>Isi 1</td>\n    <td>Isi 2</td>\n  </tr>\n</table>";
      return matchWith("tabel", "Tabel", code, code.length);
    },
  },
  {
    id: "div",
    languages: ["html"],
    say: "buat div",
    description: "Wadah div untuk mengelompokkan elemen.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "div") return null;
      return matchWith("div", "Div", "<div></div>", 5);
    },
  },
  {
    id: "span",
    languages: ["html"],
    say: "buat span isi halo",
    description: "Span, wadah sebaris di dalam teks.",
    match: (text) => {
      const body = stripVerb(text);
      if (firstWord(body) !== "span") return null;
      const content = contentAfter(body);
      if (content === null) {
        if (body !== "span") return null;
        return matchWith("span", "Span", "<span></span>", 6);
      }
      return wrappedTag("span", "Span", "<span>", "</span>", content);
    },
  },
  {
    id: "input",
    languages: ["html"],
    say: "buat input",
    description: "Kotak isian teks untuk form.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "input" && body !== "kotak teks") return null;
      const code = '<input type="text" placeholder="Tulis di sini">';
      return matchWith("input", "Kotak isian", code, code.length);
    },
  },
  {
    id: "garis",
    languages: ["html"],
    say: "buat garis",
    description: "Garis pemisah horizontal.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "garis" && body !== "garis horizontal") return null;
      return matchWith("garis", "Garis pemisah", "<hr>", 4);
    },
  },
  {
    id: "komentar-html",
    languages: ["html"],
    say: "buat komentar",
    description: "Komentar HTML yang tidak tampil di halaman.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "komentar") return null;
      return matchWith("komentar-html", "Komentar", "<!-- -->", 5);
    },
  },
  {
    id: "warna-teks",
    languages: ["css"],
    say: "warna teks merah",
    description: "Warna teks, misal merah, biru, hijau.",
    match: (text) => {
      const m = /^warna teks(?:\s+(.+))?$/.exec(text);
      if (!m) return null;
      if (!m[1]) {
        return matchWith("warna-teks", "Warna teks", "color: ;", 7);
      }
      const css = COLOR_WORDS[m[1].trim()];
      if (!css) return null;
      const code = `color: ${css};`;
      return matchWith("warna-teks", "Warna teks", code, code.length);
    },
  },
  {
    id: "warna-latar",
    languages: ["css"],
    say: "warna latar biru",
    description: "Warna latar, misal biru, kuning, ungu.",
    match: (text) => {
      const m = /^warna latar(?:\s+(.+))?$/.exec(text);
      if (!m) return null;
      if (!m[1]) {
        return matchWith(
          "warna-latar",
          "Warna latar",
          "background-color: ;",
          18,
        );
      }
      const css = COLOR_WORDS[m[1].trim()];
      if (!css) return null;
      const code = `background-color: ${css};`;
      return matchWith("warna-latar", "Warna latar", code, code.length);
    },
  },
  {
    id: "ukuran-font",
    languages: ["css"],
    say: "ukuran font 20",
    description: "Ukuran huruf dalam piksel.",
    match: (text) => {
      const m = /^ukuran font\s+(.+)$/.exec(text);
      if (!m) return null;
      const size = parseSpokenNumber(m[1]);
      if (size === null || size <= 0) return null;
      const clamped = Math.max(8, Math.min(200, size));
      const code = `font-size: ${clamped}px;`;
      return matchWith("ukuran-font", "Ukuran font", code, code.length);
    },
  },
  {
    id: "rata",
    languages: ["css"],
    say: "rata tengah",
    description: "Rata teks: tengah, kiri, atau kanan.",
    match: (text) => {
      const m = /^rata\s+(tengah|kiri|kanan)$/.exec(text);
      if (!m) return null;
      const value =
        m[1] === "tengah" ? "center" : m[1] === "kiri" ? "left" : "right";
      const code = `text-align: ${value};`;
      return matchWith("rata", "Rata teks", code, code.length);
    },
  },
  {
    id: "tebal",
    languages: ["css"],
    say: "teks tebal",
    description: "Teks tebal.",
    match: (text) => {
      if (text !== "teks tebal" && text !== "tebal") return null;
      const code = "font-weight: bold;";
      return matchWith("tebal", "Teks tebal", code, code.length);
    },
  },
  {
    id: "komentar-css",
    languages: ["css"],
    say: "buat komentar",
    description: "Komentar CSS yang tidak memengaruhi tampilan.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "komentar") return null;
      return matchWith("komentar-css", "Komentar", "/*  */", 3);
    },
  },
  {
    id: "tampilkan",
    languages: ["javascript"],
    say: "tampilkan halo",
    description: "Tampilkan teks di console, console.log.",
    match: (text) => {
      let m =
        /^(?:tampilkan|cetak)\s+(.+?)(?:\s+di konsol)?$/.exec(text) ??
        /^tulis\s+(.+)\s+di konsol$/.exec(text) ??
        /^tulis\s+di konsol\s+(.+)$/.exec(text);
      if (!m) {
        m = /^console log(?:\s+(.+))?$/.exec(text);
        if (!m) return null;
        if (!m[1]) {
          return matchWith("tampilkan", "Console log", 'console.log("");', 13);
        }
      }
      const content = (m[1] ?? "").trim();
      if (!content) return null;
      const code = `console.log("${escapeJsString(content)}");`;
      return matchWith("tampilkan", "Console log", code, code.length);
    },
  },
  {
    id: "variabel",
    languages: ["javascript"],
    say: "buat variabel nama sama dengan budi",
    description: "Variabel baru dengan nilai awal.",
    match: (text) => {
      const m =
        /^(?:buat\s+)?variabel\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+sama dengan\s+(.+))?$/.exec(
          text,
        );
      if (!m) return null;
      const name = m[1];
      const rawValue = m[2] ? m[2].trim() : "0";
      const value =
        /^-?\d+(\.\d+)?$/.test(rawValue) ||
        rawValue === "true" ||
        rawValue === "false"
          ? rawValue
          : `"${escapeJsString(rawValue)}"`;
      const code = `let ${name} = ${value};`;
      return matchWith("variabel", "Variabel", code, code.length);
    },
  },
  {
    id: "fungsi",
    languages: ["javascript"],
    say: "buat fungsi sapa",
    description: "Fungsi baru, kursor di dalam badannya.",
    match: (text) => {
      const m =
        /^(?:buat\s+)?fungsi\s+([a-zA-Z_][a-zA-Z0-9_]*)$/.exec(text);
      if (!m) return null;
      const head = `function ${m[1]}() {\n  `;
      const code = `${head}\n}`;
      return matchWith("fungsi", "Fungsi", code, head.length);
    },
  },
  {
    id: "perulangan",
    languages: ["javascript"],
    say: "buat perulangan",
    description: "Perulangan for, menghitung 0 sampai 4.",
    match: (text) => {
      const body = stripVerb(text);
      if (
        body !== "perulangan" &&
        body !== "loop" &&
        body !== "for" &&
        body !== "perulangan for"
      ) {
        return null;
      }
      const head = "for (let i = 0; i < 5; i++) {\n  console.log(i);\n";
      const code = `${head}}`;
      return matchWith("perulangan", "Perulangan", code, code.length);
    },
  },
  {
    id: "kondisi",
    languages: ["javascript"],
    say: "buat kondisi",
    description: "Percabangan if, kursor di dalam kurung.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "kondisi" && body !== "if" && body !== "kondisi if") {
        return null;
      }
      return matchWith("kondisi", "Kondisi if", "if () {\n  \n}", 3);
    },
  },
  {
    id: "ubah-teks",
    languages: ["javascript"],
    say: "ubah teks isi halo",
    description: "Ubah isi teks judul h1 di halaman.",
    match: (text) => {
      const m = /^ubah teks(?:\s+isi\s+(.+))?$/.exec(text);
      if (!m) return null;
      if (!m[1]) {
        const code = 'document.querySelector("h1").textContent = "";';
        return matchWith("ubah-teks", "Ubah teks", code, code.length - 2);
      }
      const content = m[1].trim();
      const code = `document.querySelector("h1").textContent = "${escapeJsString(content)}";`;
      return matchWith("ubah-teks", "Ubah teks", code, code.length);
    },
  },
  {
    id: "klik-tombol",
    languages: ["javascript"],
    say: "tombol diklik",
    description: "Jalankan kode saat tombol diklik.",
    match: (text) => {
      if (text !== "tombol diklik" && text !== "klik tombol") return null;
      const head =
        'document.querySelector("button").addEventListener("click", () => {\n  ';
      const code = `${head}\n});`;
      return matchWith("klik-tombol", "Tombol diklik", code, head.length);
    },
  },
  {
    id: "komentar-js",
    languages: ["javascript"],
    say: "buat komentar",
    description: "Komentar JavaScript satu baris.",
    match: (text) => {
      const body = stripVerb(text);
      if (body !== "komentar") return null;
      return matchWith("komentar-js", "Komentar", "// ", 3);
    },
  },
  {
    id: "baris-baru",
    languages: ["html", "css", "javascript"],
    say: "baris baru",
    description: "Pindah ke baris baru di editor.",
    match: (text) => {
      if (text !== "baris baru") return null;
      return matchWith("baris-baru", "Baris baru", "\n", 1);
    },
  },
];

/**
 * Ubah hasil dengar menjadi kode. null kalau tidak ada perintah yang
 * cocok untuk bahasa yang sedang dipakai editor.
 */
/**
 * Cocokkan ucapan dengan perintah untuk bahasa aktif. Semua perintah
 * yang cocok dikumpulkan, lalu yang paling spesifik yang menang:
 * contoh ucapan terpanjang setelah kata kerja dibuang ("daftar
 * bernomor" mengalahkan "daftar"). Hasil tidak lagi bergantung pada
 * urutan perintah di dalam daftar.
 */
export function matchVoiceCommand(
  transcript: string,
  language: VoiceLanguage,
): VoiceCommandMatch | null {
  const text = normalizeTranscript(transcript);
  if (!text) return null;
  let best: VoiceCommandMatch | null = null;
  let bestScore = -1;
  for (const cmd of VOICE_COMMANDS) {
    if (!cmd.languages.includes(language)) continue;
    const found = cmd.match(text);
    if (!found) continue;
    const score = stripVerb(cmd.say.toLowerCase()).length;
    if (score > bestScore) {
      best = found;
      bestScore = score;
    }
  }
  return best;
}

/** Daftar perintah yang bisa dipakai di bahasa editor ini. */
export function commandsForLanguage(language: VoiceLanguage): VoiceCommand[] {
  return VOICE_COMMANDS.filter((c) => c.languages.includes(language));
}
