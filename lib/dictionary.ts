/**
 * Kamus Sintaks dan Cheat Sheet Codexa (fitur round-2 no 6).
 * Semua entri dirangkum dari 31 pelajaran di lib/curriculum.ts, tidak ada
 * sintaks di luar materi. Setiap entri menautkan ke pelajaran asalnya.
 * Data ini murni statis, tidak ada akses data pengguna, jadi halaman
 * kamus boleh dibuka tanpa login.
 */

import { CODE_LANGUAGE_LABEL } from "./challenges";

export type DictionaryCategory = "html" | "css" | "javascript";

export const CATEGORY_LABELS: Record<DictionaryCategory, string> =
  CODE_LANGUAGE_LABEL;

export const CATEGORY_ORDER: DictionaryCategory[] = [
  "html",
  "css",
  "javascript",
];

export type DictionaryEntry = {
  id: string;
  term: string;
  category: DictionaryCategory;
  syntax: string;
  explanation: string;
  example: string;
  exampleLanguage: "html" | "css" | "javascript";
  lessonPath: string;
  lessonId: string;
  lessonTitle: string;
  /** Dokumen HTML mandiri untuk preview mini. Kosong berarti tidak ada preview. */
  previewHtml?: string;
};

export const KAMUS_HREF = "/kamus";
export const KAMUS_HEADER = "x-codexa-kamus";

export function isKamusPath(pathname: string): boolean {
  return pathname === KAMUS_HREF;
}

function previewDoc(body: string, style = ""): string {
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#1f2937;margin:0}${style}</style></head><body>${body}</body></html>`;
}

