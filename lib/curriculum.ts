export type LessonBodySection = {
  heading: string;
  paragraphs: string[];
};

export type LessonExample = {
  language: "html" | "css" | "javascript";
  code: string;
  note?: string;
};

export type LessonCheck = {
  label: string;
  kind: "code" | "text";
  needle: string;
};

export type LessonExercise = {
  language: "html" | "css" | "javascript";
  instructions: string;
  starterCode: string;
  expectedOutput: string;
  checks: LessonCheck[];
};

export type QuizQuestion = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type Lesson = {
  id: string;
  title: string;
  description: string;
  objectives: string[];
  minutes: number;
  body?: LessonBodySection[];
  example?: LessonExample;
  exercise?: LessonExercise;
  quiz?: QuizQuestion[];
};

export type Path = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  level: string;
  file: string;
  starter: string[];
  lessons: Lesson[];
};

export const PATHS: Path[] = [
  {
    id: "html",
    title: "HTML",
    tagline: "Struktur dan fondasi setiap halaman web.",
    description:
      "Pelajari cara menyusun halaman web dengan elemen HTML: dari struktur dokumen sampai form dan semantic HTML.",
    level: "Pemula",
    file: "index.html",
    starter: ["<h1>Halo, dunia</h1>", "<p>Ini paragraf pertamaku.</p>", "<a href=\"/learn\">Mulai belajar</a>"],
    lessons: [
      {
        id: "pengenalan-html",
        title: "Pengenalan HTML",
        description:
          "Apa itu HTML, kenapa setiap website membutuhkannya, dan bagaimana browser membaca sebuah halaman.",
        objectives: [
          "Menjelaskan peran HTML di dalam sebuah website",
          "Membedakan HTML, CSS, dan JavaScript",
          "Menyebutkan contoh elemen HTML yang sering dipakai",
        ],
        minutes: 10,
        body: [
          {
            heading: "Apa itu HTML",
            paragraphs: [
              "HTML adalah bahasa markup untuk menyusun struktur halaman web. Kata markup berarti kita menandai bagian-bagian konten: ini judul, ini paragraf, ini link.",
              "HTML bukan bahasa pemrograman seperti JavaScript. HTML tidak menghitung atau mengambil keputusan. Tugasnya satu: menjelaskan struktur konten supaya browser tahu cara menampilkannya.",
            ],
          },
          {
            heading: "Bagaimana browser membaca HTML",
            paragraphs: [
              "Saat kamu membuka sebuah halaman, browser membaca file HTML dari atas ke bawah. Setiap tag yang ia temui diubah menjadi elemen di layar: tag h1 menjadi judul besar, tag p menjadi paragraf, tag a menjadi link yang bisa diklik.",
              "Kalau ada tag yang salah tulis, browser tidak berhenti. Ia menebak maksudmu dan tetap menampilkan halaman sebisanya. Karena itu halaman yang rusak tetap bisa tampil, tapi hasilnya sering tidak sesuai harapan.",
            ],
          },
          {
            heading: "HTML, CSS, dan JavaScript punya peran masing-masing",
            paragraphs: [
              "Bayangkan sebuah rumah. HTML adalah dinding dan ruangannya: struktur. CSS adalah cat, lantai, dan furniturnya: tampilan. JavaScript adalah listrik dan keran airnya: interaksi yang membuat rumah bisa dipakai.",
              "Di Codexa kamu belajar ketiganya berurutan. Mulai dari HTML dulu, karena tanpa struktur yang benar, tampilan dan interaksi tidak punya tempat menempel.",
            ],
          },
        ],
        example: {
          language: "html",
          code: `<h1>Halo, Codexa</h1>
<p>Ini halaman pertamaku.</p>
<p>Aku sedang belajar HTML.</p>`,
          note: "Tiga baris ini saja sudah cukup untuk membuat halaman web. Coba ubah teksnya lalu tekan Jalankan.",
        },
        exercise: {
          language: "html",
          instructions:
            "Di editor, buat judul besar bertuliskan Halo, Codexa dan satu paragraf yang menjelaskan siapa kamu dalam satu kalimat.",
          starterCode: "<!-- Tulis kodemu di sini -->\n",
          expectedOutput:
            "Halaman menampilkan judul besar Halo, Codexa dan satu paragraf di bawahnya.",
          checks: [
            { label: "Ada tag h1 di kodemu", kind: "code", needle: "<h1>" },
            {
              label: "Judul berisi teks Halo, Codexa",
              kind: "text",
              needle: "Halo, Codexa",
            },
            { label: "Ada tag paragraf", kind: "code", needle: "<p>" },
          ],
        },
        quiz: [
          {
            question: "HTML adalah singkatan dari apa?",
            options: [
              "HyperText Markup Language",
              "HighText Machine Language",
              "Hyperlink Text Making Language",
              "Home Tool Markup Language",
            ],
            answer: 0,
            explanation:
              "HTML adalah HyperText Markup Language, bahasa markup untuk menyusun struktur halaman web.",
          },
          {
            question: "Tag mana yang membuat judul paling besar di halaman?",
            options: ["<p>", "<h1>", "<title>", "<header>"],
            answer: 1,
            explanation:
              "h1 adalah heading level pertama, judul terbesar dan paling penting di halaman.",
          },
          {
            question: "Apa yang dilakukan browser saat membuka file HTML?",
            options: [
              "Mengubah tag menjadi elemen yang tampil di layar",
              "Menghapus semua tag dan hanya menampilkan teks",
              "Menyimpan file ke database",
              "Mengubah HTML menjadi gambar",
            ],
            answer: 0,
            explanation:
              "Browser membaca tag HTML dari atas ke bawah lalu menggambar elemennya di layar.",
          },
        ],
      },
      {
        id: "struktur-dokumen",
        title: "Struktur Dokumen HTML",
        description:
          "Kenali kerangka dasar dokumen HTML: doctype, html, head, dan body, serta fungsi masing-masing.",
        objectives: [
          "Menulis kerangka dasar dokumen HTML",
          "Menjelaskan isi elemen head dan body",
          "Mengetahui fungsi doctype",
        ],
        minutes: 12,
        body: [
          {
            heading: "Kerangka dasar setiap dokumen",
            paragraphs: [
              "Setiap dokumen HTML memakai kerangka yang sama. Ada empat bagian yang selalu ada: doctype, html, head, dan body. Hafalkan kerangka ini, karena kamu akan menulisnya di hampir setiap proyek.",
              "Tag html membungkus seluruh dokumen. Di dalamnya ada dua bagian besar: head yang berisi informasi tentang halaman, dan body yang berisi semua konten yang tampil.",
            ],
          },
          {
            heading: "Apa isi head",
            paragraphs: [
              "Head berisi hal-hal yang tidak tampil langsung di halaman, tapi penting. Contohnya title yang menjadi judul tab browser, meta charset yang mengatur pengkodean karakter, dan link ke file CSS.",
              "Isi head yang paling sering kamu tulis di awal belajar adalah title. Judul tab yang jelas membantu kamu menemukan halamanmu saat banyak tab terbuka.",
            ],
          },
          {
            heading: "Apa isi body",
            paragraphs: [
              "Body berisi semua yang dilihat pengunjung: judul, paragraf, gambar, link, daftar, tabel, dan form. Kalau ada konten yang tampil di layar, tempatnya di body.",
              "Satu dokumen hanya punya satu body. Semua elemen konten bersarang di dalamnya, dan urutannya di dalam body sama dengan urutan tampilnya di layar, dari atas ke bawah.",
            ],
          },
          {
            heading: "Fungsi doctype",
            paragraphs: [
              "Baris <!DOCTYPE html> di baris pertama memberitahu browser bahwa dokumen ini memakai HTML5. Tanpa baris ini browser masuk ke mode lama dan bisa menampilkan halaman dengan cara yang berbeda.",
              "Doctype bukan tag HTML biasa. Ia tidak punya tag penutup dan selalu ditulis persis seperti itu di baris pertama, sebelum tag html.",
            ],
          },
        ],
        example: {
          language: "html",
          code: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Belajar HTML</title>
</head>
<body>
  <h1>Halo, Codexa</h1>
  <p>Ini isi halamanku.</p>
</body>
</html>`,
          note: "Perhatikan urutannya: doctype, html, head, lalu body. Semua konten tampil berada di dalam body.",
        },
        exercise: {
          language: "html",
          instructions:
            "Lengkapi kerangka dokumen di bawah: isi title dengan Belajar HTML dan tambahkan h1 bertuliskan Halaman Pertamaku di dalam body.",
          starterCode: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title></title>
</head>
<body>
  <!-- Tambahkan h1 di sini -->
</body>
</html>
`,
          expectedOutput:
            "Tab preview berjudul Belajar HTML dan halaman menampilkan judul Halaman Pertamaku.",
          checks: [
            {
              label: "Doctype ada di baris pertama",
              kind: "code",
              needle: "<!DOCTYPE html>",
            },
            {
              label: "Title berisi Belajar HTML",
              kind: "code",
              needle: "<title>Belajar HTML</title>",
            },
            {
              label: "Halaman menampilkan Halaman Pertamaku",
              kind: "text",
              needle: "Halaman Pertamaku",
            },
          ],
        },
        quiz: [
          {
            question: "Baris mana yang harus ada di baris pertama dokumen HTML?",
            options: ["<!DOCTYPE html>", "<html>", "<head>", "<body>"],
            answer: 0,
            explanation:
              "Doctype di baris pertama memberitahu browser bahwa ini dokumen HTML5.",
          },
          {
            question: "Di mana letak judul tab browser?",
            options: [
              "Di dalam tag title pada head",
              "Di dalam tag h1",
              "Di dalam tag body",
              "Di dalam tag meta",
            ],
            answer: 0,
            explanation:
              "Tag title di dalam head menjadi teks judul tab browser.",
          },
          {
            question: "Konten apa yang boleh ada di dalam body?",
            options: [
              "Semua konten yang tampil di halaman",
              "Hanya judul tab",
              "Hanya link CSS",
              "Hanya karakter encoding",
            ],
            answer: 0,
            explanation:
              "Body berisi semua konten yang dilihat pengunjung halaman.",
          },
        ],
      },
      {
        id: "elemen-dan-atribut",
        title: "Elemen dan Atribut",
        description:
          "Elemen adalah unit pembangun HTML. Atribut memberi informasi tambahan pada elemen.",
        objectives: [
          "Menjelaskan struktur tag pembuka, isi, dan tag penutup",
          "Menggunakan atribut seperti id dan class",
          "Membedakan elemen kosong dan elemen berpasangan",
        ],
        minutes: 12,
        body: [
          {
            heading: "Anatomi sebuah elemen",
            paragraphs: [
              "Sebuah elemen biasanya punya tiga bagian: tag pembuka, isi, dan tag penutup. Contohnya <p>Ini paragraf</p>: tag pembuka <p>, isi Ini paragraf, dan tag penutup </p>.",
              "Tag penutup selalu diawali garis miring. Kalau tag penutup lupa ditulis, browser menebak sendiri di mana elemen berakhir, dan hasilnya sering berantakan. Biasakan menutup setiap elemen yang kamu buka.",
            ],
          },
          {
            heading: "Atribut memberi informasi tambahan",
            paragraphs: [
              'Atribut ditulis di dalam tag pembuka dengan format nama sama dengan nilai di dalam tanda kutip. Contohnya pada <a href="/learn">, href adalah atribut yang memberi tahu link ini menuju ke mana.',
              "Satu tag bisa punya beberapa atribut sekaligus. Atribut yang paling sering kamu pakai di awal adalah href untuk link, src dan alt untuk gambar, serta id dan class untuk memberi penanda pada elemen.",
            ],
          },
          {
            heading: "Elemen kosong",
            paragraphs: [
              "Tidak semua elemen punya isi. Elemen seperti img, br, dan hr disebut elemen kosong: mereka tidak membungkus konten sehingga tidak butuh tag penutup.",
              "Untuk gambar, atribut src wajib ada karena di sanalah alamat file gambarnya. Atribut alt juga penting: ia menjadi teks pengganti bila gambar gagal dimuat, dan dibaca oleh pembaca layar untuk pengguna tunanetra.",
            ],
          },
        ],
        example: {
          language: "html",
          code: `<a href="/learn">Lanjut Belajar</a>
<img src="/favicon.ico" alt="Ikon Codexa">`,
          note: "Link di atas menuju halaman belajar, dan gambar memakai ikon situs ini sendiri. Coba arahkan kursor ke link lalu periksa alamat tujuannya di pojok browser.",
        },
        exercise: {
          language: "html",
          instructions:
            "Buat sebuah link ke /learn dengan teks Lanjut Belajar dan sebuah gambar dengan atribut alt yang menjelaskan isi gambar.",
          starterCode: "<!-- Buat link dan gambar di sini -->\n",
          expectedOutput:
            "Halaman menampilkan link Lanjut Belajar dan sebuah gambar.",
          checks: [
            {
              label: "Ada tag link dengan href",
              kind: "code",
              needle: "<a href=",
            },
            {
              label: "Link berisi teks Lanjut Belajar",
              kind: "text",
              needle: "Lanjut Belajar",
            },
            {
              label: "Ada atribut alt pada gambar",
              kind: "code",
              needle: "alt=",
            },
          ],
        },
        quiz: [
          {
            question: 'Bagian mana dari <a href="/learn">Belajar</a> yang disebut atribut?',
            options: ['href="/learn"', "<a>", "Belajar", "</a>"],
            answer: 0,
            explanation:
              "Atribut adalah pasangan nama dan nilai di dalam tag pembuka, di sini href dengan nilai /learn.",
          },
          {
            question: "Kenapa atribut alt penting pada tag img?",
            options: [
              "Agar gambar punya teks pengganti bila gagal dimuat dan terbaca pembaca layar",
              "Agar gambar tampil lebih besar",
              "Agar gambar berubah warna",
              "Agar gambar tersimpan otomatis",
            ],
            answer: 0,
            explanation:
              "Alt menjadi teks pengganti saat gambar tidak bisa dimuat dan dibaca oleh pembaca layar.",
          },
          {
            question: "Mana yang termasuk elemen kosong?",
            options: ["<img>", "<p>", "<div>", "<a>"],
            answer: 0,
            explanation:
              "img tidak punya tag penutup karena tidak membungkus konten.",
          },
        ],
      },
      {
        id: "heading-dan-paragraf",
        title: "Heading dan Paragraf",
        description:
          "Susun hierarki konten dengan heading h1 sampai h6 dan tulis teks dengan paragraf.",
        objectives: [
          "Memakai heading sesuai hierarki konten",
          "Menulis paragraf dengan tag p",
          "Mengetahui kapan memakai h1 dan kapan memakai h2",
        ],
        minutes: 10,
      },
      {
        id: "link-dan-gambar",
        title: "Link dan Gambar",
        description:
          "Hubungkan halaman dengan tag a dan tampilkan gambar dengan tag img beserta atribut alt.",
        objectives: [
          "Membuat link ke halaman lain dan ke bagian halaman",
          "Menampilkan gambar dengan atribut src dan alt",
          "Menulis teks alt yang membantu aksesibilitas",
        ],
        minutes: 14,
      },
      {
        id: "list",
        title: "List",
        description:
          "Susun daftar berurutan dengan ol, daftar tidak berurutan dengan ul, dan daftar definisi.",
        objectives: [
          "Membuat ordered list dan unordered list",
          "Membuat list bersarang",
          "Memilih jenis list yang sesuai dengan konten",
        ],
        minutes: 10,
      },
      {
        id: "tabel",
        title: "Tabel",
        description:
          "Tampilkan data tabular dengan table, baris tr, sel th dan td, serta caption.",
        objectives: [
          "Menyusun tabel dengan thead, tbody, dan tfoot",
          "Membedakan sel header dan sel data",
          "Menggabungkan sel dengan colspan dan rowspan",
        ],
        minutes: 14,
      },
      {
        id: "form",
        title: "Form",
        description:
          "Terima input dari pengguna dengan form, input, label, select, dan button.",
        objectives: [
          "Membuat form dengan label yang terhubung ke input",
          "Memakai tipe input yang tepat untuk tiap data",
          "Mengetahui fungsi atribut name dan method",
        ],
        minutes: 16,
      },
      {
        id: "semantic-html",
        title: "Semantic HTML",
        description:
          "Pakai elemen bermakna seperti header, nav, main, article, dan footer agar halaman mudah dibaca manusia dan mesin.",
        objectives: [
          "Menjelaskan manfaat semantic HTML",
          "Memakai header, nav, main, section, article, dan footer",
          "Menyusun layout halaman yang bermakna",
        ],
        minutes: 12,
      },
    ],
  },
  {
    id: "css",
    title: "CSS",
    tagline: "Tampilan, layout, dan rasa dari sebuah halaman.",
    description:
      "Pelajari cara menata halaman web: selector, warna, box model, flexbox, grid, sampai desain responsif dan animasi.",
    level: "Pemula",
    file: "style.css",
    starter: ["h1 {", "  color: #6d28d9;", "}"],
    lessons: [
      {
        id: "pengenalan-css",
        title: "Pengenalan CSS",
        description:
          "Apa itu CSS dan tiga cara memasangnya: inline, internal, dan external stylesheet.",
        objectives: [
          "Menjelaskan peran CSS di dalam website",
          "Membedakan inline, internal, dan external CSS",
          "Menghubungkan file CSS ke dokumen HTML",
        ],
        minutes: 10,
      },
      {
        id: "selector",
        title: "Selector",
        description:
          "Pilih elemen yang ingin ditata: selector elemen, class, id, dan combinator.",
        objectives: [
          "Memakai selector elemen, class, dan id",
          "Memahami prioritas atau specificity",
          "Memakai pseudo-class seperti hover",
        ],
        minutes: 14,
      },
      {
        id: "warna-dan-tipografi",
        title: "Warna dan Tipografi",
        description:
          "Atur warna dengan hex, rgb, dan hsl. Atur huruf dengan font-family, ukuran, dan tinggi baris.",
        objectives: [
          "Menulis warna dalam format hex dan rgb",
          "Mengatur font, ukuran, dan ketebalan huruf",
          "Memilih kombinasi warna yang nyaman dibaca",
        ],
        minutes: 12,
      },
      {
        id: "box-model",
        title: "Box Model",
        description:
          "Setiap elemen adalah kotak: content, padding, border, dan margin. Pahami cara ukurannya dihitung.",
        objectives: [
          "Menjelaskan empat lapisan box model",
          "Memakai box-sizing border-box",
          "Menghitung lebar total sebuah elemen",
        ],
        minutes: 12,
      },
      {
        id: "margin-dan-padding",
        title: "Margin dan Padding",
        description:
          "Beri jarak di luar elemen dengan margin dan jarak di dalam elemen dengan padding.",
        objectives: [
          "Membedakan margin dan padding",
          "Memakai shorthand margin dan padding",
          "Membuat jarak yang konsisten antar elemen",
        ],
        minutes: 10,
      },
      {
        id: "display",
        title: "Display",
        description:
          "Atur perilaku elemen dengan display block, inline, inline-block, dan none.",
        objectives: [
          "Membedakan block dan inline",
          "Menyembunyikan elemen dengan display none",
          "Memilih display yang tepat untuk layout",
        ],
        minutes: 10,
      },
      {
        id: "flexbox",
        title: "Flexbox",
        description:
          "Susun elemen dalam satu baris atau kolom dengan flexbox: arah, perataan, dan pembagian ruang.",
        objectives: [
          "Membuat flex container dan flex item",
          "Mengatur arah dan perataan dengan justify-content dan align-items",
          "Membuat layout baris dan kolom yang rapi",
        ],
        minutes: 18,
      },
      {
        id: "grid",
        title: "Grid",
        description:
          "Bangun layout dua dimensi dengan CSS Grid: kolom, baris, dan area.",
        objectives: [
          "Mendefinisikan kolom dan baris grid",
          "Menempatkan item pada grid",
          "Membuat layout kartu dan galeri",
        ],
        minutes: 18,
      },
      {
        id: "responsive-design",
        title: "Responsive Design",
        description:
          "Buat halaman yang nyaman di HP, tablet, dan desktop dengan media query dan unit fleksibel.",
        objectives: [
          "Menulis media query untuk ukuran layar berbeda",
          "Memakai unit relatif seperti persen dan rem",
          "Menguji layout pada lebar layar kecil",
        ],
        minutes: 16,
      },
      {
        id: "animasi-css",
        title: "Animasi CSS",
        description:
          "Tambahkan gerak yang halus dengan transition dan keyframes tanpa JavaScript.",
        objectives: [
          "Membuat transition pada hover",
          "Menulis keyframes untuk animasi berulang",
          "Memilih durasi dan easing yang nyaman",
        ],
        minutes: 14,
      },
    ],
  },
  {
    id: "javascript",
    title: "JavaScript",
    tagline: "Logika dan interaksi di balik halaman web.",
    description:
      "Pelajari bahasa yang membuat web hidup: variabel, kondisi, loop, fungsi, array, object, DOM, event, dan async.",
    level: "Pemula",
    file: "script.js",
    starter: ["const nama = \"Iksan\";", "console.log(\"Halo, \" + nama);"],
    lessons: [
      {
        id: "pengenalan-javascript",
        title: "Pengenalan JavaScript",
        description:
          "Apa itu JavaScript, di mana ia berjalan, dan bagaimana ia mengubah halaman web yang statis menjadi interaktif.",
        objectives: [
          "Menjelaskan peran JavaScript di browser",
          "Menjalankan kode JavaScript pertama",
          "Membedakan JavaScript dan Java",
        ],
        minutes: 10,
      },
      {
        id: "variabel",
        title: "Variabel",
        description:
          "Simpan data dengan let, const, dan var. Ketahui kapan memakai masing-masing.",
        objectives: [
          "Mendeklarasikan variabel dengan let dan const",
          "Menamai variabel dengan jelas",
          "Menjelaskan perbedaan let, const, dan var",
        ],
        minutes: 12,
      },
      {
        id: "tipe-data",
        title: "Tipe Data",
        description:
          "Kenali tipe data dasar: string, number, boolean, null, undefined, dan symbol.",
        objectives: [
          "Menyebutkan tipe data primitif di JavaScript",
          "Memeriksa tipe data dengan typeof",
          "Mengubah tipe data dengan aman",
        ],
        minutes: 12,
      },
      {
        id: "operator",
        title: "Operator",
        description:
          "Hitung dan bandingkan nilai dengan operator aritmatika, perbandingan, dan logika.",
        objectives: [
          "Memakai operator aritmatika dan penugasan",
          "Membedakan sama dengan longgar dan ketat",
          "Menggabungkan kondisi dengan AND dan OR",
        ],
        minutes: 12,
      },
      {
        id: "kondisi",
        title: "Kondisi",
        description:
          "Buat program mengambil keputusan dengan if, else if, else, dan switch.",
        objectives: [
          "Menulis percabangan if dan else",
          "Memakai operator ternary untuk kondisi singkat",
          "Memilih antara if dan switch",
        ],
        minutes: 12,
      },
      {
        id: "loop",
        title: "Loop",
        description:
          "Ulangi pekerjaan dengan for, while, dan for of tanpa menulis kode yang sama berkali-kali.",
        objectives: [
          "Menulis loop for dan while",
          "Menghentikan loop dengan break dan continue",
          "Memilih loop yang tepat untuk tiap kasus",
        ],
        minutes: 14,
      },
      {
        id: "fungsi",
        title: "Fungsi",
        description:
          "Bungkus logika ke dalam fungsi yang bisa dipanggil berkali-kali dengan parameter dan return value.",
        objectives: [
          "Mendeklarasikan fungsi dan memanggilnya",
          "Memakai parameter dan return value",
          "Menjelaskan scope variabel di dalam fungsi",
        ],
        minutes: 14,
      },
      {
        id: "array",
        title: "Array",
        description:
          "Simpan banyak nilai dalam satu variabel dan olah dengan method seperti map, filter, dan push.",
        objectives: [
          "Membuat dan mengakses array",
          "Memakai push, pop, map, dan filter",
          "Melakukan loop pada isi array",
        ],
        minutes: 16,
      },
      {
        id: "object",
        title: "Object",
        description:
          "Kelompokkan data yang saling berhubungan ke dalam object dengan properti dan method.",
        objectives: [
          "Membuat object dengan properti",
          "Mengakses dan mengubah properti object",
          "Memakai object di dalam array dan sebaliknya",
        ],
        minutes: 14,
      },
      {
        id: "manipulasi-dom",
        title: "Manipulasi DOM",
        description:
          "Ubah isi dan tampilan halaman dari JavaScript dengan memilih elemen dan mengubahnya.",
        objectives: [
          "Memilih elemen dengan querySelector",
          "Mengubah teks dan atribut elemen",
          "Menambah dan menghapus elemen dari halaman",
        ],
        minutes: 16,
      },
      {
        id: "event",
        title: "Event",
        description:
          "Tanggapi aksi pengguna: klik, ketik, dan kirim form dengan event listener.",
        objectives: [
          "Menambahkan event listener pada elemen",
          "Menangani klik dan input pengguna",
          "Mencegah perilaku bawaan form saat submit",
        ],
        minutes: 14,
      },
      {
        id: "async-javascript",
        title: "Asynchronous JavaScript",
        description:
          "Kerjakan hal yang butuh waktu, seperti mengambil data dari internet, tanpa membekukan halaman.",
        objectives: [
          "Menjelaskan kenapa JavaScript butuh async",
          "Memakai promise dan async await",
          "Mengambil data dengan fetch",
        ],
        minutes: 18,
      },
    ],
  },
];