export const DICTIONARY_ENTRIES: DictionaryEntry[] = [
  {
    id: "doctype",
    term: "<!DOCTYPE html>",
    category: "html",
    syntax: "<!DOCTYPE html>",
    explanation:
      "Baris pertama setiap dokumen HTML. Baris ini memberi tahu browser bahwa file ini memakai HTML versi terbaru, jadi halaman ditampilkan dengan aturan yang benar.",
    example: `<!DOCTYPE html>
<html lang="id">
  <head>
    <title>Judul Halaman</title>
  </head>
  <body>
    <h1>Halo</h1>
  </body>
</html>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "struktur-dokumen",
    lessonTitle: "Struktur Dokumen HTML",
    previewHtml: previewDoc("<h1>Halo</h1><p>Ini halaman pertamaku.</p>"),
  },
  {
    id: "html-tag",
    term: "<html>",
    category: "html",
    syntax: '<html lang="id"> ... </html>',
    explanation:
      "Elemen akar dokumen. Semua elemen lain, dari head sampai body, tinggal di dalam tag ini. Atribut lang memberi tahu browser bahasa halaman, contohnya lang=\"id\" untuk Bahasa Indonesia.",
    example: `<html lang="id">
  <head>
    <title>Judul Halaman</title>
  </head>
  <body>
    <h1>Halo</h1>
  </body>
</html>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "struktur-dokumen",
    lessonTitle: "Struktur Dokumen HTML",
    previewHtml: previewDoc("<h1>Halo</h1><p>Semua konten ada di dalam tag html.</p>"),
  },
  {
    id: "head",
    term: "<head>",
    category: "html",
    syntax: "<head> ... </head>",
    explanation:
      "Wadah info halaman yang tidak tampil langsung di layar: judul tab, meta charset, dan tautan ke file CSS. Isi head dibaca browser, bukan dilihat pengguna.",
    example: `<head>
  <meta charset="UTF-8">
  <title>Profilku</title>
</head>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "struktur-dokumen",
    lessonTitle: "Struktur Dokumen HTML",
  },
  {
    id: "title",
    term: "<title>",
    category: "html",
    syntax: "<title>Judul Tab</title>",
    explanation:
      "Judul halaman yang muncul di tab browser dan hasil pencarian. Tulis judul yang singkat dan jelas, karena ini hal pertama yang dibaca orang sebelum membuka halamanmu.",
    example: `<title>Profil Iksan</title>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "struktur-dokumen",
    lessonTitle: "Struktur Dokumen HTML",
  },
  {
    id: "body",
    term: "<body>",
    category: "html",
    syntax: "<body> ... </body>",
    explanation:
      "Semua yang tampil di layar ada di sini: judul, paragraf, gambar, tombol, dan semua konten lain. Kalau ada konten di luar body, browser tetap menampilkannya, tapi itu bukan tempat yang benar.",
    example: `<body>
  <h1>Halo, Codexa</h1>
  <p>Ini halaman pertamaku.</p>
</body>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "struktur-dokumen",
    lessonTitle: "Struktur Dokumen HTML",
    previewHtml: previewDoc("<h1>Halo, Codexa</h1><p>Ini halaman pertamaku.</p>"),
  },
  {
    id: "heading",
    term: "<h1> sampai <h6>",
    category: "html",
    syntax: "<h1>Judul Utama</h1>",
    explanation:
      "Heading menandai judul dan subjudul. h1 paling besar dan paling penting, cukup satu kali per halaman. h2 sampai h6 makin kecil dan dipakai untuk subjudul yang makin dalam.",
    example: `<h1>Judul Utama</h1>
<h2>Subjudul</h2>
<h3>Subjudul yang lebih kecil</h3>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "heading-dan-paragraf",
    lessonTitle: "Heading dan Paragraf",
    previewHtml: previewDoc("<h1>Judul Utama</h1><h2>Subjudul</h2><h3>Subjudul yang lebih kecil</h3>"),
  },
  {
    id: "p",
    term: "<p>",
    category: "html",
    syntax: "<p>Teks paragraf.</p>",
    explanation:
      "Paragraf untuk teks biasa. Browser memberi jarak antar paragraf secara otomatis, jadi kamu tidak perlu menekan enter berkali-kali untuk memisahkan tulisan.",
    example: `<p>Ini paragraf pertama.</p>
<p>Ini paragraf kedua.</p>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "heading-dan-paragraf",
    lessonTitle: "Heading dan Paragraf",
    previewHtml: previewDoc("<p>Ini paragraf pertama.</p><p>Ini paragraf kedua.</p>"),
  },
  {
    id: "a",
    term: "<a>",
    category: "html",
    syntax: '<a href="https://contoh.com">Teks Link</a>',
    explanation:
      "Link ke halaman lain. Atribut href berisi alamat tujuan, teks di dalam tag adalah tulisan yang diklik. Untuk link ke halaman sendiri, href bisa berisi jalur seperti /learn.",
    example: `<a href="/learn">Mulai belajar</a>
<a href="https://codexa-iksan-s-projects.vercel.app">Buka Codexa</a>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "link-dan-gambar",
    lessonTitle: "Link dan Gambar",
    previewHtml: previewDoc('<p><a href="/learn">Mulai belajar</a></p><p><a href="https://codexa-iksan-s-projects.vercel.app">Buka Codexa</a></p>'),
  },
  {
    id: "img",
    term: "<img>",
    category: "html",
    syntax: '<img src="foto.jpg" alt="Keterangan foto">',
    explanation:
      "Menampilkan gambar. Atribut src berisi alamat file gambar, alt berisi keterangan yang dibaca pembaca layar dan tampil saat gambar gagal dimuat. Tag img tidak punya tag penutup.",
    example: `<img src="/favicon.ico" alt="Logo Codexa">`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "link-dan-gambar",
    lessonTitle: "Link dan Gambar",
    previewHtml: previewDoc('<img src="/favicon.ico" alt="Logo Codexa" width="48" height="48">'),
  },
  {
    id: "list",
    term: "<ul>, <ol>, <li>",
    category: "html",
    syntax: "<ul>\n  <li>Apel</li>\n  <li>Mangga</li>\n</ul>",
    explanation:
      "List untuk daftar. ul membuat daftar dengan titik, ol membuat daftar bernomor, dan setiap item dibungkus li. Gunakan ul untuk daftar tanpa urutan, ol kalau urutannya penting.",
    example: `<ul>
  <li>Apel</li>
  <li>Mangga</li>
</ul>
<ol>
  <li>Bangun pagi</li>
  <li>Sarapan</li>
</ol>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "list",
    lessonTitle: "List",
    previewHtml: previewDoc("<ul><li>Apel</li><li>Mangga</li></ul><ol><li>Bangun pagi</li><li>Sarapan</li></ol>"),
  },
  {
    id: "table",
    term: "<table>",
    category: "html",
    syntax: "<table>\n  <tr>\n    <th>Nama</th>\n    <th>Kelas</th>\n  </tr>\n  <tr>\n    <td>Iksan</td>\n    <td>X</td>\n  </tr>\n</table>",
    explanation:
      "Tabel untuk data yang berbentuk baris dan kolom. tr adalah satu baris, th adalah sel judul yang tampil tebal, td adalah sel isi biasa. Pakai tabel untuk data, bukan untuk mengatur layout halaman.",
    example: `<table>
  <tr>
    <th>Nama</th>
    <th>Kelas</th>
  </tr>
  <tr>
    <td>Iksan</td>
    <td>X</td>
  </tr>
</table>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "tabel",
    lessonTitle: "Tabel",
    previewHtml: previewDoc("<table><tr><th>Nama</th><th>Kelas</th></tr><tr><td>Iksan</td><td>X</td></tr></table>", "table{border-collapse:collapse}th,td{border:1px solid #9ca3af;padding:6px 10px;text-align:left}"),
  },
  {
    id: "form",
    term: "<form>",
    category: "html",
    syntax: `<form>
  <label for="nama">Nama</label>
  <input id="nama" type="text" placeholder="Tulis namamu">
  <button type="submit">Kirim</button>
</form>`,
    explanation:
      "Form untuk menerima input pengguna. label memberi nama pada kolom input, input dengan type text menerima tulisan, dan button type submit mengirim form. Hubungkan label dan input lewat atribut for dan id yang sama.",
    example: `<form>
  <label for="nama">Nama</label>
  <input id="nama" type="text" placeholder="Tulis namamu">
  <button type="submit">Kirim</button>
</form>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "form",
    lessonTitle: "Form",
    previewHtml: previewDoc('<form><label for="nama">Nama</label><br><input id="nama" type="text" placeholder="Tulis namamu"><br><br><button type="submit">Kirim</button></form>', "input{padding:8px;border:1px solid #9ca3af;border-radius:8px}button{padding:8px 16px;background:#6d28d9;color:#fff;border:0;border-radius:8px}"),
  },
  {
    id: "div-span",
    term: "<div> dan <span>",
    category: "html",
    syntax: "<div> ... </div>\n<span> ... </span>",
    explanation:
      "Pembungkus tanpa arti khusus. div adalah pembungkus blok yang mengambil lebar penuh dan mulai di baris baru, span adalah pembungkus sebaris yang menempel di dalam teks. Keduanya dipakai untuk mengelompokkan bagian halaman supaya mudah diberi gaya.",
    example: `<div>
  <h2>Tentangku</h2>
  <p>Aku suka <span>ngoding</span> setiap hari.</p>
</div>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "elemen-dan-atribut",
    lessonTitle: "Elemen dan Atribut",
    previewHtml: previewDoc('<div style="background:#ede9fe;padding:12px;border-radius:8px"><h2>Tentangku</h2><p>Aku suka <span style="color:#6d28d9;font-weight:bold">ngoding</span> setiap hari.</p></div>'),
  },
  {
    id: "semantic",
    term: "Semantic HTML",
    category: "html",
    syntax: "<header> ... </header>\n<main> ... </main>\n<footer> ... </footer>",
    explanation:
      "Tag yang menjelaskan peran bagiannya: header untuk kepala halaman, nav untuk menu, main untuk konten utama, section dan article untuk bagian isi, footer untuk kaki halaman. Tag ini membantu pembaca layar dan mesin pencari memahami struktur halamanmu.",
    example: `<header>
  <h1>Situsku</h1>
  <nav>
    <a href="/">Beranda</a>
  </nav>
</header>
<main>
  <section>
    <h2>Selamat datang</h2>
    <p>Ini konten utama.</p>
  </section>
</main>
<footer>
  <p>Dibuat dengan Codexa</p>
</footer>`,
    exampleLanguage: "html",
    lessonPath: "html",
    lessonId: "semantic-html",
    lessonTitle: "Semantic HTML",
    previewHtml: previewDoc('<header style="background:#ede9fe;padding:12px;border-radius:8px"><h1>Situsku</h1></header><main style="padding:12px 0"><p>Ini konten utama.</p></main><footer style="border-top:1px solid #d1d5db;padding-top:8px"><p>Dibuat dengan Codexa</p></footer>'),
  },
  {
    id: "selector-elemen",
    term: "Selector elemen",
    category: "css",
    syntax: "h1 {\n  color: blue;\n}",
    explanation:
      "Selector paling sederhana: tulis nama tagnya, semua elemen dengan tag itu ikut berubah. Cocok untuk gaya dasar, misalnya semua judul h1 berwarna sama.",
    example: `h1 {
  color: blue;
}
p {
  color: gray;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "selector",
    lessonTitle: "Selector",
    previewHtml: previewDoc("<h1>Judul biru</h1><p>Paragraf abu-abu.</p>", "h1{color:blue}p{color:gray}"),
  },
  {
    id: "selector-class",
    term: "Selector class (.nama)",
    category: "css",
    syntax: ".penting {\n  color: red;\n}",
    explanation:
      "Class menandai elemen yang boleh dipakai berulang. Tulis titik lalu nama class di CSS, lalu pasang class=\"nama\" di HTML. Satu class bisa dipakai banyak elemen sekaligus.",
    example: `.penting {
  color: red;
  font-weight: bold;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "selector",
    lessonTitle: "Selector",
    previewHtml: previewDoc('<p class="penting">Paragraf penting.</p><p>Paragraf biasa.</p>', ".penting{color:red;font-weight:bold}"),
  },
  {
    id: "selector-id",
    term: "Selector id (#nama)",
    category: "css",
    syntax: "#judul {\n  text-align: center;\n}",
    explanation:
      "Id menandai satu elemen yang unik di halaman. Tulis pagar lalu nama id di CSS, lalu pasang id=\"nama\" di HTML. Satu id hanya boleh dipakai satu elemen, jadi jangan dipakai berulang seperti class.",
    example: `#judul {
  text-align: center;
  color: purple;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "selector",
    lessonTitle: "Selector",
    previewHtml: previewDoc('<h1 id="judul">Judul di tengah</h1>', "#judul{text-align:center;color:purple}"),
  },
  {
    id: "color-bg",
    term: "color dan background-color",
    category: "css",
    syntax: "p {\n  color: white;\n  background-color: purple;\n}",
    explanation:
      "color mengatur warna teks, background-color mengatur warna latar. Nilai warnanya bisa nama seperti red, kode hex seperti #6d28d9, atau rgb seperti rgb(109, 40, 217). Pastikan teks tetap terbaca di atas latarnya.",
    example: `p {
  color: white;
  background-color: #6d28d9;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "warna-dan-tipografi",
    lessonTitle: "Warna dan Tipografi",
    previewHtml: previewDoc("<p>Teks putih di atas latar ungu.</p>", "p{color:white;background-color:#6d28d9;padding:12px;border-radius:8px}"),
  },
  {
    id: "font",
    term: "font-size, font-family, font-weight",
    category: "css",
    syntax: "h1 {\n  font-size: 28px;\n  font-family: Arial, sans-serif;\n  font-weight: bold;\n}",
    explanation:
      "Tiga properti dasar tipografi. font-size mengatur besar huruf, font-family mengatur jenis huruf dan selalu sediakan cadangan setelah koma, font-weight mengatur tebal huruf seperti normal atau bold.",
    example: `h1 {
  font-size: 28px;
  font-family: Arial, sans-serif;
  font-weight: bold;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "warna-dan-tipografi",
    lessonTitle: "Warna dan Tipografi",
    previewHtml: previewDoc("<h1>Judul besar dan tebal</h1>", "h1{font-size:28px;font-family:Arial,sans-serif;font-weight:bold}"),
  },
  {
    id: "text-align",
    term: "text-align dan line-height",
    category: "css",
    syntax: "p {\n  text-align: center;\n  line-height: 1.6;\n}",
    explanation:
      "text-align mengatur rata teks: left, center, right, atau justify. line-height mengatur jarak antar baris, nilai 1.5 sampai 1.7 membuat paragraf panjang nyaman dibaca.",
    example: `p {
  text-align: center;
  line-height: 1.6;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "warna-dan-tipografi",
    lessonTitle: "Warna dan Tipografi",
    previewHtml: previewDoc("<p>Baris pertama teks ini.<br>Baris kedua teks ini.</p>", "p{text-align:center;line-height:1.6}"),
  },
  {
    id: "width-height",
    term: "width dan height",
    category: "css",
    syntax: ".kotak {\n  width: 200px;\n  height: 100px;\n  background-color: orange;\n}",
    explanation:
      "width mengatur lebar, height mengatur tinggi. Satuannya bisa px untuk ukuran tetap atau persen untuk ukuran yang mengikuti lebar wadahnya.",
    example: `.kotak {
  width: 200px;
  height: 100px;
  background-color: orange;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "box-model",
    lessonTitle: "Box Model",
    previewHtml: previewDoc('<div class="kotak"></div>', ".kotak{width:200px;height:100px;background-color:orange;border-radius:8px}"),
  },
  {
    id: "padding",
    term: "padding",
    category: "css",
    syntax: ".kotak {\n  padding: 16px;\n  background-color: lightblue;\n}",
    explanation:
      "Padding adalah ruang di dalam elemen, antara isi dan pinggirnya. Padding membuat teks tidak menempel ke tepi kotak dan elemen terasa lebih lega.",
    example: `.kotak {
  padding: 16px;
  background-color: lightblue;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "margin-dan-padding",
    lessonTitle: "Margin dan Padding",
    previewHtml: previewDoc('<div class="kotak">Teks ini punya ruang di dalam kotak.</div>', ".kotak{padding:16px;background-color:lightblue;border-radius:8px}"),
  },
  {
    id: "margin",
    term: "margin",
    category: "css",
    syntax: ".kotak {\n  margin: 16px;\n  background-color: lightgreen;\n}",
    explanation:
      "Margin adalah ruang di luar elemen, jarak antara elemen ini dan elemen di sekitarnya. Kalau dua elemen terasa menempel, beri margin supaya ada napas di antaranya.",
    example: `.kotak {
  margin: 16px;
  background-color: lightgreen;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "margin-dan-padding",
    lessonTitle: "Margin dan Padding",
    previewHtml: previewDoc('<div class="kotak">Kotak pertama</div><div class="kotak">Kotak kedua</div>', ".kotak{margin:16px;background-color:lightgreen;padding:12px;border-radius:8px}"),
  },
  {
    id: "border",
    term: "border dan border-radius",
    category: "css",
    syntax: ".kotak {\n  border: 2px solid black;\n  border-radius: 12px;\n}",
    explanation:
      "border menggambar garis di tepi elemen dengan format lebar, gaya, dan warna. border-radius membulatkan sudutnya, makin besar nilainya makin bulat, 50 persen membuat bentuk lingkaran.",
    example: `.kotak {
  border: 2px solid black;
  border-radius: 12px;
  padding: 16px;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "box-model",
    lessonTitle: "Box Model",
    previewHtml: previewDoc('<div class="kotak">Kotak bergaris dengan sudut membulat.</div>', ".kotak{border:2px solid black;border-radius:12px;padding:16px}"),
  },
  {
    id: "box-sizing",
    term: "box-sizing",
    category: "css",
    syntax: ".kotak {\n  box-sizing: border-box;\n  width: 200px;\n  padding: 20px;\n}",
    explanation:
      "Tanpa box-sizing, width hanya menghitung isi, jadi padding dan border menambah lebar total. Dengan border-box, width sudah termasuk padding dan border, sehingga ukuran akhir sesuai yang kamu tulis. Kebanyakan proyek memakai border-box untuk semua elemen.",
    example: `.kotak {
  box-sizing: border-box;
  width: 200px;
  padding: 20px;
  background-color: lightyellow;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "box-model",
    lessonTitle: "Box Model",
    previewHtml: previewDoc('<div class="kotak">Lebar total kotak ini tetap 200px.</div>', ".kotak{box-sizing:border-box;width:200px;padding:20px;background-color:lightyellow;border-radius:8px}"),
  },
  {
    id: "display",
    term: "display",
    category: "css",
    syntax: ".sembunyi {\n  display: none;\n}",
    explanation:
      "display mengatur cara elemen tampil. block mengambil lebar penuh dan mulai di baris baru, inline menempel di dalam teks, none menyembunyikan elemen sepenuhnya. flex dan grid adalah nilai display untuk layout yang lebih rapi.",
    example: `.blok {
  display: block;
  background-color: lightpink;
}
.sembunyi {
  display: none;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "display",
    lessonTitle: "Display",
    previewHtml: previewDoc('<span class="blok">Span ini diubah jadi blok.</span><span class="sembunyi">Teks ini tersembunyi.</span><p>Paragraf setelahnya.</p>', ".blok{display:block;background-color:lightpink;padding:8px;border-radius:8px}.sembunyi{display:none}"),
  },
  {
    id: "flexbox",
    term: "Flexbox",
    category: "css",
    syntax: ".baris {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 8px;\n}",
    explanation:
      "Flexbox menyusun anak elemen dalam satu baris atau kolom. justify-content mengatur jarak sepanjang arah utama, align-items mengatur rata sepanjang arah silang, gap memberi jarak antar item. Mulai dari display flex, lalu atur dua properti itu.",
    example: `.baris {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "flexbox",
    lessonTitle: "Flexbox",
    previewHtml: previewDoc('<div class="baris"><div class="item">Satu</div><div class="item">Dua</div><div class="item">Tiga</div></div>', ".baris{display:flex;justify-content:space-between;align-items:center;gap:8px}.item{background:#ddd6fe;padding:12px 16px;border-radius:8px}"),
  },
  {
    id: "grid",
    term: "Grid",
    category: "css",
    syntax: ".kisi {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 8px;\n}",
    explanation:
      "Grid menyusun anak elemen dalam baris dan kolom. grid-template-columns menentukan kolomnya, 1fr berarti satu bagian ruang yang tersedia, jadi 1fr 1fr membuat dua kolom sama lebar. gap memberi jarak antar sel.",
    example: `.kisi {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "grid",
    lessonTitle: "Grid",
    previewHtml: previewDoc('<div class="kisi"><div class="sel">1</div><div class="sel">2</div><div class="sel">3</div><div class="sel">4</div></div>', ".kisi{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sel{background:#bfdbfe;padding:16px;border-radius:8px;text-align:center}"),
  },
  {
    id: "media",
    term: "@media",
    category: "css",
    syntax: "@media (max-width: 600px) {\n  h1 {\n    font-size: 20px;\n  }\n}",
    explanation:
      "Aturan media membuat gaya yang hanya berlaku di kondisi tertentu, biasanya lebar layar. Contoh ini mengecilkan judul saat layar sempit seperti HP. Tulis gaya desktop dulu, lalu timpa dengan media query untuk layar kecil.",
    example: `h1 {
  font-size: 32px;
}
@media (max-width: 600px) {
  h1 {
    font-size: 20px;
  }
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "responsive-design",
    lessonTitle: "Responsive Design",
    previewHtml: previewDoc('<div class="demo">Lebar layar di bawah 600px membuat kotak ini oranye.</div>', ".demo{background:#93c5fd;padding:16px;border-radius:8px}@media (max-width: 600px){.demo{background:#fdba74}}"),
  },
  {
    id: "keyframes",
    term: "@keyframes dan animation",
    category: "css",
    syntax: "@keyframes naik {\n  from {\n    transform: translateY(0);\n  }\n  to {\n    transform: translateY(-8px);\n  }\n}\n.bola {\n  animation: naik 1s ease-in-out infinite alternate;\n}",
    explanation:
      "Keyframes mendefinisikan langkah animasi dari awal sampai akhir, lalu animation memakainya. Nama keyframes bebas, durasi mengatur lamanya, infinite membuat animasi berulang, alternate membuat gerakannya bolak-balik.",
    example: `@keyframes naik {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-8px);
  }
}
.bola {
  animation: naik 1s ease-in-out infinite alternate;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "animasi-css",
    lessonTitle: "Animasi CSS",
    previewHtml: previewDoc('<div class="bola"></div>', ".bola{width:48px;height:48px;border-radius:50%;background:#f97316;animation:naik 1s ease-in-out infinite alternate}@keyframes naik{from{transform:translateY(0)}to{transform:translateY(-8px)}}"),
  },
  {
    id: "transition-hover",
    term: "transition dan :hover",
    category: "css",
    syntax: "button {\n  background-color: blue;\n  transition: background-color 0.3s;\n}\nbutton:hover {\n  background-color: darkblue;\n}",
    explanation:
      "transition membuat perubahan gaya berjalan pelan selama durasi yang kamu tentukan, bukan seketika. :hover memilih elemen saat kursor atau jari menyentuhnya. Kombinasi keduanya membuat tombol terasa hidup saat disentuh.",
    example: `button {
  background-color: blue;
  color: white;
  transition: background-color 0.3s;
}
button:hover {
  background-color: darkblue;
}`,
    exampleLanguage: "css",
    lessonPath: "css",
    lessonId: "animasi-css",
    lessonTitle: "Animasi CSS",
    previewHtml: previewDoc('<button>Arahkan kursor ke sini</button>', "button{background-color:blue;color:white;padding:10px 20px;border:0;border-radius:8px;transition:background-color 0.3s}button:hover{background-color:darkblue}"),
  },
  {
    id: "let-const",
    term: "let dan const",
    category: "javascript",
    syntax: 'let nama = "Iksan";\nconst umur = 20;',
    explanation:
      "Dua cara menyimpan nilai. let untuk nilai yang nanti bisa berubah, const untuk nilai yang tetap. Biasakan memakai const dulu, ganti ke let hanya kalau nilainya memang perlu diubah.",
    example: `let nama = "Iksan";
const umur = 20;
nama = "Iksan Maulana";
console.log(nama, umur);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "variabel",
    lessonTitle: "Variabel",
  },
  {
    id: "console-log",
    term: "console.log()",
    category: "javascript",
    syntax: 'console.log("Halo, Codexa");',
    explanation:
      "Menampilkan nilai ke konsol untuk memeriksa isi variabel atau hasil perhitungan. Ini alat debug paling dasar: kalau bingung kenapa kode tidak jalan seperti harapan, cetak dulu nilainya dengan console.log.",
    example: `console.log("Halo, Codexa");
const total = 2 + 3;
console.log(total);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "pengenalan-javascript",
    lessonTitle: "Pengenalan JavaScript",
  },
  {
    id: "typeof",
    term: "typeof",
    category: "javascript",
    syntax: 'typeof 42; // "number"',
    explanation:
      "Memeriksa tipe data sebuah nilai. Hasilnya berupa teks seperti number, string, boolean, undefined, atau object. Berguna saat kamu tidak yakin nilai yang sedang dipegang itu tipe apa.",
    example: `console.log(typeof 42);
console.log(typeof "halo");
console.log(typeof true);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "tipe-data",
    lessonTitle: "Tipe Data",
  },
  {
    id: "operator-aritmatika",
    term: "Operator aritmatika",
    category: "javascript",
    syntax: "10 + 3; // 13\n10 % 3; // 1",
    explanation:
      "Operator hitung-hitungan: tambah, kurang, kali, bagi, dan sisa bagi. Persen adalah sisa bagi, contohnya 10 persen 3 sama dengan 1 karena 10 dibagi 3 bersisa 1.",
    example: `console.log(10 + 3);
console.log(10 - 3);
console.log(10 * 3);
console.log(10 / 3);
console.log(10 % 3);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "operator",
    lessonTitle: "Operator",
  },
  {
    id: "operator-perbandingan",
    term: "Operator perbandingan",
    category: "javascript",
    syntax: "5 === 5; // true\n5 !== 3; // true",
    explanation:
      "Membandingkan dua nilai dan menghasilkan true atau false. Selalu pakai tiga sama dengan untuk membandingkan, karena dua sama dengan bisa mengubah tipe data diam-diam dan menimbulkan bug.",
    example: `console.log(5 === 5);
console.log(5 !== 3);
console.log(4 > 2);
console.log(4 <= 4);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "operator",
    lessonTitle: "Operator",
  },
  {
    id: "operator-logika",
    term: "Operator logika",
    category: "javascript",
    syntax: "true && false; // false\ntrue || false; // true",
    explanation:
      "Menggabungkan kondisi. Dan butuh semua kondisi benar, atau butuh satu saja benar, dan tidak membalik nilainya. Operator ini dipakai di dalam if untuk memeriksa beberapa syarat sekaligus.",
    example: `console.log(true && false);
console.log(true || false);
console.log(!true);
const umur = 20;
console.log(umur >= 18 && umur <= 30);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "operator",
    lessonTitle: "Operator",
  },
  {
    id: "if-else",
    term: "if dan else",
    category: "javascript",
    syntax: `if (nilai >= 75) {
  console.log("Lulus");
} else {
  console.log("Belum lulus");
}`,
    explanation:
      "Mengambil keputusan berdasarkan kondisi. Kalau kondisi di dalam kurung benar, blok if yang jalan. Kalau salah, blok else yang jalan. Kondisi apa pun yang menghasilkan true atau false bisa dipakai.",
    example: `const nilai = 80;
if (nilai >= 75) {
  console.log("Lulus");
} else {
  console.log("Belum lulus");
}`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "kondisi",
    lessonTitle: "Kondisi",
  },
  {
    id: "for",
    term: "for",
    category: "javascript",
    syntax: `for (let i = 1; i <= 3; i++) {
  console.log(i);
}`,
    explanation:
      "Perulangan dengan jumlah yang jelas. Tiga bagian di dalam kurung: nilai awal, syarat berhenti, dan perubahan tiap putaran. Dipakai saat kamu sudah tahu berapa kali harus mengulang.",
    example: `for (let i = 1; i <= 3; i++) {
  console.log(i);
}`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "loop",
    lessonTitle: "Loop",
  },
  {
    id: "while",
    term: "while",
    category: "javascript",
    syntax: `let i = 1;
while (i <= 3) {
  console.log(i);
  i++;
}`,
    explanation:
      "Perulangan selama kondisinya masih benar. Cocok saat jumlah putaran belum diketahui di awal. Pastikan ada perubahan di dalam blok supaya kondisi akhirnya salah, kalau tidak perulangan tidak pernah berhenti.",
    example: `let i = 1;
while (i <= 3) {
  console.log(i);
  i++;
}`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "loop",
    lessonTitle: "Loop",
  },
  {
    id: "function",
    term: "function dan return",
    category: "javascript",
    syntax: `function sapa(nama) {
  return "Halo, " + nama;
}`,
    explanation:
      "Fungsi membungkus langkah yang bisa dipakai ulang. Parameter adalah masukan di dalam kurung, return adalah keluaran yang dikirim balik ke pemanggil. Panggil fungsi dengan menulis namanya lalu kurung berisi argumen.",
    example: `function sapa(nama) {
  return "Halo, " + nama;
}
console.log(sapa("Iksan"));`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "fungsi",
    lessonTitle: "Fungsi",
  },
  {
    id: "arrow",
    term: "Arrow function (=>)",
    category: "javascript",
    syntax: "const kaliDua = (n) => n * 2;",
    explanation:
      "Cara singkat menulis fungsi memakai tanda panah. Kalau badannya hanya satu baris, hasilnya langsung dikembalikan tanpa perlu menulis return. Arrow function sering dipakai sebagai argumen method array dan event listener.",
    example: `const kaliDua = (n) => n * 2;
console.log(kaliDua(4));`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "fungsi",
    lessonTitle: "Fungsi",
  },
  {
    id: "array",
    term: "Array",
    category: "javascript",
    syntax: 'const buah = ["apel", "mangga"];',
    explanation:
      "Daftar nilai yang berurutan, ditulis dengan kurung siku. Isi array diakses lewat indeks yang mulai dari nol. length memberi tahu jumlah isi, push menambah isi baru di akhir.",
    example: `const buah = ["apel", "mangga"];
console.log(buah.length);
console.log(buah[0]);
buah.push("jeruk");
console.log(buah);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "array",
    lessonTitle: "Array",
  },
  {
    id: "map-filter",
    term: ".map() dan .filter()",
    category: "javascript",
    syntax: "angka.map((n) => n * 2);\nangka.filter((n) => n > 1);",
    explanation:
      "Dua method array yang paling sering dipakai. map mengubah setiap isi menjadi nilai baru dan menghasilkan array baru. filter hanya menyimpan isi yang lolos syarat dan menghasilkan array baru juga. Array aslinya tidak berubah.",
    example: `const angka = [1, 2, 3];
const dobel = angka.map((n) => n * 2);
console.log(dobel);
const besar = angka.filter((n) => n > 1);
console.log(besar);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "array",
    lessonTitle: "Array",
  },
  {
    id: "object",
    term: "Object",
    category: "javascript",
    syntax: 'const siswa = {\n  nama: "Iksan",\n  kelas: "X",\n};',
    explanation:
      "Kumpulan pasangan kunci dan nilai, ditulis dengan kurung kurawal. Isi object diakses lewat titik lalu nama kuncinya. Object dipakai untuk mengelompokkan data yang saling berhubungan, seperti nama dan kelas satu siswa.",
    example: `const siswa = {
  nama: "Iksan",
  kelas: "X",
};
console.log(siswa.nama);
console.log(siswa.kelas);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "object",
    lessonTitle: "Object",
  },
  {
    id: "queryselector",
    term: "document.querySelector()",
    category: "javascript",
    syntax: 'const judul = document.querySelector("h1");',
    explanation:
      "Mengambil elemen dari halaman supaya bisa diubah lewat JavaScript. querySelector memakai selector CSS yang sama seperti di pelajaran CSS, jadi h1 mengambil judul pertama dan .nama mengambil elemen dengan class nama. getElementById mengambil elemen lewat id-nya.",
    example: `const judul = document.querySelector("h1");
const tombol = document.getElementById("kirim");
console.log(judul);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "manipulasi-dom",
    lessonTitle: "Manipulasi DOM",
  },
  {
    id: "textcontent",
    term: ".textContent",
    category: "javascript",
    syntax: 'judul.textContent = "Halo, Codexa";',
    explanation:
      "Membaca atau mengubah teks di dalam sebuah elemen. Isi baru langsung tampil di halaman tanpa perlu memuat ulang. Ini cara paling aman mengubah teks, karena tidak menafsirkan isi sebagai HTML.",
    example: `const judul = document.querySelector("h1");
judul.textContent = "Halo, Codexa";`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "manipulasi-dom",
    lessonTitle: "Manipulasi DOM",
  },
  {
    id: "addeventlistener",
    term: "addEventListener()",
    category: "javascript",
    syntax: `tombol.addEventListener("click", () => {
  console.log("Tombol diklik");
});`,
    explanation:
      "Memasang pendengar kejadian pada elemen. Argumen pertama adalah nama kejadian seperti click, argumen kedua adalah fungsi yang jalan saat kejadian itu terjadi. Dengan ini tombol dan input menjadi interaktif.",
    example: `const tombol = document.querySelector("button");
tombol.addEventListener("click", () => {
  console.log("Tombol diklik");
});`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "event",
    lessonTitle: "Event",
  },
  {
    id: "createelement",
    term: "document.createElement()",
    category: "javascript",
    syntax: 'const item = document.createElement("li");',
    explanation:
      "Membuat elemen baru yang belum ada di halaman. Setelah dibuat, isi teksnya diatur lewat textContent, lalu elemen ditempel ke halaman dengan appendChild pada wadahnya. Ini cara menambah item list atau kartu secara dinamis.",
    example: `const item = document.createElement("li");
item.textContent = "Apel";
document.querySelector("ul").appendChild(item);`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "manipulasi-dom",
    lessonTitle: "Manipulasi DOM",
  },
  {
    id: "async-await",
    term: "async, await, dan fetch()",
    category: "javascript",
    syntax: `async function ambilData() {
  const res = await fetch("https://api.contoh.com/data");
  const data = await res.json();
  console.log(data);
}`,
    explanation:
      "Cara mengambil data dari internet tanpa membekukan halaman. async menandai fungsi yang bekerja asinkron, await menunggu hasilnya selesai, fetch meminta data dari alamat, dan res.json mengubah jawabannya menjadi object JavaScript.",
    example: `async function ambilData() {
  const res = await fetch("https://api.contoh.com/data");
  const data = await res.json();
  console.log(data);
}
ambilData();`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "async-javascript",
    lessonTitle: "Asynchronous JavaScript",
  },
  {
    id: "settimeout",
    term: "setTimeout()",
    category: "javascript",
    syntax: `setTimeout(() => console.log("B"), 1000);`,
    explanation:
      "Menjalankan fungsi sekali setelah jeda waktu tertentu dalam milidetik. Kode setelah setTimeout tidak menunggu, ia langsung jalan duluan. Karena itu urutan tampil bisa berbeda dari urutan tulis.",
    example: `console.log("A");
setTimeout(() => console.log("B"), 1000);
console.log("C");`,
    exampleLanguage: "javascript",
    lessonPath: "javascript",
    lessonId: "async-javascript",
    lessonTitle: "Asynchronous JavaScript",
  },
];

/** Jumlah entri per kategori, untuk label filter. */
export function categoryCounts(): Record<DictionaryCategory, number> {
  const counts: Record<DictionaryCategory, number> = {
    html: 0,
    css: 0,
    javascript: 0,
  };
  for (const entry of DICTIONARY_ENTRIES) {
    counts[entry.category] += 1;
  }
  return counts;
}

/**
 * Saring entri berdasarkan kata kunci dan kategori. Kata kunci dicocokkan
 * ke istilah, sintaks, penjelasan, dan judul pelajaran, tanpa memperhatikan
 * huruf besar dan kecil.
 */
export function filterEntries(
  query: string,
  category: DictionaryCategory | "semua",
): DictionaryEntry[] {
  const q = query.trim().toLowerCase();
  return DICTIONARY_ENTRIES.filter((entry) => {
    if (category !== "semua" && entry.category !== category) return false;
    if (!q) return true;
    const haystack = [
      entry.term,
      entry.syntax,
      entry.explanation,
      entry.lessonTitle,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}