export type Project = {
  id: string;
  title: string;
  description: string;
  skills: string[];
  milestones: number;
  minutes: number;
};

export const PROJECTS: Project[] = [
  {
    id: "profil-pribadi",
    title: "Website Profil Pribadi",
    description:
      "Bangun halaman profil diri sendiri dengan foto, bio singkat, dan daftar keahlian. Proyek pertama untuk mempraktikkan struktur HTML dan penataan dasar CSS.",
    skills: ["HTML", "CSS"],
    milestones: 4,
    minutes: 60,
  },
  {
    id: "landing-page",
    title: "Landing Page Responsif",
    description:
      "Buat landing page produk yang rapi di HP dan desktop: hero, fitur, testimoni, dan ajakan bertindak.",
    skills: ["HTML", "CSS", "Flexbox", "Grid"],
    milestones: 5,
    minutes: 120,
  },
  {
    id: "kalkulator",
    title: "Kalkulator",
    description:
      "Bangun kalkulator yang benar-benar bisa menghitung: tombol angka, operator, dan layar hasil dengan JavaScript.",
    skills: ["HTML", "CSS", "JavaScript", "DOM"],
    milestones: 5,
    minutes: 90,
  },
  {
    id: "todo-list",
    title: "To-do List",
    description:
      "Aplikasi daftar tugas dengan tambah, centang selesai, dan hapus. Data tersimpan di browser sehingga tidak hilang saat refresh.",
    skills: ["JavaScript", "DOM", "Event", "localStorage"],
    milestones: 6,
    minutes: 120,
  },
  {
    id: "jam-digital",
    title: "Jam Digital",
    description:
      "Tampilkan jam yang bergerak setiap detik lengkap dengan tanggal. Latihan memakai Date dan interval di JavaScript.",
    skills: ["JavaScript", "DOM", "Date"],
    milestones: 3,
    minutes: 45,
  },
  {
    id: "expense-tracker",
    title: "Expense Tracker",
    description:
      "Catat pemasukan dan pengeluaran, lihat total saldo, dan tampilkan riwayat transaksi dalam tabel yang rapi.",
    skills: ["JavaScript", "Array", "DOM", "Form"],
    milestones: 6,
    minutes: 150,
  },
  {
    id: "weather-dashboard",
    title: "Weather Dashboard",
    description:
      "Tampilkan cuaca kota pilihan dengan data dari API publik. Latihan fetch, async await, dan menampilkan data dinamis.",
    skills: ["JavaScript", "Async", "Fetch API", "CSS"],
    milestones: 6,
    minutes: 180,
  },
  {
    id: "portfolio",
    title: "Website Portfolio Pribadi",
    description:
      "Rangkum semua yang sudah dipelajari ke dalam satu website portfolio: profil, proyek, dan kontak.",
    skills: ["HTML", "CSS", "JavaScript", "Responsive"],
    milestones: 7,
    minutes: 240,
  },
];

export function getPath(pathId: string): Path | undefined {
  return PATHS.find((p) => p.id === pathId);
}

export function getLesson(
  pathId: string,
  lessonId: string,
): { path: Path; lesson: Lesson } | undefined {
  const path = getPath(pathId);
  if (!path) return undefined;
  const lesson = path.lessons.find((l) => l.id === lessonId);
  if (!lesson) return undefined;
  return { path, lesson };
}

export function totalLessons(): number {
  return PATHS.reduce((sum, p) => sum + p.lessons.length, 0);
}

export function totalMinutes(): number {
  return PATHS.reduce(
    (sum, p) => sum + p.lessons.reduce((s, l) => s + l.minutes, 0),
    0,
  );
}

export function nextLessonAfter(
  pathId: string,
  lessonId: string,
): { path: Path; lesson: Lesson } | undefined {
  const path = getPath(pathId);
  if (!path) return undefined;
  const idx = path.lessons.findIndex((l) => l.id === lessonId);
  if (idx === -1) return undefined;
  if (idx + 1 < path.lessons.length) {
    return { path, lesson: path.lessons[idx + 1] };
  }
  const pathIdx = PATHS.findIndex((p) => p.id === pathId);
  const nextPath = PATHS[pathIdx + 1];
  if (nextPath) return { path: nextPath, lesson: nextPath.lessons[0] };
  return undefined;
}

export function prevLessonBefore(
  pathId: string,
  lessonId: string,
): { path: Path; lesson: Lesson } | undefined {
  const path = getPath(pathId);
  if (!path) return undefined;
  const idx = path.lessons.findIndex((l) => l.id === lessonId);
  if (idx === -1) return undefined;
  if (idx > 0) {
    return { path, lesson: path.lessons[idx - 1] };
  }
  const pathIdx = PATHS.findIndex((p) => p.id === pathId);
  const prevPath = PATHS[pathIdx - 1];
  if (prevPath) {
    return { path: prevPath, lesson: prevPath.lessons[prevPath.lessons.length - 1] };
  }
  return undefined;
}

export function firstLesson(): { path: Path; lesson: Lesson } {
  return { path: PATHS[0], lesson: PATHS[0].lessons[0] };
}
