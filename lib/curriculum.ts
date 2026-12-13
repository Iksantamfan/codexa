/** Bahasa yang dipakai contoh dan latihan pelajaran. */
export type LessonLanguage = "html" | "css" | "javascript";

export type LessonBodySection = {
  heading: string;
  paragraphs: string[];
};

export type LessonExample = {
  language: LessonLanguage;
  code: string;
  note?: string;
};

export type LessonCheck = {
  label: string;
  kind: "code" | "text";
  needle: string;
};

export type LessonExercise = {
  language: LessonLanguage;
  instructions: string;
  starterCode: string;
  expectedOutput: string;
  hints: string[];
  checks: LessonCheck[];
};

/** Latihan tap: "order" menyusun blok ke urutan benar, "blank"
 * mengisi bagian kosong dengan memilih salah satu opsi. */
export type TapExercise =
  | {
      kind: "order";
      prompt: string;
      blocks: string[];
    }
  | {
      kind: "blank";
      prompt: string;
      code: string;
      options: string[];
      answer: number;
    };

export type QuizQuestion = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

/**
 * Tebak hasil sebelum jalan: tebak hasil kode contoh, lalu jalankan
 * contoh dan bandingkan. Hanya ada di pelajaran yang hasilnya jelas.
 * Untuk JavaScript, options berisi output console persis (satu opsi
 * per kemungkinan hasil); untuk HTML/CSS berisi deskripsi tampilan.
 */
export type LessonPrediction = {
  prompt: string;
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
  tapExercise?: TapExercise;
  prediction?: LessonPrediction;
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
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di halaman?",
          "options": [
            "Judul besar Halo, Codexa, lalu dua paragraf",
            "Hanya satu paragraf",
            "Judul kecil dan satu paragraf",
            "Tidak ada yang tampil"
          ],
          "answer": 0,
          "explanation": "h1 tampil paling besar sebagai judul, lalu dua p tampil sebagai paragraf biasa."
        },
        exercise: {
          language: "html",
          instructions:
            "Di editor, buat judul besar bertuliskan Halo, Codexa dan satu paragraf yang menjelaskan siapa kamu dalam satu kalimat.",
          starterCode: "<!-- Tulis kodemu di sini -->\n",
          expectedOutput:
            "Halaman menampilkan judul besar Halo, Codexa dan satu paragraf di bawahnya.",
          hints: ["Judul besar memakai satu tag, paragraf memakai tag lain. Keduanya sudah dibahas di materi di atas.", "Judulnya pakai h1 berisi Halo, Codexa, paragrafnya pakai p berisi satu kalimat tentang dirimu."],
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
        tapExercise: {
          kind: "order",
          prompt: "Susun bagian utama dokumen HTML dari atas ke bawah.",
          blocks: ["<!DOCTYPE html>", "<html>", "<head>", "<body>", "</html>"],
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
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di halaman?",
          "options": [
            "Judul Halo, Codexa dan paragraf Ini isi halamanku",
            "Teks Belajar HTML tampil besar di halaman",
            "Hanya paragraf yang tampil",
            "Tidak ada yang tampil karena kodenya salah"
          ],
          "answer": 0,
          "explanation": "Yang di dalam body yang tampil: h1 dan p. Isi title hanya tampil di tab browser, bukan di halaman."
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
          hints: ["Kerangka dokumen punya bagian head untuk title dan body untuk konten yang tampil.", "Isi title dengan Belajar HTML, lalu di dalam body tulis h1 bertuliskan Halaman Pertamaku."],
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
        tapExercise: {
          kind: "blank",
          prompt: "Judul halaman yang tampil di tab browser ditulis di dalam tag apa?",
          code: "<head>\n  <____>Belajar HTML</____>\n</head>",
          options: ["title", "h1", "head", "meta"],
          answer: 0,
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
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di halaman?",
          "options": [
            "Tautan Lanjut Belajar dan ikon kecil",
            "Hanya tautan, gambar tidak tampil",
            "Hanya gambar, tautan tidak tampil",
            "Tautan menuju /daftar"
          ],
          "answer": 0,
          "explanation": "a menampilkan teks yang bisa diklik, img menampilkan ikon situs."
        },
        exercise: {
          language: "html",
          instructions:
            "Buat sebuah link ke /learn dengan teks Lanjut Belajar dan sebuah gambar dengan atribut alt yang menjelaskan isi gambar.",
          starterCode: "<!-- Buat link dan gambar di sini -->\n",
          expectedOutput:
            "Halaman menampilkan link Lanjut Belajar dan sebuah gambar.",
          hints: ["Link dan gambar sama-sama butuh atribut untuk bekerja.", "Buat a dengan href ke /learn dan teks Lanjut Belajar, lalu img dengan alt yang menjelaskan isi gambar."],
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
        tapExercise: {
          kind: "blank",
          prompt: "Atribut apa yang menyimpan alamat tujuan sebuah link?",
          code: "<a ____=\"/learn\">Lanjut Belajar</a>",
          options: ["href", "src", "link", "to"],
          answer: 0,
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
        body: [
          {
            heading: "Heading memberi struktur pada halaman",
            paragraphs: [
              "Heading adalah judul pada tiap bagian halaman. HTML menyediakan enam level heading, dari h1 yang paling besar dan paling penting sampai h6 yang paling kecil.",
              "Heading bukan sekadar huruf besar. Heading memberi tahu pembaca dan mesin pencari bagian mana yang paling penting, bagian mana yang merupakan subbagian, dan bagaimana isi halaman tersusun.",
            ],
          },
          {
            heading: "Satu h1 untuk satu halaman",
            paragraphs: [
              "Aturan yang paling aman adalah memakai h1 hanya satu kali di setiap halaman, untuk judul utama halaman itu. Judul utama biasanya sama dengan topik halaman, misalnya nama artikel atau nama halaman.",
              "Setelah h1, pakai h2 untuk bagian besar, h3 untuk subbagian di dalam h2, dan seterusnya. Jangan melompat dari h1 langsung ke h4, karena lompatan itu merusak hierarki dan membingungkan pembaca layar.",
            ],
          },
          {
            heading: "Paragraf untuk teks biasa",
            paragraphs: [
              "Teks biasa ditulis di dalam tag p. Setiap paragraf menjadi satu blok teks yang terpisah dari paragraf lain, dengan jarak di atas dan di bawahnya.",
              "Pisahkan ide yang berbeda ke paragraf yang berbeda. Satu paragraf untuk satu ide membuat teks lebih mudah dibaca, terutama di layar HP yang sempit.",
            ],
          },
        ],
        example: {
          language: "html",
          code: `<h1>Belajar HTML</h1>
<p>HTML adalah bahasa markup untuk menyusun struktur halaman web.</p>
<h2>Kenapa belajar HTML</h2>
<p>Karena hampir semua website memakai HTML sebagai fondasinya.</p>`,
          note: "Perhatikan urutannya: h1 untuk judul utama, lalu h2 untuk bagian di bawahnya. Teks biasa selalu berada di dalam paragraf.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di halaman?",
          "options": [
            "Judul besar Belajar HTML, paragraf, lalu subjudul Kenapa belajar HTML",
            "Dua judul besar yang sama",
            "Semua teks tampil dengan ukuran sama",
            "Hanya judul yang tampil"
          ],
          "answer": 0,
          "explanation": "h1 paling besar untuk judul utama, h2 lebih kecil untuk bagian, p untuk teks biasa."
        },
        exercise: {
          language: "html",
          instructions:
            "Buat halaman kecil tentang dirimu: satu h1 bertuliskan Tentang Saya, satu h2 bertuliskan Hobi Saya, dan satu paragraf yang menjelaskan hobimu dalam satu atau dua kalimat.",
          starterCode: "<!-- Tulis kodemu di sini -->\n",
          expectedOutput:
            "Halaman menampilkan judul Tentang Saya, subjudul Hobi Saya, dan satu paragraf tentang hobimu.",
          hints: ["Judul besar dan subjudul memakai level heading yang berbeda.", "h1 berisi Tentang Saya, h2 berisi Hobi Saya, lalu p berisi satu atau dua kalimat tentang hobimu."],
          checks: [
            { label: "Ada tag h1 di kodemu", kind: "code", needle: "<h1>" },
            {
              label: "Judul berisi teks Tentang Saya",
              kind: "text",
              needle: "Tentang Saya",
            },
            { label: "Ada tag h2 di kodemu", kind: "code", needle: "<h2>" },
          ],
        },
        tapExercise: {
          kind: "order",
          prompt: "Susun heading dari yang paling besar ke paling kecil.",
          blocks: ["<h1>", "<h2>", "<h3>", "<h4>"],
        },
        quiz: [
          {
            question: "Berapa kali sebaiknya tag h1 dipakai dalam satu halaman?",
            options: [
              "Satu kali, untuk judul utama",
              "Sebanyak mungkin",
              "Tidak pernah",
              "Minimal sepuluh kali",
            ],
            answer: 0,
            explanation:
              "h1 dipakai satu kali untuk judul utama halaman, karena h1 menandai topik paling penting.",
          },
          {
            question: "Tag mana yang dipakai untuk subbagian di bawah h1?",
            options: ["<p>", "<h2>", "<title>", "<footer>"],
            answer: 1,
            explanation:
              "h2 adalah heading level kedua, dipakai untuk bagian besar di bawah judul utama h1.",
          },
          {
            question: "Apa fungsi tag p?",
            options: [
              "Menampilkan teks sebagai satu blok paragraf",
              "Membuat judul besar",
              "Membuat link",
              "Menampilkan gambar",
            ],
            answer: 0,
            explanation:
              "Tag p membungkus teks biasa menjadi satu blok paragraf yang terpisah dari paragraf lain.",
          },
        ],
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
        body: [
          {
            heading: "Link menghubungkan halaman",
            paragraphs: [
              "Tag a membuat teks atau gambar menjadi link yang bisa diklik. Atribut href berisi alamat tujuan link itu, misalnya alamat halaman lain di website yang sama atau alamat website lain.",
              "Link adalah yang membuat web menjadi web. Tanpa link, setiap halaman berdiri sendiri dan pengunjung tidak bisa berpindah dari satu halaman ke halaman lain.",
            ],
          },
          {
            heading: "Link ke bagian halaman yang sama",
            paragraphs: [
              "Link tidak selalu pindah halaman. Dengan href yang diawali tanda pagar, link bisa melompat ke bagian tertentu di halaman yang sama, misalnya dari daftar isi ke bab yang dituju.",
              "Caranya, beri id pada elemen tujuan, lalu buat link dengan href berisi pagar dan nama id itu. Contohnya, link ke bagian kontak memakai href dengan nilai pagar kontak, dan elemen tujuannya memakai id kontak.",
            ],
          },
          {
            heading: "Gambar dengan tag img",
            paragraphs: [
              "Tag img menampilkan gambar di halaman. Atribut src berisi alamat file gambar, dan atribut alt berisi teks pengganti yang menjelaskan isi gambar.",
              "Teks alt dibaca oleh pembaca layar untuk pengguna tunanetra, dan tampil bila gambar gagal dimuat. Tulis alt yang benar-benar menjelaskan gambar, bukan sekadar nama file.",
            ],
          },
        ],
        example: {
          language: "html",
          code: `<p>Pelajari HTML di <a href="/learn">halaman belajar Codexa</a>.</p>
<img src="/favicon.ico" alt="Ikon Codexa">`,
          note: "Link di atas memakai alamat relatif /learn, dan gambar memakai ikon situs ini sendiri. Teks alt menjelaskan isi gambar, bukan nama filenya.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di halaman?",
          "options": [
            "Paragraf dengan tautan halaman belajar Codexa dan ikon kecil",
            "Paragraf biasa tanpa tautan",
            "Hanya ikon yang tampil",
            "Tautan menuju halaman luar"
          ],
          "answer": 0,
          "explanation": "Teks di dalam a bisa diklik menuju /learn, dan img menampilkan ikon situs."
        },
        exercise: {
          language: "html",
          instructions:
            "Buat sebuah paragraf yang berisi link ke /learn dengan teks Kunjungi Codexa, lalu tambahkan sebuah gambar dengan atribut alt yang menjelaskan isi gambar.",
          starterCode: "<!-- Buat link dan gambar di sini -->\n",
          expectedOutput:
            "Halaman menampilkan paragraf berisi link Kunjungi Codexa dan sebuah gambar.",
          hints: ["Link bisa ditaruh di dalam paragraf, gambar ditulis sebagai tag sendiri.", "Di dalam p tulis a dengan href ke /learn dan teks Kunjungi Codexa, lalu tambahkan img dengan alt."],
          checks: [
            {
              label: "Ada tag link dengan href",
              kind: "code",
              needle: "<a href=",
            },
            {
              label: "Link berisi teks Kunjungi Codexa",
              kind: "text",
              needle: "Kunjungi Codexa",
            },
            {
              label: "Ada atribut alt pada gambar",
              kind: "code",
              needle: "alt=",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Atribut apa yang menjelaskan isi gambar untuk pembaca layar?",
          code: "<img src=\"kucing.jpg\" ____=\"Seekor kucing\">",
          options: ["alt", "title", "caption", "text"],
          answer: 0,
        },
        quiz: [
          {
            question: "Atribut apa yang menentukan tujuan sebuah link?",
            options: ["href", "src", "alt", "title"],
            answer: 0,
            explanation:
              "Atribut href pada tag a berisi alamat tujuan link.",
          },
          {
            question: "Bagaimana cara membuat link ke bagian tertentu di halaman yang sama?",
            options: [
              "href diawali tanda pagar lalu nama id tujuan",
              "href berisi nama file gambar",
              "Memakai tag img",
              "Memakai tag h1",
            ],
            answer: 0,
            explanation:
              "Link dengan href berisi pagar dan nama id melompat ke elemen dengan id itu di halaman yang sama.",
          },
          {
            question: "Apa fungsi atribut alt pada gambar?",
            options: [
              "Menjadi teks pengganti bila gambar gagal dimuat dan dibaca pembaca layar",
              "Menentukan ukuran gambar",
              "Mengubah warna gambar",
              "Membuat gambar bisa diklik",
            ],
            answer: 0,
            explanation:
              "Alt menjelaskan isi gambar saat gambar tidak tampil dan dibaca oleh pembaca layar.",
          },
        ],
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
        body: [
          {
            heading: "Dua jenis list dasar",
            paragraphs: [
              "HTML punya dua jenis list dasar. Ordered list memakai tag ol dan menampilkan item dengan nomor urut. Unordered list memakai tag ul dan menampilkan item dengan bullet atau titik.",
              "Keduanya memakai tag li untuk tiap item. Pilih ol kalau urutan item penting, misalnya langkah resep. Pilih ul kalau urutan tidak penting, misalnya daftar belanja.",
            ],
          },
          {
            heading: "List bersarang",
            paragraphs: [
              "Sebuah list bisa berisi list lain di dalamnya. List yang bersarang ditulis di dalam tag li, sehingga item itu punya subitem sendiri.",
              "List bersarang berguna untuk menu, daftar isi, atau pengelompokan. Jangan bersarang terlalu dalam, karena list yang terlalu dalam sulit dibaca.",
            ],
          },
          {
            heading: "Daftar definisi",
            paragraphs: [
              "Selain ol dan ul, ada daftar definisi dengan tag dl. Di dalamnya ada dt untuk istilah dan dd untuk penjelasan istilah itu.",
              "Daftar definisi cocok untuk glosarium atau daftar istilah. Pakai dl saat tiap item adalah pasangan istilah dan penjelasannya, bukan sekadar daftar biasa.",
            ],
          },
        ],
        example: {
          language: "html",
          code: `<h2>Belanja Mingguan</h2>
<ul>
  <li>Beras</li>
  <li>Telur</li>
  <li>Sayur</li>
</ul>
<h2>Langkah Membuat Teh</h2>
<ol>
  <li>Rebus air</li>
  <li>Masukkan teh</li>
  <li>Tuang ke gelas</li>
</ol>`,
          note: "Perhatikan perbedaannya: ul memakai bullet karena urutannya tidak penting, sedangkan ol memakai nomor karena langkahnya harus berurutan.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di halaman?",
          "options": [
            "Daftar belanja dengan bullet dan langkah membuat teh bernomor",
            "Dua daftar bernomor",
            "Dua daftar dengan bullet",
            "Satu daftar berisi 6 item"
          ],
          "answer": 0,
          "explanation": "ul memakai bullet karena urutan tidak penting, ol memakai nomor karena langkah harus berurutan."
        },
        exercise: {
          language: "html",
          instructions:
            "Buat unordered list berisi tiga buah favoritmu: Apel, Mangga, dan Pisang. Di bawahnya, buat ordered list berisi dua langkah sederhana untuk memakan buah itu.",
          starterCode: "<!-- Buat list di sini -->\n",
          expectedOutput:
            "Halaman menampilkan daftar buah dengan bullet dan daftar langkah dengan nomor.",
          hints: ["Daftar tidak berurutan dan daftar berurutan memakai tag pembungkus yang berbeda.", "ul berisi tiga li: Apel, Mangga, Pisang. Di bawahnya ol berisi dua li langkah memakan buah."],
          checks: [
            {
              label: "Ada unordered list di kodemu",
              kind: "code",
              needle: "<ul>",
            },
            {
              label: "Ada ordered list di kodemu",
              kind: "code",
              needle: "<ol>",
            },
            {
              label: "Daftar berisi buah Mangga",
              kind: "text",
              needle: "Mangga",
            },
          ],
        },
        tapExercise: {
          kind: "order",
          prompt: "Susun list buah yang benar.",
          blocks: ["<ul>", "<li>Apel</li>", "<li>Jeruk</li>", "</ul>"],
        },
        quiz: [
          {
            question: "Tag mana yang membuat daftar dengan nomor urut?",
            options: ["<ol>", "<ul>", "<dl>", "<li>"],
            answer: 0,
            explanation:
              "ol adalah ordered list, itemnya ditampilkan dengan nomor urut.",
          },
          {
            question: "Tag apa yang dipakai untuk tiap item di dalam list?",
            options: ["<li>", "<dt>", "<tr>", "<p>"],
            answer: 0,
            explanation:
              "Setiap item di dalam ol atau ul ditulis dengan tag li.",
          },
          {
            question: "Kapan sebaiknya memakai unordered list?",
            options: [
              "Saat urutan item tidak penting",
              "Saat item harus bernomor",
              "Saat menulis judul halaman",
              "Saat membuat tabel",
            ],
            answer: 0,
            explanation:
              "ul memakai bullet dan cocok untuk daftar yang urutannya tidak penting, seperti daftar belanja.",
          },
        ],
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
        body: [
          {
            heading: "Tabel untuk data, bukan untuk layout",
            paragraphs: [
              "Tag table dipakai untuk menampilkan data yang berbentuk baris dan kolom, misalnya jadwal pelajaran atau daftar harga. Tabel bukan alat untuk mengatur layout halaman, karena itu tugas CSS.",
              "Sebuah tabel disusun dari baris tr, sel header th, dan sel data td. Setiap baris berisi sel-sel yang sejajar dengan kolomnya.",
            ],
          },
          {
            heading: "Header dan struktur tabel",
            paragraphs: [
              "Sel header memakai tag th dan biasanya tampil tebal dan rata tengah. Sel header menjelaskan isi kolom di bawahnya, misalnya Nama atau Nilai.",
              "Untuk tabel yang lebih rapi, kelompokkan baris ke dalam thead untuk baris header, tbody untuk isi data, dan tfoot untuk baris penutup seperti total. Pembagian ini membantu browser dan pembaca layar memahami tabel.",
            ],
          },
          {
            heading: "Menggabungkan sel",
            paragraphs: [
              "Kadang satu sel perlu membentang ke beberapa kolom atau baris. Atribut colspan menggabungkan sel ke samping, sedangkan rowspan menggabungkan sel ke bawah.",
              "Contohnya, sel judul tabel bisa memakai colspan 3 supaya membentang selebar tiga kolom. Pakai penggabungan sel hanya bila datanya memang butuh, supaya tabel tetap mudah dibaca.",
            ],
          },
        ],
        example: {
          language: "html",
          code: `<table>
  <caption>Jadwal Belajar</caption>
  <thead>
    <tr>
      <th>Hari</th>
      <th>Materi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Senin</td>
      <td>HTML</td>
    </tr>
    <tr>
      <td>Selasa</td>
      <td>CSS</td>
    </tr>
  </tbody>
</table>`,
          note: "Caption memberi judul pada tabel, thead berisi baris header, dan tbody berisi data. Perhatikan th untuk header dan td untuk data.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di halaman?",
          "options": [
            "Tabel Jadwal Belajar dengan kolom Hari dan Materi",
            "Tabel tanpa judul dan tanpa header",
            "Hanya dua baris teks biasa",
            "Tabel dengan tiga kolom"
          ],
          "answer": 0,
          "explanation": "caption jadi judul tabel, th jadi header kolom, td jadi isi data."
        },
        exercise: {
          language: "html",
          instructions:
            "Buat tabel jadwal belajar dengan dua kolom, Hari dan Materi. Isi baris pertama dengan Senin dan HTML, lalu baris kedua dengan Selasa dan CSS.",
          starterCode: "<!-- Buat tabel di sini -->\n",
          expectedOutput:
            "Halaman menampilkan tabel jadwal dengan kolom Hari dan Materi serta dua baris data.",
          hints: ["Tabel disusun dari baris, tiap baris berisi sel. Baris pertama biasanya sel header.", "Buat table dengan th Hari dan Materi, lalu dua baris tr berisi Senin, HTML dan Selasa, CSS."],
          checks: [
            {
              label: "Ada tag table di kodemu",
              kind: "code",
              needle: "<table>",
            },
            {
              label: "Ada sel header di tabel",
              kind: "code",
              needle: "<th>",
            },
            {
              label: "Tabel berisi hari Senin",
              kind: "text",
              needle: "Senin",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Tag pembungkus seluruh tabel adalah?",
          code: "<____>\n  <tr><td>Senin</td></tr>\n</____>",
          options: ["table", "tr", "td", "th"],
          answer: 0,
        },
        quiz: [
          {
            question: "Tag mana yang membuat sel header di tabel?",
            options: ["<th>", "<td>", "<tr>", "<caption>"],
            answer: 0,
            explanation:
              "th adalah sel header, isinya menjelaskan kolom dan biasanya tampil tebal.",
          },
          {
            question: "Apa fungsi atribut colspan?",
            options: [
              "Menggabungkan satu sel ke beberapa kolom",
              "Menggabungkan satu sel ke beberapa baris",
              "Membuat tabel baru",
              "Menghapus sebuah kolom",
            ],
            answer: 0,
            explanation:
              "colspan membuat satu sel membentang ke beberapa kolom.",
          },
          {
            question: "Untuk apa tabel sebaiknya dipakai?",
            options: [
              "Menampilkan data berbentuk baris dan kolom",
              "Mengatur layout seluruh halaman",
              "Menampilkan satu gambar besar",
              "Membuat link ke halaman lain",
            ],
            answer: 0,
            explanation:
              "Tabel dibuat untuk data tabular, sedangkan layout halaman diatur dengan CSS.",
          },
        ],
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
        body: [
          {
            heading: "Form menerima input pengguna",
            paragraphs: [
              "Tag form membungkus semua elemen input di halaman, misalnya kolom nama, pilihan, dan tombol kirim. Tanpa form, input tidak punya tujuan pengiriman yang jelas.",
              "Atribut action pada form berisi alamat tujuan data dikirim, sedangkan atribut method menentukan cara pengirimannya, misalnya get atau post. Di tahap belajar ini, yang penting kamu paham peran keduanya.",
            ],
          },
          {
            heading: "Label dan input selalu berpasangan",
            paragraphs: [
              "Setiap input sebaiknya punya label yang terhubung dengannya. Atribut for pada label harus sama dengan id pada input, supaya mengklik label ikut mengaktifkan inputnya.",
              "Pasangan label dan input membuat form mudah dipakai semua orang, termasuk pengguna pembaca layar. Input tanpa label sering membingungkan, karena pengunjung tidak tahu data apa yang diminta.",
            ],
          },
          {
            heading: "Pilih tipe input yang tepat",
            paragraphs: [
              "Tag input punya atribut type yang menentukan jenis datanya. Misalnya type text untuk nama, type email untuk alamat email, dan type password untuk kata sandi.",
              "Tipe yang tepat memberi keuntungan gratis dari browser. Input email akan dicek formatnya, dan di HP akan memunculkan keyboard yang sesuai, misalnya keyboard dengan tombol @ untuk email.",
            ],
          },
        ],
        example: {
          language: "html",
          code: `<form action="/daftar" method="post">
  <label for="nama">Nama</label>
  <input type="text" id="nama" name="nama">
  <label for="email">Email</label>
  <input type="email" id="email" name="email">
  <button type="submit">Daftar</button>
</form>`,
          note: "Perhatikan pasangan label dan input: for pada label sama dengan id pada input. Atribut name memberi nama pada tiap data yang dikirim.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di halaman?",
          "options": [
            "Form dengan dua isian Nama dan Email plus tombol Daftar",
            "Hanya tombol Daftar",
            "Form dengan satu isian saja",
            "Form langsung mengirim tanpa tombol"
          ],
          "answer": 0,
          "explanation": "label menjelaskan tiap isian, input tempat mengetik, button mengirim form."
        },
        exercise: {
          language: "html",
          instructions:
            "Buat form pendaftaran dengan action /daftar. Di dalamnya, buat label Nama yang terhubung ke input teks, label Email yang terhubung ke input email, dan tombol Daftar.",
          starterCode: "<!-- Buat form di sini -->\n",
          expectedOutput:
            "Halaman menampilkan form pendaftaran dengan dua kolom input dan tombol Daftar.",
          hints: ["Form membungkus semua isian, tiap label terhubung ke input lewat atribut for dan id.", "Buat form dengan action /daftar, label Nama dan Email yang terhubung ke input, lalu button Daftar."],
          checks: [
            {
              label: "Ada tag form di kodemu",
              kind: "code",
              needle: "<form",
            },
            {
              label: "Ada input dengan atribut type",
              kind: "code",
              needle: "type=",
            },
            {
              label: "Ada tombol di dalam form",
              kind: "code",
              needle: "<button",
            },
          ],
        },
        tapExercise: {
          kind: "order",
          prompt: "Susun form login dari atas ke bawah.",
          blocks: ["<form>", "<input type=\"text\">", "<input type=\"password\">", "<button>Masuk</button>", "</form>"],
        },
        quiz: [
          {
            question: "Atribut apa yang menghubungkan label dengan input?",
            options: [
              "for pada label harus sama dengan id pada input",
              "src pada label",
              "href pada input",
              "alt pada label",
            ],
            answer: 0,
            explanation:
              "Label terhubung ke input bila nilai for-nya sama dengan id input.",
          },
          {
            question: "Tipe input apa yang tepat untuk alamat email?",
            options: ["email", "text", "password", "number"],
            answer: 0,
            explanation:
              "type email membuat browser memeriksa format email dan menampilkan keyboard yang sesuai di HP.",
          },
          {
            question: "Apa fungsi atribut action pada form?",
            options: [
              "Menentukan alamat tujuan data dikirim",
              "Menentukan warna tombol",
              "Menentukan ukuran kolom input",
              "Menentukan judul halaman",
            ],
            answer: 0,
            explanation:
              "Action berisi alamat tujuan pengiriman data form.",
          },
        ],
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
        body: [
          {
            heading: "HTML semantik memberi makna",
            paragraphs: [
              "HTML semantik berarti memakai tag yang menjelaskan peran kontennya, bukan sekadar tag umum seperti div. Contohnya header untuk kepala halaman, nav untuk navigasi, dan footer untuk kaki halaman.",
              "Manusia dan mesin sama-sama terbantu. Pembaca melihat struktur yang jelas, mesin pencari memahami isi halaman, dan pembaca layar bisa melompat langsung ke bagian yang dicari pengguna.",
            ],
          },
          {
            heading: "Elemen semantik yang paling sering dipakai",
            paragraphs: [
              "Ada beberapa elemen semantik yang hampir selalu ada di halaman. Header berisi judul dan pengantar, nav berisi link navigasi, main berisi konten utama, dan footer berisi penutup seperti hak cipta.",
              "Di dalam main, section membagi konten menjadi beberapa bagian bertema, sedangkan article membungkus konten yang bisa berdiri sendiri, misalnya satu artikel blog atau satu kartu berita.",
            ],
          },
          {
            heading: "Susun layout dengan makna",
            paragraphs: [
              "Satu halaman hanya punya satu main, karena konten utama hanya ada satu. Header dan footer boleh muncul lebih dari satu kali, misalnya satu untuk halaman dan satu untuk tiap article.",
              "Mulailah dari kerangka besar dulu: header, nav, main, lalu footer. Setelah kerangkanya benar, isi tiap bagian dengan section dan article. Kerangka yang bermakna membuat halamanmu mudah dirawat saat proyek membesar.",
            ],
          },
        ],
        example: {
          language: "html",
          code: `<header>
  <h1>Blog Codexa</h1>
  <nav>
    <a href="/learn">Belajar</a>
  </nav>
</header>
<main>
  <article>
    <h2>Belajar HTML Itu Menyenangkan</h2>
    <p>HTML adalah langkah pertama menjadi web developer.</p>
  </article>
</main>
<footer>
  <p>Blog Codexa 2026</p>
</footer>`,
          note: "Perhatikan kerangkanya: header di atas, main di tengah berisi satu article, dan footer di bawah. Setiap tag menjelaskan peran bagiannya.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di halaman?",
          "options": [
            "Blog dengan header di atas, artikel di tengah, dan footer di bawah",
            "Semua teks tampil tanpa urutan",
            "Hanya judul blog yang tampil",
            "Navigasi tampil di bawah footer"
          ],
          "answer": 0,
          "explanation": "header di atas berisi judul dan nav, main berisi article, footer paling bawah."
        },
        exercise: {
          language: "html",
          instructions:
            "Susun kerangka halaman blog: header berisi h1 bertuliskan Blog Saya, nav berisi link ke /learn, main berisi satu article dengan h2, dan footer berisi teks Blog Saya 2026.",
          starterCode: "<!-- Susun kerangka halaman di sini -->\n",
          expectedOutput:
            "Halaman menampilkan kerangka blog dengan header, navigasi, konten utama, dan footer.",
          hints: ["Tag semantik menjelaskan peran tiap bagian halaman, bukan cuma tampilannya.", "header berisi h1 Blog Saya, nav berisi link ke /learn, main berisi article dengan h2, footer berisi teks Blog Saya 2026."],
          checks: [
            {
              label: "Ada tag header di kodemu",
              kind: "code",
              needle: "<header>",
            },
            {
              label: "Ada tag main di kodemu",
              kind: "code",
              needle: "<main>",
            },
            {
              label: "Ada tag footer di kodemu",
              kind: "code",
              needle: "<footer>",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Bagian navigasi sebaiknya memakai tag semantic apa?",
          code: "<____>\n  <a href=\"/\">Beranda</a>\n</____>",
          options: ["nav", "div", "span", "section"],
          answer: 0,
        },
        quiz: [
          {
            question: "Apa manfaat utama HTML semantik?",
            options: [
              "Halaman mudah dibaca manusia, mesin pencari, dan pembaca layar",
              "Halaman menjadi lebih berwarna",
              "Halaman memuat gambar lebih cepat",
              "Halaman tidak butuh CSS lagi",
            ],
            answer: 0,
            explanation:
              "Tag semantik menjelaskan peran konten sehingga mudah dipahami manusia, mesin pencari, dan pembaca layar.",
          },
          {
            question: "Elemen mana yang berisi konten utama halaman?",
            options: ["<main>", "<header>", "<footer>", "<nav>"],
            answer: 0,
            explanation:
              "main membungkus konten utama halaman dan hanya ada satu di setiap halaman.",
          },
          {
            question: "Elemen mana yang tepat untuk satu artikel blog yang bisa berdiri sendiri?",
            options: ["<article>", "<div>", "<span>", "<aside>"],
            answer: 0,
            explanation:
              "article membungkus konten yang utuh dan bisa berdiri sendiri, seperti satu artikel blog.",
          },
        ],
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
        body: [
          {
            heading: "Apa itu CSS",
            paragraphs: [
              "CSS adalah bahasa untuk mengatur tampilan halaman web. Kalau HTML menyusun struktur, CSS yang menentukan warna, ukuran huruf, jarak, dan posisi setiap elemen.",
              "Nama CSS adalah singkatan dari Cascading Style Sheets. Kata cascading berarti aturan yang ditulis belakangan atau yang lebih spesifik bisa menimpa aturan sebelumnya, seperti air yang mengalir dari atas ke bawah.",
            ],
          },
          {
            heading: "Tiga cara memakai CSS",
            paragraphs: [
              "Cara pertama adalah inline, yaitu menulis gaya langsung di dalam tag HTML dengan atribut style. Cara ini cepat untuk satu elemen, tapi sulit dirawat kalau dipakai di banyak tempat.",
              "Cara kedua adalah internal, yaitu menulis CSS di dalam tag style pada bagian head dokumen. Cara ketiga adalah external, yaitu menulis CSS di file terpisah berekstensi .css lalu menghubungkannya dengan tag link. File external adalah cara yang paling rapi karena satu file CSS bisa dipakai banyak halaman.",
            ],
          },
          {
            heading: "Menghubungkan file CSS ke HTML",
            paragraphs: [
              "Untuk memakai file external, tambahkan tag link di dalam head dengan atribut rel bernilai stylesheet dan href berisi alamat file CSS. Browser lalu mengunduh file itu dan menerapkan semua aturannya ke halaman.",
              "Di Codexa, file style.css sudah terhubung otomatis ke contoh HTML. Kamu cukup menulis aturan CSS di editor, lalu tekan Jalankan untuk melihat hasilnya di preview.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `h1 {
  color: #6d28d9;
  font-size: 36px;
}

p {
  font-size: 18px;
  line-height: 1.6;
}`,
          note: "Aturan CSS selalu punya pola yang sama: selector, lalu properti dan nilai di dalam kurung kurawal. Di sini h1 dan p adalah selectornya.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Judul ungu besar 36px dan paragraf 18px dengan jarak baris lega",
            "Judul dan paragraf hitam ukuran sama",
            "Hanya judul yang berubah warna",
            "Paragraf ungu dan judul hitam"
          ],
          "answer": 0,
          "explanation": "h1 diberi warna ungu dan ukuran 36px, p diberi ukuran 18px dan line-height 1.6."
        },
        exercise: {
          language: "css",
          instructions:
            "Ubah warna judul h1 menjadi ungu dengan kode #6d28d9 dan atur ukuran huruf paragraf menjadi 18px.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput:
            "Judul tampil berwarna ungu dan paragraf tampil dengan huruf yang lebih besar.",
          hints: ["Warna dan ukuran huruf diatur lewat properti CSS di dalam selector.", "Selector h1 diisi color: #6d28d9; dan selector p diisi font-size: 18px."],
          checks: [
            { label: "Ada properti color di kodemu", kind: "code", needle: "color" },
            {
              label: "Ada properti font-size di kodemu",
              kind: "code",
              needle: "font-size",
            },
            {
              label: "Warna ungu #6d28d9 dipakai",
              kind: "code",
              needle: "#6d28d9",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Selector apa yang memilih semua paragraf?",
          code: "____ {\n  color: blue;\n}",
          options: ["p", "color", "blue", "text"],
          answer: 0,
        },
        quiz: [
          {
            question: "Apa peran utama CSS di dalam website?",
            options: [
              "Mengatur tampilan halaman, seperti warna dan ukuran huruf",
              "Menyimpan data ke database",
              "Menjalankan server web",
              "Membuat nama domain",
            ],
            answer: 0,
            explanation:
              "CSS mengatur tampilan: warna, huruf, jarak, dan posisi elemen di halaman.",
          },
          {
            question:
              "Cara mana yang paling rapi untuk memakai CSS di banyak halaman?",
            options: [
              "External stylesheet di file .css terpisah",
              "Inline style di setiap tag",
              "Menulis CSS di dalam atribut alt",
              "Menyalin CSS ke setiap paragraf",
            ],
            answer: 0,
            explanation:
              "Satu file external bisa dihubungkan ke banyak halaman, jadi perubahan cukup dilakukan sekali.",
          },
          {
            question:
              "Tag apa yang dipakai untuk menghubungkan file CSS external ke dokumen HTML?",
            options: ["link", "style", "script", "meta"],
            answer: 0,
            explanation:
              "Tag link dengan rel stylesheet menghubungkan file CSS external ke dokumen HTML.",
          },
        ],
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
        body: [
          {
            heading: "Selector elemen",
            paragraphs: [
              "Selector elemen memilih semua elemen dengan nama tag yang sama. Menulis h1 berarti semua judul h1 di halaman ikut tertata, dan menulis p berarti semua paragraf ikut tertata.",
              "Selector elemen cocok untuk gaya dasar yang berlaku di seluruh halaman. Contohnya mengatur warna semua link atau ukuran semua paragraf sekaligus.",
            ],
          },
          {
            heading: "Selector class dan id",
            paragraphs: [
              "Selector class ditulis dengan titik di depan namanya, contohnya .penting. Class bisa dipakai berkali-kali pada banyak elemen, dan satu elemen bisa punya beberapa class.",
              "Selector id ditulis dengan tanda pagar di depan namanya, contohnya #judul-utama. Berbeda dengan class, id harus unik: hanya satu elemen di halaman yang boleh memakai satu id.",
            ],
          },
          {
            heading: "Specificity dan pseudo-class",
            paragraphs: [
              "Kalau dua aturan menarget elemen yang sama, aturan yang lebih spesifik menang. Urutannya dari yang paling kuat: id, lalu class, lalu selector elemen.",
              "Pseudo-class memilih elemen dalam keadaan tertentu. Contohnya a:hover memilih link saat kursor berada di atasnya, dan p:first-child memilih paragraf pertama di dalam induknya. Pseudo-class ditulis dengan titik dua setelah selector.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `h1 {
  color: #2563eb;
}

p {
  color: #334155;
}

a:hover {
  color: #dc2626;
  text-decoration: underline;
}`,
          note: "Coba arahkan kursor ke link contoh di preview. Warnanya berubah karena aturan a:hover hanya aktif saat link sedang di-hover.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Judul biru, paragraf abu gelap, link berubah merah saat di-hover",
            "Semua teks berwarna biru",
            "Judul merah dan paragraf biru",
            "Link selalu merah tanpa di-hover"
          ],
          "answer": 0,
          "explanation": "Selector h1, p, dan a:hover masing-masing mengatur warnanya sendiri."
        },
        exercise: {
          language: "css",
          instructions:
            "Buat semua judul h1 berwarna biru dengan kode #2563eb dan buat link berubah warna saat di-hover.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput:
            "Judul tampil berwarna biru dan link berubah warna saat kursor berada di atasnya.",
          hints: ["Satu selector untuk semua judul, satu pseudo-class untuk keadaan saat kursor di atas link.", "h1 diisi color: #2563eb; lalu a:hover diisi warna yang berbeda."],
          checks: [
            { label: "Ada selector h1 di kodemu", kind: "code", needle: "h1" },
            { label: "Ada properti color di kodemu", kind: "code", needle: "color" },
            {
              label: "Ada pseudo-class hover di kodemu",
              kind: "code",
              needle: ":hover",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Properti apa yang mengatur ukuran huruf?",
          code: ".judul {\n  ____: 24px;\n}",
          options: ["font-size", "color", "font", "text-size"],
          answer: 0,
        },
        quiz: [
          {
            question:
              "Selector mana yang memilih semua elemen dengan class bernama penting?",
            options: [".penting", "#penting", "penting", "<penting>"],
            answer: 0,
            explanation:
              "Class dipilih dengan titik di depan namanya, contohnya .penting.",
          },
          {
            question: "Mana yang punya specificity paling tinggi?",
            options: [
              "Selector id",
              "Selector class",
              "Selector elemen",
              "Pseudo-class",
            ],
            answer: 0,
            explanation:
              "Id lebih spesifik daripada class, dan class lebih spesifik daripada selector elemen.",
          },
          {
            question: "Apa fungsi pseudo-class :hover?",
            options: [
              "Memilih elemen saat kursor berada di atasnya",
              "Memilih elemen pertama di halaman",
              "Menghapus elemen dari halaman",
              "Membuat elemen berkedip terus",
            ],
            answer: 0,
            explanation:
              ":hover aktif saat kursor berada di atas elemen, contohnya link yang sedang disorot.",
          },
        ],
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
        body: [
          {
            heading: "Menulis warna di CSS",
            paragraphs: [
              "Warna di CSS bisa ditulis dengan nama seperti red atau blue, tapi nama warna jumlahnya terbatas. Untuk warna yang tepat, pakai kode hex seperti #6d28d9 atau fungsi rgb seperti rgb(109, 40, 217).",
              "Format hsl juga tersedia dan berguna saat kamu ingin mengatur rona, kejenuhan, dan kecerahan secara terpisah. Apapun formatnya, pilih warna yang kontras dengan latar supaya teks tetap mudah dibaca.",
            ],
          },
          {
            heading: "Mengatur huruf",
            paragraphs: [
              "Properti font-family menentukan jenis huruf, misalnya sans-serif untuk huruf tanpa kait atau serif untuk huruf berkait. Tulis beberapa nama huruf sebagai cadangan, supaya kalau huruf pertama tidak tersedia, browser memakai huruf berikutnya.",
              "Properti font-size mengatur ukuran huruf dan font-weight mengatur ketebalannya. Nilai font-weight 400 adalah normal, 700 adalah tebal, dan kamu juga bisa memakai kata bold.",
            ],
          },
          {
            heading: "Tinggi baris dan jarak huruf",
            paragraphs: [
              "Properti line-height mengatur jarak antar baris teks. Nilai 1.5 sampai 1.8 membuat paragraf panjang nyaman dibaca karena barisnya tidak terlalu rapat.",
              "Untuk judul, line-height yang lebih kecil seperti 1.2 biasanya lebih bagus karena judul jarang lebih dari dua baris. Perhatikan juga letter-spacing: sedikit jarak antar huruf bisa membuat judul kecil dengan huruf kapital terlihat lebih rapi.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `h1 {
  color: #1e3a8a;
  font-family: Georgia, serif;
  font-size: 32px;
}

p {
  color: #334155;
  font-size: 18px;
  line-height: 1.8;
}`,
          note: "Georgia adalah huruf serif, sedangkan paragraf memakai huruf bawaan browser. Perhatikan bagaimana line-height 1.8 memberi napas pada paragraf.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Judul biru tua berhuruf serif 32px, paragraf abu 18px dengan jarak baris lega",
            "Judul dan paragraf memakai huruf yang sama",
            "Judul kecil berwarna abu",
            "Paragraf memakai huruf serif"
          ],
          "answer": 0,
          "explanation": "Georgia adalah serif untuk judul, paragraf memakai huruf bawaan dengan line-height 1.8."
        },
        exercise: {
          language: "css",
          instructions:
            "Atur judul h1 menjadi warna #1e3a8a dengan ukuran 32px dan atur paragraf dengan line-height 1.8.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput:
            "Judul tampil berwarna biru gelap dan besar, paragraf tampil dengan jarak antar baris yang lega.",
          hints: ["Tiga properti sekaligus: warna, ukuran huruf, dan jarak antar baris.", "h1 diisi color: #1e3a8a; dan font-size: 32px; lalu p diisi line-height: 1.8."],
          checks: [
            { label: "Ada properti color di kodemu", kind: "code", needle: "color" },
            {
              label: "Ada properti font-size di kodemu",
              kind: "code",
              needle: "font-size",
            },
            {
              label: "Ada properti line-height di kodemu",
              kind: "code",
              needle: "line-height",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Nilai warna merah dalam kode hex adalah?",
          code: "h1 {\n  color: ____;\n}",
          options: ["#ff0000", "24px", "bold", "center"],
          answer: 0,
        },
        quiz: [
          {
            question: "Format warna mana yang memakai enam digit heksadesimal?",
            options: [
              "Hex, contohnya #6d28d9",
              "Nama warna seperti red",
              "Kata kunci transparent",
              "Kode pos",
            ],
            answer: 0,
            explanation:
              "Kode hex memakai tanda pagar diikuti enam digit, contohnya #6d28d9.",
          },
          {
            question: "Properti mana yang mengatur jarak antar baris teks?",
            options: [
              "line-height",
              "letter-spacing",
              "font-weight",
              "text-align",
            ],
            answer: 0,
            explanation:
              "line-height mengatur tinggi tiap baris, jadi jarak antar baris ikut berubah.",
          },
          {
            question: "Kenapa font-family ditulis dengan beberapa nama huruf?",
            options: [
              "Supaya ada cadangan bila huruf pertama tidak tersedia",
              "Supaya huruf tampil lebih besar",
              "Supaya huruf berubah warna otomatis",
              "Supaya huruf bisa diunduh",
            ],
            answer: 0,
            explanation:
              "Browser memakai huruf pertama yang tersedia di perangkat, jadi daftar cadangan menjaga tampilan tetap konsisten.",
          },
        ],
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
        body: [
          {
            heading: "Empat lapisan setiap elemen",
            paragraphs: [
              "Setiap elemen di halaman adalah sebuah kotak yang terdiri dari empat lapisan. Di tengah ada content, yaitu isi elemen seperti teks atau gambar. Di sekelilingnya ada padding, lalu border, lalu margin di lapisan paling luar.",
              "Padding adalah jarak di dalam elemen, antara isi dan border. Margin adalah jarak di luar elemen, antara border elemen ini dan elemen di sebelahnya. Border adalah garis yang membatasi keduanya.",
            ],
          },
          {
            heading: "Cara lebar elemen dihitung",
            paragraphs: [
              "Secara bawaan, properti width hanya mengatur lebar content. Padding dan border ditambahkan di luar width, jadi elemen bisa tampil lebih lebar dari yang kamu tulis.",
              "Contohnya elemen dengan width 200px, padding 20px di kiri dan kanan, serta border 2px akan tampil selebar 244px. Perhitungan ini sering membuat layout meleset kalau tidak diantisipasi.",
            ],
          },
          {
            heading: "box-sizing: border-box",
            paragraphs: [
              "Dengan box-sizing border-box, width sudah mencakup content, padding, dan border. Elemen dengan width 200px akan tetap tampil selebar 200px, berapapun padding dan bordernya.",
              "Karena perilakunya lebih mudah ditebak, banyak developer memasang border-box untuk semua elemen dengan selector bintang di awal file CSS. Kebiasaan ini membuat perhitungan layout jauh lebih tenang.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `* {
  box-sizing: border-box;
}

p {
  padding: 16px;
  border: 2px solid #6d28d9;
  margin: 12px;
}`,
          note: "Dengan border-box, lebar paragraf tetap sesuai width yang kamu tulis, walaupun padding dan border ditambahkan.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Paragraf dengan garis tepi ungu, ruang dalam 16px, dan jarak luar 12px",
            "Paragraf tanpa garis tepi",
            "Garis tepi hanya di judul",
            "Padding membuat paragraf lebih lebar dari layar"
          ],
          "answer": 0,
          "explanation": "padding memberi ruang dalam, border garis tepi, margin jarak luar; border-box menjaga lebar tetap."
        },
        exercise: {
          language: "css",
          instructions:
            "Beri paragraf padding 16px dan border 2px solid #6d28d9, lalu pasang box-sizing border-box untuk semua elemen.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput:
            "Paragraf tampil dengan ruang di dalam dan garis ungu di sekelilingnya.",
          hints: ["Padding memberi ruang di dalam kotak, border memberi garis tepi.", "p diisi padding: 16px; dan border: 2px solid #6d28d9; lalu * diisi box-sizing: border-box."],
          checks: [
            { label: "Ada properti padding di kodemu", kind: "code", needle: "padding" },
            { label: "Ada properti border di kodemu", kind: "code", needle: "border" },
            {
              label: "Ada properti box-sizing di kodemu",
              kind: "code",
              needle: "box-sizing",
            },
          ],
        },
        tapExercise: {
          kind: "order",
          prompt: "Susun lapisan box model dari yang paling dalam ke paling luar.",
          blocks: ["konten", "padding", "border", "margin"],
        },
        quiz: [
          {
            question: "Urutan lapisan box model dari dalam ke luar adalah?",
            options: [
              "content, padding, border, margin",
              "margin, border, padding, content",
              "content, margin, border, padding",
              "border, content, padding, margin",
            ],
            answer: 0,
            explanation:
              "Di tengah ada content, lalu padding, border, dan margin di lapisan paling luar.",
          },
          {
            question: "Apa efek box-sizing: border-box?",
            options: [
              "Width sudah mencakup padding dan border",
              "Margin menjadi nol otomatis",
              "Border menjadi tidak terlihat",
              "Padding dihitung dua kali",
            ],
            answer: 0,
            explanation:
              "Dengan border-box, width mencakup content, padding, dan border sekaligus.",
          },
          {
            question:
              "Elemen width 200px dengan padding kiri kanan 20px dan border 2px memakai box-sizing bawaan akan tampil selebar?",
            options: ["244px", "200px", "240px", "204px"],
            answer: 0,
            explanation:
              "200 ditambah padding 40 ditambah border 4 sama dengan 244px, karena width bawaan hanya mengatur content.",
          },
        ],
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
        body: [
          {
            heading: "Margin: jarak di luar elemen",
            paragraphs: [
              "Margin memberi jarak antara satu elemen dan elemen lain di sekitarnya. Contohnya margin-bottom pada judul memberi ruang sebelum paragraf di bawahnya, supaya keduanya tidak menempel.",
              "Nilai margin bisa ditulis per sisi, seperti margin-top atau margin-left. Nilai auto pada margin kiri dan kanan bisa dipakai untuk menengahkan elemen yang punya lebar tetap.",
            ],
          },
          {
            heading: "Padding: jarak di dalam elemen",
            paragraphs: [
              "Padding memberi jarak antara isi elemen dan garis tepinya. Tombol terasa nyaman ditekan karena teksnya tidak menempel pada tepi tombol, dan itu berkat padding.",
              "Berbeda dengan margin, padding memakai warna latar elemen. Kalau elemen punya background, warnanya ikut mengisi area padding, tapi tidak mengisi area margin.",
            ],
          },
          {
            heading: "Shorthand yang hemat",
            paragraphs: [
              "Kamu bisa menulis margin atau padding dalam satu baris. Satu nilai berlaku untuk keempat sisi, dua nilai berarti atas bawah lalu kiri kanan, dan empat nilai berarti atas, kanan, bawah, kiri searah jarum jam.",
              "Contohnya padding: 12px 24px berarti padding atas dan bawah 12px, sedangkan kiri dan kanan 24px. Shorthand membuat file CSS lebih pendek dan lebih mudah dibaca.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `h1 {
  margin-bottom: 24px;
}

p {
  padding: 16px;
  background-color: #f1f5f9;
}`,
          note: "Perhatikan latar abu-abu pada paragraf: warnanya mengisi area padding, karena padding berada di dalam elemen.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Judul dengan jarak bawah 24px, paragraf berlatar abu dengan ruang dalam 16px",
            "Judul menempel ke paragraf",
            "Latar abu hanya di judul",
            "Paragraf tanpa ruang dalam"
          ],
          "answer": 0,
          "explanation": "margin-bottom memberi jarak di luar judul, padding dan background mengisi dalam paragraf."
        },
        exercise: {
          language: "css",
          instructions:
            "Beri judul h1 margin-bottom 24px dan beri paragraf padding 16px.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput:
            "Ada jarak yang lega antara judul dan paragraf, dan teks paragraf tidak menempel pada tepinya.",
          hints: ["Margin memberi jarak di luar kotak, padding memberi ruang di dalam.", "h1 diisi margin-bottom: 24px; dan p diisi padding: 16px."],
          checks: [
            {
              label: "Ada properti margin-bottom di kodemu",
              kind: "code",
              needle: "margin-bottom",
            },
            { label: "Ada properti padding di kodemu", kind: "code", needle: "padding" },
            {
              label: "Jarak 24px dipakai di kodemu",
              kind: "code",
              needle: "24px",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Beri jarak di DALAM kotak, antara isi dan garis tepinya.",
          code: ".kotak {\n  ____: 16px;\n}",
          options: ["padding", "margin", "border", "outline"],
          answer: 0,
        },
        quiz: [
          {
            question: "Apa perbedaan utama margin dan padding?",
            options: [
              "Margin di luar elemen, padding di dalam elemen",
              "Margin di dalam elemen, padding di luar elemen",
              "Margin hanya untuk teks, padding hanya untuk gambar",
              "Keduanya selalu sama nilainya",
            ],
            answer: 0,
            explanation:
              "Margin mengatur jarak ke elemen lain, padding mengatur jarak isi ke tepi elemen sendiri.",
          },
          {
            question: "Apa arti padding: 12px 24px?",
            options: [
              "Atas dan bawah 12px, kiri dan kanan 24px",
              "Semua sisi 12px dan 24px sekaligus",
              "Kiri 12px dan kanan 24px saja",
              "Atas 24px dan bawah 12px",
            ],
            answer: 0,
            explanation:
              "Dua nilai berarti nilai pertama untuk atas dan bawah, nilai kedua untuk kiri dan kanan.",
          },
          {
            question: "Kenapa tombol butuh padding?",
            options: [
              "Supaya teks tidak menempel pada tepi tombol dan nyaman ditekan",
              "Supaya tombol hilang dari halaman",
              "Supaya tombol berpindah tempat",
              "Supaya tombol berubah menjadi link",
            ],
            answer: 0,
            explanation:
              "Padding memberi ruang di dalam tombol antara teks dan tepinya.",
          },
        ],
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
        body: [
          {
            heading: "Block dan inline",
            paragraphs: [
              "Elemen block seperti h1, p, dan div selalu mulai di baris baru dan mengambil lebar penuh yang tersedia. Elemen inline seperti a dan span mengalir mengikuti teks dan hanya selebar isinya.",
              "Perbedaan ini penting karena beberapa properti tidak berpengaruh pada elemen inline. Contohnya width dan height tidak bekerja pada elemen inline, begitu juga margin atas dan bawah.",
            ],
          },
          {
            heading: "inline-block: gabungan keduanya",
            paragraphs: [
              "Nilai inline-block membuat elemen tetap mengalir sebaris seperti inline, tapi bisa diatur lebar, tinggi, padding, dan marginnya seperti block.",
              "Nilai ini sering dipakai untuk membuat link tampil seperti tombol atau untuk menyusun menu navigasi yang berjajar horizontal. Elemen tetap sebaris, tapi ukurannya bisa diatur penuh.",
            ],
          },
          {
            heading: "Menyembunyikan elemen",
            paragraphs: [
              "Nilai none membuat elemen hilang sepenuhnya dari halaman, seolah-olah elemen itu tidak pernah ada. Elemen lain akan bergeser mengisi ruang yang ditinggalkan.",
              "Nilai none berbeda dengan visibility hidden, yang menyembunyikan elemen tapi ruangnya tetap dipertahankan. Pilih none kalau ruangnya boleh dipakai elemen lain, dan hidden kalau layout tidak boleh bergeser.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `a {
  display: inline-block;
  padding: 10px 16px;
  background-color: #6d28d9;
  color: white;
  border-radius: 8px;
}

p {
  display: block;
}`,
          note: "Link contoh sekarang terlihat seperti tombol karena display inline-block mengizinkan padding dan background penuh.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Link tampil seperti tombol ungu dengan sudut membulat",
            "Link tampil seperti teks biasa bergaris bawah",
            "Link memenuhi lebar penuh",
            "Paragraf tampil seperti tombol"
          ],
          "answer": 0,
          "explanation": "inline-block membuat link bisa diberi padding dan background penuh seperti tombol."
        },
        exercise: {
          language: "css",
          instructions:
            "Ubah link contoh menjadi tombol dengan display inline-block, padding 12px, dan background-color #6d28d9.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput: "Link tampil seperti tombol ungu yang bisa diklik.",
          hints: ["Link biasa tampil sebaris, ubah display-nya supaya bisa diberi padding dan background.", "a diisi display: inline-block; padding: 12px; dan background-color: #6d28d9."],
          checks: [
            { label: "Ada properti display di kodemu", kind: "code", needle: "display" },
            {
              label: "Nilai inline-block dipakai",
              kind: "code",
              needle: "inline-block",
            },
            { label: "Ada properti padding di kodemu", kind: "code", needle: "padding" },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Ubah span jadi tampil satu baris penuh seperti div.",
          code: "span {\n  display: ____;\n}",
          options: ["block", "inline", "none", "flex"],
          answer: 0,
        },
        quiz: [
          {
            question: "Elemen block berbeda dari inline karena?",
            options: [
              "Block mulai di baris baru dan mengambil lebar penuh",
              "Block selalu tidak terlihat",
              "Block tidak bisa diberi warna",
              "Block hanya dipakai untuk gambar",
            ],
            answer: 0,
            explanation:
              "Elemen block seperti h1 dan p mulai di baris baru dan selebar ruang yang tersedia.",
          },
          {
            question: "Kapan inline-block dipakai?",
            options: [
              "Saat elemen harus sebaris tapi tetap bisa diatur lebar dan paddingnya",
              "Saat elemen harus hilang dari halaman",
              "Saat elemen harus selalu di baris baru",
              "Saat elemen tidak boleh diklik",
            ],
            answer: 0,
            explanation:
              "inline-block mengalir sebaris seperti inline, tapi menerima width, height, dan padding seperti block.",
          },
          {
            question: "Apa yang terjadi pada elemen dengan display: none?",
            options: [
              "Elemen hilang sepenuhnya dan ruangnya dipakai elemen lain",
              "Elemen hanya menjadi transparan tapi ruangnya tetap ada",
              "Elemen berpindah ke bawah halaman",
              "Elemen berubah menjadi teks biasa",
            ],
            answer: 0,
            explanation:
              "display none menghapus elemen dari layout, jadi elemen lain bergeser mengisi ruangnya.",
          },
        ],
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
        body: [
          {
            heading: "Flex container dan flex item",
            paragraphs: [
              "Flexbox bekerja dengan dua peran: container yang memakai display flex dan item, yaitu elemen anak langsung di dalamnya. Semua anak langsung container menjadi flex item secara otomatis.",
              "Di preview pelajaran ini, body menjadi container dan judul, paragraf, serta link menjadi itemnya. Aturan flex ditulis pada container, bukan pada tiap item.",
            ],
          },
          {
            heading: "Arah dan perataan",
            paragraphs: [
              "Properti flex-direction mengatur arah susunan item: row untuk baris dari kiri ke kanan, atau column untuk kolom dari atas ke bawah. Arah ini menentukan mana sumbu utama dan mana sumbu silang.",
              "Properti justify-content mengatur perataan item sepanjang sumbu utama, misalnya center untuk menengahkan atau space-between untuk menyebar item. Properti align-items mengatur perataan sepanjang sumbu silang, misalnya center untuk menengahkan secara vertikal pada baris.",
            ],
          },
          {
            heading: "Jarak antar item",
            paragraphs: [
              "Properti gap memberi jarak yang sama antar semua item tanpa perlu margin di tiap item. Gap bekerja di flexbox maupun grid dan membuat kode lebih bersih.",
              "Untuk kebutuhan yang lebih rumit, item bisa diberi flex-grow supaya tumbuh mengisi ruang kosong atau flex-shrink supaya menyusut saat ruang sempit. Mulai dari container, arah, dan perataan dulu, detail item bisa menyusul.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}`,
          note: "Judul, paragraf, dan link sekarang tersusun vertikal dan rata tengah karena body menjadi flex container dengan arah kolom.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Judul, paragraf, dan link tersusun vertikal rata tengah",
            "Semua tersusun horizontal ke kanan",
            "Semua menempel di kiri",
            "Hanya judul yang rata tengah"
          ],
          "answer": 0,
          "explanation": "body jadi flex container arah kolom dengan align-items center."
        },
        exercise: {
          language: "css",
          instructions:
            "Jadikan body flex container dengan arah kolom, ratakan semua item ke tengah dengan align-items, dan beri jarak 16px antar item.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput:
            "Judul, paragraf, dan link tersusun vertikal, rata tengah, dengan jarak yang sama antar elemen.",
          hints: ["Flex butuh tiga hal: jadi flex container, arah susunan, dan cara meratakan isinya.", "body diisi display: flex; flex-direction: column; align-items: center; dan gap: 16px."],
          checks: [
            { label: "Ada properti display di kodemu", kind: "code", needle: "display" },
            {
              label: "Ada properti flex-direction di kodemu",
              kind: "code",
              needle: "flex-direction",
            },
            {
              label: "Ada properti align-items di kodemu",
              kind: "code",
              needle: "align-items",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Ratakan item flex secara horizontal ke tengah.",
          code: ".wadah {\n  display: flex;\n  ____: center;\n}",
          options: ["justify-content", "align-items", "text-align", "flex-direction"],
          answer: 0,
        },
        quiz: [
          {
            question: "Apa syarat sebuah elemen menjadi flex container?",
            options: [
              "Memakai display: flex",
              "Memakai position: absolute",
              "Memakai float: left",
              "Memakai display: none",
            ],
            answer: 0,
            explanation:
              "display flex mengubah elemen menjadi flex container dan anak langsungnya menjadi flex item.",
          },
          {
            question: "Properti mana yang mengatur arah susunan item flex?",
            options: [
              "flex-direction",
              "flex-wrap",
              "text-align",
              "line-height",
            ],
            answer: 0,
            explanation:
              "flex-direction dengan nilai row atau column menentukan arah susunan item.",
          },
          {
            question: "Apa beda justify-content dan align-items?",
            options: [
              "justify-content mengatur sumbu utama, align-items mengatur sumbu silang",
              "justify-content mengatur warna, align-items mengatur ukuran",
              "Keduanya mengatur hal yang sama persis",
              "justify-content hanya untuk grid",
            ],
            answer: 0,
            explanation:
              "justify-content bekerja sepanjang sumbu utama, align-items sepanjang sumbu silang.",
          },
        ],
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
        body: [
          {
            heading: "Grid: layout dua dimensi",
            paragraphs: [
              "Kalau flexbox kuat untuk susunan satu arah, grid kuat untuk layout dua arah sekaligus: baris dan kolom. Grid cocok untuk galeri kartu, dashboard, dan layout halaman yang punya kolom tetap.",
              "Seperti flexbox, grid butuh container dengan display grid. Bedanya, pada grid kamu mendefinisikan sendiri kolom dan barisnya, lalu menempatkan item di dalam kotak-kotak itu.",
            ],
          },
          {
            heading: "Mendefinisikan kolom dan baris",
            paragraphs: [
              "Properti grid-template-columns menentukan jumlah dan lebar kolom. Nilai 1fr 1fr berarti dua kolom yang berbagi ruang sama besar, dan fr adalah satuan fleksibel yang membagi ruang tersisa.",
              "Fungsi repeat bisa mempersingkat penulisan, contohnya repeat(3, 1fr) sama dengan tiga kolom yang sama lebar. Properti gap memberi jarak antar baris dan kolom sekaligus.",
            ],
          },
          {
            heading: "Menempatkan item",
            paragraphs: [
              "Item grid bisa ditempatkan pada kolom tertentu dengan grid-column. Contohnya grid-column: 1 / 3 membuat item membentang dari garis kolom pertama sampai garis kolom ketiga, jadi melewati dua kolom.",
              "Tanpa penempatan manual pun grid sudah rapi: item mengisi sel satu per satu mengikuti urutan di HTML. Penempatan manual baru dipakai saat ada item yang perlu lebih lebar, seperti judul yang membentang penuh.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

h1 {
  grid-column: 1 / 3;
}`,
          note: "Judul membentang penuh di atas, sedangkan paragraf dan link menempati dua kolom di bawahnya.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Judul membentang penuh di atas, paragraf dan link dua kolom di bawah",
            "Semua dalam satu kolom",
            "Judul di kolom kiri saja",
            "Dua kolom tanpa judul di atas"
          ],
          "answer": 0,
          "explanation": "grid dua kolom, judul memakai grid-column 1 / 3 sehingga membentang."
        },
        exercise: {
          language: "css",
          instructions:
            "Jadikan body grid dengan dua kolom sama lebar dan beri gap 16px, lalu buat judul h1 membentang dari kolom pertama sampai kolom ketiga.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput:
            "Judul membentang penuh di atas, paragraf dan link berdampingan di bawahnya.",
          hints: ["Grid diatur dari wadahnya: jumlah kolom, jarak antar sel, lalu posisi tiap item.", "body diisi display: grid; grid-template-columns: 1fr 1fr; dan gap: 16px; lalu h1 diisi grid-column: 1 / 3."],
          checks: [
            { label: "Ada properti display di kodemu", kind: "code", needle: "display" },
            {
              label: "Ada properti grid-template-columns di kodemu",
              kind: "code",
              needle: "grid-template-columns",
            },
            {
              label: "Ada properti grid-column di kodemu",
              kind: "code",
              needle: "grid-column",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Properti apa yang membuat tiga kolom sama lebar di grid?",
          code: ".wadah {\n  display: grid;\n  ____: 1fr 1fr 1fr;\n}",
          options: ["grid-template-columns", "grid-template-rows", "grid-gap", "grid-column"],
          answer: 0,
        },
        quiz: [
          {
            question: "Kapan CSS Grid lebih cocok daripada flexbox?",
            options: [
              "Untuk layout dua dimensi dengan baris dan kolom",
              "Untuk mengatur warna teks",
              "Untuk membuat animasi berputar",
              "Untuk menyembunyikan elemen",
            ],
            answer: 0,
            explanation:
              "Grid dirancang untuk layout baris dan kolom sekaligus, sedangkan flexbox untuk satu arah.",
          },
          {
            question: "Apa arti grid-template-columns: 1fr 1fr?",
            options: [
              "Dua kolom yang berbagi ruang sama besar",
              "Satu kolom selebar satu piksel",
              "Dua baris dengan tinggi tetap",
              "Satu kolom di tengah halaman",
            ],
            answer: 0,
            explanation:
              "1fr berarti satu bagian dari ruang tersisa, jadi dua 1fr menghasilkan dua kolom sama lebar.",
          },
          {
            question: "Apa fungsi grid-column: 1 / 3?",
            options: [
              "Membuat item membentang dari garis kolom 1 sampai garis kolom 3",
              "Menghapus kolom pertama dan ketiga",
              "Memindahkan item ke baris ketiga",
              "Membagi item menjadi tiga bagian",
            ],
            answer: 0,
            explanation:
              "Nilai 1 / 3 menempatkan item dari garis awal kolom pertama sampai garis awal kolom ketiga.",
          },
        ],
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
        body: [
          {
            heading: "Kenapa halaman harus responsif",
            paragraphs: [
              "Pengunjung membuka web dari HP, tablet, dan laptop dengan lebar layar yang sangat berbeda. Halaman responsif menyesuaikan tampilannya supaya tetap nyaman dibaca di semua ukuran.",
              "Tanpa desain responsif, teks di HP bisa terlalu kecil atau konten meluber ke samping sehingga pengunjung harus menggeser layar ke kanan dan ke kiri. Itu pengalaman yang cepat membuat orang pergi.",
            ],
          },
          {
            heading: "Media query",
            paragraphs: [
              "Media query adalah aturan CSS yang hanya berlaku pada kondisi tertentu, biasanya lebar layar. Contohnya @media (max-width: 600px) berarti aturan di dalamnya hanya aktif saat layar selebar 600px atau lebih kecil.",
              "Pola yang umum adalah menulis gaya desktop dulu, lalu menimpa sebagian gaya untuk layar kecil di dalam media query. Cara sebaliknya, mobile first, juga populer: gaya dasar ditulis untuk HP, lalu media query min-width menambah penyesuaian untuk layar besar.",
            ],
          },
          {
            heading: "Unit yang fleksibel",
            paragraphs: [
              "Ukuran tetap seperti px tidak menyesuaikan diri dengan layar. Unit relatif seperti persen dan rem lebih lentur: persen mengikuti lebar induknya, sedangkan rem mengikuti ukuran huruf dasar dokumen.",
              "Untuk gambar, aturan max-width: 100% membuat gambar tidak pernah lebih lebar dari wadahnya, jadi gambar tidak meluber di layar kecil. Gabungkan media query dan unit fleksibel, lalu uji layout dengan mengubah lebar jendela browser.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `h1 {
  font-size: 36px;
}

p {
  font-size: 18px;
}

@media (max-width: 600px) {
  h1 {
    font-size: 24px;
  }

  p {
    font-size: 16px;
  }
}`,
          note: "Coba perkecil lebar preview atau jendela browser sampai di bawah 600px. Judul dan paragraf mengecil mengikuti aturan di dalam media query.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Di layar lebar judul 36px, kalau preview dipersempit judul mengecil jadi 24px",
            "Judul selalu 36px di semua lebar",
            "Judul selalu 24px di semua lebar",
            "Paragraf hilang di layar sempit"
          ],
          "answer": 0,
          "explanation": "Media query max-width 600px menimpa ukuran font saat lebar di bawah 600px."
        },
        exercise: {
          language: "css",
          instructions:
            "Tulis media query untuk layar selebar 600px atau lebih kecil yang membuat h1 berukuran 24px dan paragraf berukuran 16px.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput:
            "Pada layar kecil, judul dan paragraf tampil lebih kecil; pada layar besar, ukurannya tetap seperti semula.",
          hints: ["Media query membungkus aturan yang hanya berlaku di layar selebar tertentu.", "Tulis @media (max-width: 600px) { h1 { font-size: 24px; } p { font-size: 16px; } }."],
          checks: [
            { label: "Ada media query di kodemu", kind: "code", needle: "@media" },
            {
              label: "Ada kondisi max-width di kodemu",
              kind: "code",
              needle: "max-width",
            },
            {
              label: "Ada properti font-size di kodemu",
              kind: "code",
              needle: "font-size",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Sembunyikan menu saat layar kecil (600px atau kurang).",
          code: "@media (max-width: 600px) {\n  .menu {\n    display: ____;\n  }\n}",
          options: ["none", "block", "flex", "grid"],
          answer: 0,
        },
        quiz: [
          {
            question: "Apa fungsi media query?",
            options: [
              "Menerapkan gaya CSS hanya pada kondisi layar tertentu",
              "Mengunduh gambar secara otomatis",
              "Mengubah HTML menjadi video",
              "Menyimpan data pengguna",
            ],
            answer: 0,
            explanation:
              "Media query mengaktifkan aturan CSS hanya bila kondisi seperti lebar layar terpenuhi.",
          },
          {
            question: "Apa arti @media (max-width: 600px)?",
            options: [
              "Aturan berlaku saat layar selebar 600px atau lebih kecil",
              "Aturan berlaku hanya di layar 600px persis",
              "Aturan berlaku saat layar lebih lebar dari 600px",
              "Aturan berlaku di semua ukuran layar",
            ],
            answer: 0,
            explanation:
              "max-width 600px berarti lebar maksimum 600px, jadi aturan aktif pada layar kecil.",
          },
          {
            question: "Kenapa rem lebih fleksibel daripada px?",
            options: [
              "Karena rem mengikuti ukuran huruf dasar dokumen",
              "Karena rem selalu sama dengan 100px",
              "Karena rem hanya berlaku di HP",
              "Karena rem tidak bisa diubah",
            ],
            answer: 0,
            explanation:
              "rem relatif terhadap ukuran huruf root, jadi berubah mengikuti pengaturan dasar dokumen.",
          },
        ],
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
        body: [
          {
            heading: "Transition: perubahan yang halus",
            paragraphs: [
              "Tanpa transition, perubahan gaya seperti warna saat hover terjadi seketika dan terasa kaku. Properti transition membuat perubahan itu berjalan pelan selama durasi yang kamu tentukan.",
              "Contohnya transition: color 0.3s ease pada link membuat warna berubah dalam 0,3 detik dengan gerakan yang melambat di akhir. Tulis transition pada keadaan normal elemen, bukan pada aturan hover, supaya animasi berjalan saat masuk dan saat keluar dari hover.",
            ],
          },
          {
            heading: "Keyframes: animasi berulang",
            paragraphs: [
              "Untuk gerakan yang lebih bebas, pakai aturan @keyframes. Di dalamnya kamu menulis gaya elemen pada titik-titik tertentu, misalnya 0 persen untuk awal dan 100 persen untuk akhir.",
              "Properti animation menghubungkan keyframes ke elemen beserta durasi dan jumlah pengulangannya. Nilai infinite membuat animasi berulang tanpa henti, cocok untuk indikator loading atau elemen yang berdenyut pelan.",
            ],
          },
          {
            heading: "Durasi dan easing yang nyaman",
            paragraphs: [
              "Durasi yang nyaman untuk interaksi biasanya antara 0,2 sampai 0,5 detik. Lebih lama dari itu terasa lambat, apalagi untuk efek yang sering terjadi seperti hover.",
              "Nilai easing mengatur ritme gerakan: ease mulai cepat lalu melambat, linear bergerak dengan kecepatan tetap, dan ease-in-out mulai dan berakhir dengan pelan. Pilih yang terasa natural, dan ingat bahwa gerakan yang berlebihan bisa mengganggu, jadi pakai animasi secukupnya.",
            ],
          },
        ],
        example: {
          language: "css",
          code: `a {
  color: #6d28d9;
  transition: color 0.3s ease;
}

a:hover {
  color: #dc2626;
}

@keyframes denyut {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

h1 {
  animation: denyut 2s ease-in-out infinite;
}`,
          note: "Link berubah warna dengan halus saat di-hover, sedangkan judul berdenyut pelan tanpa henti karena animasinya infinite.",
        },
        prediction: {
          "prompt": "Kode contoh ini dipakai di halaman. Bagaimana tampilannya?",
          "options": [
            "Judul berdenyut pelan tanpa henti, link berubah merah dengan halus saat di-hover",
            "Judul diam dan link langsung berubah warna",
            "Judul berdenyut sekali lalu berhenti",
            "Link berubah warna tanpa perlu di-hover"
          ],
          "answer": 0,
          "explanation": "animation infinite membuat judul berdenyut terus, transition membuat perubahan warna link berjalan halus."
        },
        exercise: {
          language: "css",
          instructions:
            "Buat link berubah warna saat hover dengan transition 0.3s, lalu buat keyframes bernama denyut yang mengubah scale judul dan pasang dengan animation selama 2s dan infinite.",
          starterCode: "/* Tulis kodemu di sini */\n",
          expectedOutput:
            "Link berubah warna dengan halus saat di-hover dan judul berdenyut pelan tanpa henti.",
          hints: ["Transisi menghaluskan perubahan saat hover, keyframes mengatur gerakan berulang.", "a diisi transition: 0.3s; lalu buat @keyframes denyut yang mengubah scale judul dan pasang dengan animation: denyut 2s infinite."],
          checks: [
            {
              label: "Ada properti transition di kodemu",
              kind: "code",
              needle: "transition",
            },
            {
              label: "Ada aturan keyframes di kodemu",
              kind: "code",
              needle: "@keyframes",
            },
            {
              label: "Ada properti animation di kodemu",
              kind: "code",
              needle: "animation",
            },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Atur durasi transisi jadi 2 detik.",
          code: ".kotak {\n  ____: 2s;\n}",
          options: ["transition-duration", "transition-delay", "transform", "animation-name"],
          answer: 0,
        },
        quiz: [
          {
            question: "Di mana transition sebaiknya ditulis?",
            options: [
              "Pada keadaan normal elemen, bukan pada aturan hover",
              "Hanya di dalam aturan hover",
              "Hanya di dalam tag HTML",
              "Di dalam file JavaScript",
            ],
            answer: 0,
            explanation:
              "Transition pada keadaan normal membuat animasi berjalan saat hover masuk dan saat hover keluar.",
          },
          {
            question: "Apa fungsi @keyframes?",
            options: [
              "Menentukan gaya elemen pada titik-titik waktu animasi",
              "Memilih warna latar halaman",
              "Mengatur lebar kolom grid",
              "Menyembunyikan elemen dari layar",
            ],
            answer: 0,
            explanation:
              "@keyframes berisi gaya pada titik seperti 0 persen dan 100 persen yang dijalankan sebagai animasi.",
          },
          {
            question: "Apa arti animation: denyut 2s infinite?",
            options: [
              "Animasi denyut berdurasi 2 detik dan berulang tanpa henti",
              "Animasi denyut hanya berjalan sekali selama 2 menit",
              "Animasi denyut berhenti setelah 2 detik selamanya",
              "Animasi denyut berjalan 2 kali lalu berhenti",
            ],
            answer: 0,
            explanation:
              "2s adalah durasi satu putaran, dan infinite membuat putaran itu berulang terus.",
          },
        ],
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
        body: [
          {
            heading: "Apa itu JavaScript",
            paragraphs: [
              "JavaScript adalah bahasa pemrograman yang berjalan di dalam browser. Kalau HTML menyusun struktur dan CSS mengatur tampilan, JavaScript yang membuat halaman bisa bergerak dan merespons pengunjung.",
              "Dengan JavaScript, tombol bisa menampilkan pesan saat diklik, form bisa memeriksa isian sebelum dikirim, dan konten halaman bisa berubah tanpa perlu memuat ulang. Hampir semua website interaktif yang kamu pakai memakai JavaScript.",
            ],
          },
          {
            heading: "Di mana JavaScript berjalan",
            paragraphs: [
              "Kode JavaScript berjalan di mesin JavaScript yang ada di setiap browser modern, seperti Chrome, Firefox, dan Safari. Kamu tidak perlu memasang apa pun untuk mulai menulis JavaScript.",
              "Di Codexa, kode JavaScript ditulis di file script.js dan dijalankan dengan menekan tombol Jalankan. Hasilnya tampil di panel preview, dan pesan yang kamu kirim lewat console.log bisa kamu lihat di sana.",
            ],
          },
          {
            heading: "JavaScript bukan Java",
            paragraphs: [
              "Nama keduanya memang mirip, tapi JavaScript dan Java adalah dua bahasa yang berbeda. Java biasanya dipakai untuk aplikasi besar dan aplikasi Android, sedangkan JavaScript lahir untuk web.",
              "Jangan tertukar juga dengan HTML dan CSS. HTML dan CSS bukan bahasa pemrograman, sedangkan JavaScript adalah bahasa pemrograman sungguhan yang bisa menghitung, mengambil keputusan, dan menyimpan data.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `const nama = "Iksan";
console.log("Halo, " + nama + "! Selamat belajar JavaScript.");`,
          note: "Baris pertama menyimpan teks Iksan ke dalam variabel nama. Baris kedua menampilkan sapaan di console. Coba ganti namanya dengan namamu lalu tekan Jalankan.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di console?",
          "options": [
            "Halo, Iksan! Selamat belajar JavaScript.",
            "Halo, nama! Selamat belajar JavaScript.",
            "Iksan",
            "Tidak ada yang tampil karena nama belum diisi"
          ],
          "answer": 0,
          "explanation": "Variabel nama berisi Iksan, lalu digabung dengan teks di sekitarnya lewat operator +."
        },
        exercise: {
          language: "javascript",
          instructions:
            "Buat dua variabel const: nama berisi namamu dan kota berisi kotamu. Lalu tampilkan sapaan dengan console.log, misalnya Halo, Iksan dari Jakarta.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan sapaan Halo, diikuti namamu dan kotamu, misalnya Halo, Iksan dari Jakarta.",
          hints: ["Variabel const menyimpan nilai yang tidak berubah, console.log menampilkan hasil.", "Tulis const nama = \"namamu\"; dan const kota = \"kotamu\"; lalu console.log(\"Halo, \" + nama + \" dari \" + kota)."],
          checks: [
            { label: "Ada variabel const di kodemu", kind: "code", needle: "const" },
            { label: "Ada console.log di kodemu", kind: "code", needle: "console.log" },
            { label: "Teks digabung dengan operator +", kind: "code", needle: "+" },
          ],
        },
        tapExercise: {
          kind: "order",
          prompt: "Susun kode JavaScript di dalam tag script yang benar.",
          blocks: ["<script>", "let nama = \"Iksan\";", "console.log(nama);", "</script>"],
        },
        quiz: [
          {
            question: "Apa peran utama JavaScript di sebuah website?",
            options: [
              "Membuat halaman menjadi interaktif",
              "Menyusun struktur halaman",
              "Mengatur warna dan tata letak",
              "Menyimpan file gambar",
            ],
            answer: 0,
            explanation:
              "JavaScript menambahkan interaksi: merespons klik, memeriksa form, dan mengubah konten halaman.",
          },
          {
            question: "Di mana kode JavaScript berjalan saat kamu membuka website?",
            options: [
              "Di dalam browser",
              "Di dalam printer",
              "Di dalam file gambar",
              "Di dalam kabel internet",
            ],
            answer: 0,
            explanation:
              "Setiap browser modern punya mesin JavaScript yang menjalankan kode di halaman yang dibuka.",
          },
          {
            question: "Manakah pernyataan yang benar tentang JavaScript dan Java?",
            options: [
              "Keduanya bahasa yang berbeda",
              "JavaScript adalah versi singkat dari Java",
              "JavaScript hanya berjalan di HP Android",
              "Java dan JavaScript adalah nama yang sama",
            ],
            answer: 0,
            explanation:
              "Walau namanya mirip, JavaScript dan Java adalah bahasa pemrograman yang berbeda.",
          },
        ],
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
        body: [
          {
            heading: "Apa itu variabel",
            paragraphs: [
              "Variabel adalah tempat untuk menyimpan data supaya bisa dipakai lagi nanti. Bayangkan variabel seperti kotak berlabel: kamu menulis nama di kotaknya, lalu menyimpan nilai di dalamnya.",
              "Tanpa variabel, kamu harus menulis ulang nilai yang sama di setiap baris. Dengan variabel, kamu cukup menulis nilainya sekali, lalu memanggil namanya kapan pun dibutuhkan.",
            ],
          },
          {
            heading: "let, const, dan var",
            paragraphs: [
              "Di JavaScript modern ada dua cara utama membuat variabel: let dan const. Pakai const untuk nilai yang tidak akan berubah, seperti nama kota kelahiran. Pakai let untuk nilai yang bisa berubah, seperti skor permainan.",
              "Ada juga var, cara lama dari JavaScript versi awal. Var masih bisa dipakai, tapi perilakunya membingungkan karena ia tidak mengenal batas blok seperti let dan const. Untuk kode baru, pakai let dan const saja.",
            ],
          },
          {
            heading: "Menamai variabel dengan jelas",
            paragraphs: [
              "Nama variabel yang baik menjelaskan isi datanya. Nama seperti namaSiswa atau hargaTotal langsung terbaca maksudnya, sedangkan nama seperti x atau data1 membuat orang lain menebak-nebak.",
              "Nama variabel tidak boleh diawali angka dan tidak boleh memakai spasi. Kalau namanya terdiri dari dua kata, pakai gaya camelCase: huruf pertama kata kedua ditulis besar, contohnya jumlahBarang.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `const namaSiswa = "Iksan";
let skor = 0;
skor = skor + 10;
console.log(namaSiswa + " mendapat skor " + skor);`,
          note: "namaSiswa memakai const karena namanya tetap, sedangkan skor memakai let karena nilainya berubah. Console menampilkan: Iksan mendapat skor 10.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di console?",
          "options": [
            "Iksan mendapat skor 10",
            "Iksan mendapat skor 0",
            "skor 10",
            "Iksan mendapat skor 1"
          ],
          "answer": 0,
          "explanation": "skor mulai dari 0, lalu ditambah 10, jadi 10 saat ditampilkan."
        },
        exercise: {
          language: "javascript",
          instructions:
            "Buat const harga dengan nilai 15000 dan let jumlah dengan nilai 3. Hitung total dengan harga dikali jumlah, simpan di const total, lalu tampilkan total dengan console.log.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan angka 45000, hasil dari 15000 dikali 3.",
          hints: ["Harga dikali jumlah menghasilkan total, simpan dulu sebelum ditampilkan.", "Tulis const harga = 15000; dan let jumlah = 3; lalu const total = harga * jumlah; dan console.log(total)."],
          checks: [
            { label: "Ada variabel const di kodemu", kind: "code", needle: "const" },
            { label: "Ada variabel let di kodemu", kind: "code", needle: "let" },
            { label: "Ada perkalian dengan operator *", kind: "code", needle: "*" },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Buat variabel yang isinya TIDAK BOLEH diubah lagi.",
          code: "____ nama = \"Iksan\";",
          options: ["const", "let", "var", "function"],
          answer: 0,
        },
        quiz: [
          {
            question: "Kapan sebaiknya memakai const?",
            options: [
              "Untuk nilai yang tidak akan berubah",
              "Untuk nilai yang berubah setiap baris",
              "Untuk nama variabel yang pendek",
              "Untuk nilai yang belum diketahui",
            ],
            answer: 0,
            explanation:
              "const dipakai untuk nilai tetap. Kalau nilainya perlu diubah, pakai let.",
          },
          {
            question: "Apa yang terjadi kalau kamu mencoba mengubah nilai sebuah const?",
            options: [
              "Terjadi error dan program berhenti",
              "Nilainya berubah seperti biasa",
              "Variabelnya berubah menjadi let",
              "Nilainya menjadi nol",
            ],
            answer: 0,
            explanation:
              "Nilai const tidak boleh diubah. Mencoba mengubahnya membuat JavaScript menampilkan error.",
          },
          {
            question: "Mana nama variabel yang paling jelas?",
            options: [
              "hargaTotal",
              "x",
              "data1",
              "a2",
            ],
            answer: 0,
            explanation:
              "hargaTotal langsung menjelaskan isinya, sedangkan x, data1, dan a2 tidak memberi petunjuk apa pun.",
          },
        ],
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
        body: [
          {
            heading: "Tipe data dasar",
            paragraphs: [
              "Setiap nilai di JavaScript punya tipe. Tipe yang paling sering kamu pakai adalah string untuk teks, number untuk angka, dan boolean untuk nilai benar atau salah. String selalu ditulis di dalam tanda kutip, sedangkan number ditulis tanpa kutip.",
              "Ada juga null yang berarti sengaja kosong, dan undefined yang berarti nilai belum diisi. Keduanya sama-sama berarti tidak ada nilai, tapi penyebabnya berbeda: null diisi dengan sengaja, undefined muncul karena variabel belum diberi nilai.",
            ],
          },
          {
            heading: "Memeriksa tipe dengan typeof",
            paragraphs: [
              "Untuk mengetahui tipe sebuah nilai, pakai operator typeof. Tulis typeof diikuti nilai atau nama variabelnya, dan JavaScript akan mengembalikan nama tipenya sebagai string.",
              "typeof berguna saat kamu ragu apakah sebuah nilai itu angka atau teks. Ini penting karena angka 20 dan teks 20 terlihat sama di layar, tapi perilakunya berbeda saat dihitung.",
            ],
          },
          {
            heading: "Mengubah tipe data",
            paragraphs: [
              "Kadang kamu perlu mengubah tipe data, misalnya mengubah teks 42 dari input form menjadi angka supaya bisa dihitung. Caranya memakai Number untuk menjadi angka dan String untuk menjadi teks.",
              "Hati-hati saat mengubah teks menjadi angka. Kalau teksnya bukan angka, seperti halo, hasilnya NaN yang berarti Not a Number. Selalu periksa hasilnya sebelum dipakai untuk berhitung.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `const nama = "Iksan";
const umur = 20;
const sudahLulus = false;
console.log(typeof nama);
console.log(typeof umur);
console.log(typeof sudahLulus);`,
          note: "Console menampilkan tiga baris: string, number, lalu boolean. Perhatikan umur ditulis tanpa tanda kutip sehingga tipenya number, bukan string.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di console?",
          "options": [
            "string\nnumber\nboolean",
            "string\nstring\nstring",
            "number\nnumber\nboolean",
            "teks\nangka\nboolean"
          ],
          "answer": 0,
          "explanation": "nama berisi teks jadi string, umur berisi angka jadi number, sudahLulus berisi false jadi boolean."
        },
        exercise: {
          language: "javascript",
          instructions:
            "Buat tiga variabel const: teks berisi sebuah kata, angka berisi sebuah bilangan, dan aktif berisi nilai true. Lalu tampilkan tipe masing-masing dengan console.log dan typeof.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan tiga baris: string, number, dan boolean.",
          hints: ["Tipe data bisa dicek dengan typeof, hasilnya berupa teks.", "Tulis const teks = \"kata\"; const angka = 7; dan const aktif = true; lalu console.log(typeof teks); dan seterusnya."],
          checks: [
            { label: "Ada variabel const di kodemu", kind: "code", needle: "const" },
            { label: "Ada typeof di kodemu", kind: "code", needle: "typeof" },
            { label: "Ada nilai boolean true di kodemu", kind: "code", needle: "true" },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Isi umur sebagai ANGKA, bukan teks.",
          code: "let umur = ____;",
          options: ["20", "\"20\"", "true", "null"],
          answer: 0,
        },
        quiz: [
          {
            question: 'Apa hasil dari typeof "20"?',
            options: [
              "string",
              "number",
              "boolean",
              "undefined",
            ],
            answer: 0,
            explanation:
              "Tanda kutip membuat 20 menjadi string, walau isinya terlihat seperti angka.",
          },
          {
            question: "Apa beda null dan undefined?",
            options: [
              "null sengaja dikosongkan, undefined berarti belum diberi nilai",
              "Keduanya sama persis",
              "null untuk angka, undefined untuk teks",
              "undefined hanya ada di HTML",
            ],
            answer: 0,
            explanation:
              "null adalah nilai kosong yang diisi dengan sengaja, sedangkan undefined muncul saat variabel belum diberi nilai.",
          },
          {
            question: 'Apa hasil dari Number("42")?',
            options: [
              "42 sebagai number",
              '"42" sebagai string',
              "NaN",
              "undefined",
            ],
            answer: 0,
            explanation:
              "Number mengubah teks 42 menjadi angka 42 sehingga bisa dipakai untuk berhitung.",
          },
        ],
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
        body: [
          {
            heading: "Operator aritmatika",
            paragraphs: [
              "Operator aritmatika dipakai untuk berhitung: tambah dengan +, kurang dengan -, kali dengan *, bagi dengan /, dan sisa bagi dengan %. Sisa bagi berguna untuk memeriksa apakah sebuah angka genap atau ganjil.",
              "Ada juga operator penugasan singkat seperti += yang berarti tambah lalu simpan kembali. Menulis skor += 10 sama artinya dengan skor = skor + 10, hanya lebih pendek dan lebih mudah dibaca.",
            ],
          },
          {
            heading: "Sama dengan longgar dan ketat",
            paragraphs: [
              "JavaScript punya dua cara membandingkan kesamaan: == yang longgar dan === yang ketat. Operator == mengubah tipe data dulu sebelum membandingkan, sehingga 5 == 5 bernilai true walau satunya teks dan satunya angka.",
              "Operator === tidak mengubah tipe data, jadi 5 === 5 bernilai false. Karena perilaku == sering membingungkan, biasakan selalu memakai === supaya perbandinganmu bisa ditebak hasilnya.",
            ],
          },
          {
            heading: "Operator logika AND dan OR",
            paragraphs: [
              "Operator logika menggabungkan beberapa kondisi menjadi satu. AND ditulis && dan bernilai true hanya kalau semua kondisinya true. OR ditulis || dan bernilai true kalau salah satu kondisinya true.",
              "Contohnya, syarat masuk bioskop bisa ditulis umur >= 13 && punyaTiket. Keduanya harus benar supaya hasilnya true. Operator ! membalik nilai: !true menjadi false, dan sebaliknya.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `const a = 10;
const b = 3;
console.log(a + b);
console.log(a % b);
console.log(a === 10 && b < 5);`,
          note: "Console menampilkan tiga baris: 13, 1, lalu true. Baris kedua adalah sisa bagi 10 dibagi 3, dan baris ketiga menggabungkan dua perbandingan dengan &&.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di console?",
          "options": [
            "13\n1\ntrue",
            "13\n3\ntrue",
            "13\n1\nfalse",
            "10\n3\ntrue"
          ],
          "answer": 0,
          "explanation": "10 + 3 = 13, sisa bagi 10 dibagi 3 adalah 1, dan 10 sama dengan 10 serta 3 kurang dari 5 jadi true."
        },
        exercise: {
          language: "javascript",
          instructions:
            "Buat dua const angka, misalnya x dengan nilai 8 dan y dengan nilai 4. Tampilkan hasil x ditambah y, hasil x dikali y, dan hasil perbandingan x lebih besar dari 0 dan y lebih besar dari 0 dengan operator &&.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan tiga baris: 12, 32, lalu true.",
          hints: ["Satu baris console.log bisa menampilkan beberapa hasil sekaligus.", "Tulis const x = 8; dan const y = 4; lalu console.log(x + y); console.log(x * y); dan console.log(x > 0 && y > 0)."],
          checks: [
            { label: "Ada penjumlahan dengan operator +", kind: "code", needle: "+" },
            { label: "Ada perkalian dengan operator *", kind: "code", needle: "*" },
            { label: "Ada operator logika &&", kind: "code", needle: "&&" },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Operator apa yang membuat 10 dibagi 3 bersisa 1?",
          code: "let hasil = 10 ____ 3; // 1",
          options: ["%", "+", "-", "*"],
          answer: 0,
        },
        quiz: [
          {
            question: "Berapa hasil dari 10 % 3?",
            options: [
              "1",
              "3",
              "0",
              "3.33",
            ],
            answer: 0,
            explanation:
              "10 dibagi 3 adalah 3 sisa 1, jadi operator % mengembalikan 1.",
          },
          {
            question: 'Kenapa 5 === "5" bernilai false?',
            options: [
              "Karena tipenya berbeda, number dan string",
              "Karena angkanya berbeda",
              "Karena === hanya untuk teks",
              "Karena 5 lebih kecil dari 5",
            ],
            answer: 0,
            explanation:
              "Operator === membandingkan tipe data juga, dan number tidak sama dengan string.",
          },
          {
            question: "Kapan true && false bernilai true?",
            options: [
              "Tidak pernah",
              "Selalu",
              "Kalau dibalik urutannya",
              "Kalau ditulis dengan kurung",
            ],
            answer: 0,
            explanation:
              "AND hanya true kalau semua bagiannya true, jadi true && false selalu false.",
          },
        ],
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
        body: [
          {
            heading: "if dan else",
            paragraphs: [
              "Percabangan if membuat program memilih jalan berdasarkan kondisi. Kalau kondisi di dalam kurung bernilai true, blok kode di dalam if dijalankan. Kalau false, program melewatinya.",
              "Tambahkan else untuk menyiapkan jalan alternatif saat kondisi tidak terpenuhi. Dengan if dan else, program selalu punya jawaban untuk dua kemungkinan: kondisi benar atau kondisi salah.",
            ],
          },
          {
            heading: "else if dan switch",
            paragraphs: [
              "Kalau kemungkinannya lebih dari dua, tambahkan else if di antara if dan else. Program memeriksa kondisi satu per satu dari atas ke bawah, dan menjalankan blok pertama yang kondisinya true.",
              "Untuk memeriksa satu nilai terhadap banyak kemungkinan yang tetap, switch bisa lebih rapi daripada else if berantai. Setiap case diakhiri break supaya program tidak lanjut ke case berikutnya.",
            ],
          },
          {
            heading: "Operator ternary",
            paragraphs: [
              "Operator ternary adalah cara singkat menulis if dan else dalam satu baris. Bentuknya kondisi ? nilaiJikaTrue : nilaiJikaFalse, contohnya umur >= 17 ? Dewasa : Anak.",
              "Ternary cocok untuk kondisi sederhana yang hasilnya hanya dua pilihan. Kalau logikanya panjang atau butuh beberapa baris kode, tetap pakai if dan else supaya mudah dibaca.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `const nilai = 85;
if (nilai >= 90) {
  console.log("Nilai A");
} else if (nilai >= 75) {
  console.log("Nilai B");
} else {
  console.log("Nilai C");
}`,
          note: "Nilai 85 tidak mencapai 90, tapi mencapai 75, jadi console menampilkan: Nilai B. Coba ubah nilai menjadi 95 dan lihat hasilnya berubah.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di console?",
          "options": [
            "Nilai B",
            "Nilai A",
            "Nilai C",
            "Tidak ada yang tampil"
          ],
          "answer": 0,
          "explanation": "nilai 85 tidak mencapai 90 tapi mencapai 75, jadi cabang else if kedua yang jalan."
        },
        exercise: {
          language: "javascript",
          instructions:
            "Buat const umur dengan nilai bebas. Tulis if dan else: kalau umur lebih besar atau sama dengan 17, tampilkan Boleh membuat KTP, kalau tidak tampilkan Belum boleh membuat KTP.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan Boleh membuat KTP kalau umur 17 atau lebih, dan Belum boleh membuat KTP kalau umur di bawah 17.",
          hints: ["Percabangan if dan else memakai perbandingan untuk memilih satu dari dua jalur.", "Tulis const umur = 18; lalu if (umur >= 17) { console.log(\"Boleh membuat KTP\"); } else { console.log(\"Belum boleh membuat KTP\"); }."],
          checks: [
            { label: "Ada percabangan if di kodemu", kind: "code", needle: "if" },
            { label: "Ada else di kodemu", kind: "code", needle: "else" },
            { label: "Ada perbandingan >= di kodemu", kind: "code", needle: ">=" },
          ],
        },
        tapExercise: {
          kind: "order",
          prompt: "Susun percabangan umur yang benar.",
          blocks: ["if (umur >= 17) {", "console.log(\"Boleh masuk\");", "} else {", "console.log(\"Belum boleh\");", "}"],
        },
        quiz: [
          {
            question: "Kapan blok kode di dalam if dijalankan?",
            options: [
              "Saat kondisinya bernilai true",
              "Saat kondisinya bernilai false",
              "Selalu, apa pun kondisinya",
              "Hanya saat program pertama dijalankan",
            ],
            answer: 0,
            explanation:
              "Blok if hanya dijalankan kalau kondisi di dalam kurungnya bernilai true.",
          },
          {
            question: 'Apa hasil dari umur >= 17 ? "Dewasa" : "Anak" kalau umur bernilai 15?',
            options: [
              "Anak",
              "Dewasa",
              "true",
              "false",
            ],
            answer: 0,
            explanation:
              "15 tidak mencapai 17, jadi kondisi false dan ternary mengembalikan nilai setelah titik dua, yaitu Anak.",
          },
          {
            question: "Kapan switch lebih cocok dipakai daripada else if berantai?",
            options: [
              "Saat satu nilai dibandingkan dengan banyak kemungkinan tetap",
              "Saat kondisinya memakai &&",
              "Saat nilainya selalu berubah",
              "Saat hanya ada dua kemungkinan",
            ],
            answer: 0,
            explanation:
              "switch lebih rapi untuk memeriksa satu nilai terhadap banyak kemungkinan yang sudah diketahui.",
          },
        ],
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
        body: [
          {
            heading: "Loop for",
            paragraphs: [
              "Loop for dipakai saat kamu sudah tahu berapa kali pengulangan harus berjalan. Di dalam kurungnya ada tiga bagian: nilai awal, kondisi berhenti, dan langkah perubahan di setiap putaran.",
              "Contoh klasiknya adalah for (let i = 1; i <= 5; i++). Variabel i mulai dari 1, loop berjalan selama i tidak lebih dari 5, dan i bertambah satu di setiap putaran. Setelah i menjadi 6, loop berhenti.",
            ],
          },
          {
            heading: "Loop while",
            paragraphs: [
              "Loop while dipakai saat jumlah pengulangan belum diketahui, tapi kamu tahu kondisi berhentinya. Selama kondisi bernilai true, blok kode di dalamnya terus diulang.",
              "Loop while berbahaya kalau kondisinya tidak pernah menjadi false, karena program akan berputar selamanya. Pastikan selalu ada sesuatu di dalam loop yang mengubah kondisi menuju berhenti.",
            ],
          },
          {
            heading: "break dan continue",
            paragraphs: [
              "Perintah break menghentikan loop sepenuhnya dan keluar dari loop, walau kondisinya masih true. Perintah ini dipakai misalnya saat kamu sudah menemukan yang dicari dan tidak perlu melanjutkan.",
              "Perintah continue berbeda: ia hanya melewati sisa putaran saat ini, lalu lanjut ke putaran berikutnya. Loop tetap berjalan, hanya satu putaran yang dilewati.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `for (let i = 1; i <= 5; i++) {
  console.log("Putaran ke-" + i);
}`,
          note: "Console menampilkan lima baris: Putaran ke-1 sampai Putaran ke-5. Coba ubah angka 5 menjadi 3 dan lihat jumlah barisnya berubah.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di console?",
          "options": [
            "Putaran ke-1\nPutaran ke-2\nPutaran ke-3\nPutaran ke-4\nPutaran ke-5",
            "Putaran ke-1\nPutaran ke-2\nPutaran ke-3",
            "Putaran ke-0\nPutaran ke-1\nPutaran ke-2\nPutaran ke-3\nPutaran ke-4",
            "Putaran ke-1\nPutaran ke-2\nPutaran ke-3\nPutaran ke-4\nPutaran ke-5\nPutaran ke-6"
          ],
          "answer": 0,
          "explanation": "Loop mulai dari i = 1 dan berhenti saat i melewati 5, jadi ada lima putaran."
        },
        exercise: {
          language: "javascript",
          instructions:
            "Tulis loop for yang menampilkan angka 1 sampai 10 dengan console.log. Pakai continue supaya angka 5 dilewati dan tidak ditampilkan.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan angka 1, 2, 3, 4, 6, 7, 8, 9, dan 10, masing-masing di baris sendiri. Angka 5 tidak muncul.",
          hints: ["Loop for menghitung dari angka awal sampai batas, continue melompati satu putaran.", "Tulis for (let i = 1; i <= 10; i++) { if (i === 5) { continue; } console.log(i); }."],
          checks: [
            { label: "Ada loop for di kodemu", kind: "code", needle: "for" },
            { label: "Ada continue di kodemu", kind: "code", needle: "continue" },
            { label: "Ada console.log di kodemu", kind: "code", needle: "console.log" },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Lengkapi loop supaya i bertambah satu tiap putaran.",
          code: "for (let i = 0; i < 3; ____) {\n  console.log(i);\n}",
          options: ["i++", "i--", "i = 0", "i + 1"],
          answer: 0,
        },
        quiz: [
          {
            question: "Berapa kali for (let i = 0; i < 3; i++) menjalankan bloknya?",
            options: [
              "3 kali",
              "4 kali",
              "2 kali",
              "Tidak pernah",
            ],
            answer: 0,
            explanation:
              "i berjalan dari 0, 1, lalu 2. Saat i menjadi 3, kondisi i < 3 sudah false dan loop berhenti.",
          },
          {
            question: "Kapan loop while cocok dipakai?",
            options: [
              "Saat jumlah pengulangan belum diketahui tapi kondisi berhentinya jelas",
              "Saat jumlah pengulangan sudah pasti",
              "Saat tidak ada kondisi sama sekali",
              "Saat hanya butuh satu kali jalan",
            ],
            answer: 0,
            explanation:
              "while cocok untuk pengulangan yang jumlahnya belum diketahui, selama ada kondisi yang akhirnya menjadi false.",
          },
          {
            question: "Apa yang dilakukan break di dalam loop?",
            options: [
              "Menghentikan loop sepenuhnya",
              "Melewati satu putaran saja",
              "Mengulang loop dari awal",
              "Menambah satu putaran",
            ],
            answer: 0,
            explanation:
              "break keluar dari loop dan program lanjut ke baris setelah loop. Melewati satu putaran adalah tugas continue.",
          },
        ],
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
        body: [
          {
            heading: "Apa itu fungsi",
            paragraphs: [
              "Fungsi adalah blok kode yang diberi nama supaya bisa dipakai berulang kali. Kamu menulis logikanya sekali di dalam fungsi, lalu memanggil namanya setiap kali logika itu dibutuhkan.",
              "Tanpa fungsi, kode yang sama harus ditulis ulang di banyak tempat. Kalau ada yang perlu diubah, kamu harus mengubah semuanya satu per satu. Dengan fungsi, perubahan cukup dilakukan di satu tempat.",
            ],
          },
          {
            heading: "Parameter dan return",
            paragraphs: [
              "Parameter adalah data yang dikirim ke dalam fungsi saat dipanggil. Fungsi luasPersegiPanjang(panjang, lebar) menerima dua parameter, dan nilai yang dikirim saat pemanggilan bisa berbeda-beda setiap kali.",
              "Return value adalah hasil yang dikembalikan fungsi ke pemanggilnya. Tanpa return, fungsi hanya menjalankan perintah di dalamnya. Dengan return, hasil hitungan bisa disimpan ke variabel atau dipakai di baris berikutnya.",
            ],
          },
          {
            heading: "Scope variabel",
            paragraphs: [
              "Variabel yang dibuat di dalam fungsi hanya hidup di dalam fungsi itu. Di luar fungsi, variabel tersebut tidak dikenal. Ini disebut scope, atau wilayah berlakunya variabel.",
              "Scope membuat kode lebih aman karena variabel di dalam satu fungsi tidak akan bertabrakan dengan variabel bernama sama di tempat lain. Kalau butuh nilai dari dalam fungsi, kembalikan lewat return.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `function luasPersegiPanjang(panjang, lebar) {
  return panjang * lebar;
}
const luas = luasPersegiPanjang(5, 3);
console.log("Luasnya " + luas);`,
          note: "Fungsi menerima panjang 5 dan lebar 3, lalu mengembalikan 15. Console menampilkan: Luasnya 15. Coba panggil lagi dengan angka lain.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di console?",
          "options": [
            "Luasnya 15",
            "Luasnya 8",
            "Luasnya 53",
            "15"
          ],
          "answer": 0,
          "explanation": "Fungsi mengalikan 5 dengan 3, hasilnya 15, lalu digabung ke teks Luasnya."
        },
        exercise: {
          language: "javascript",
          instructions:
            "Buat fungsi sapa yang menerima satu parameter nama dan mengembalikan teks Halo, diikuti nama tersebut. Panggil fungsi itu dengan namamu dan tampilkan hasilnya dengan console.log.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan sapaan Halo, diikuti namamu, misalnya Halo, Iksan.",
          hints: ["Fungsi menerima parameter dan mengembalikan teks dengan return.", "Tulis function sapa(nama) { return \"Halo, \" + nama; } lalu console.log(sapa(\"namamu\"))."],
          checks: [
            { label: "Ada deklarasi function di kodemu", kind: "code", needle: "function" },
            { label: "Ada return di kodemu", kind: "code", needle: "return" },
            { label: "Fungsi sapa dipanggil di kodemu", kind: "code", needle: "sapa(" },
          ],
        },
        tapExercise: {
          kind: "order",
          prompt: "Susun definisi fungsi lalu panggil fungsinya.",
          blocks: ["function sapa(nama) {", "return \"Halo \" + nama;", "}", "sapa(\"Iksan\");"],
        },
        quiz: [
          {
            question: "Apa gunanya return di dalam fungsi?",
            options: [
              "Mengembalikan hasil ke pemanggil fungsi",
              "Menghentikan seluruh program",
              "Menampilkan pesan di layar",
              "Membuat variabel baru di luar fungsi",
            ],
            answer: 0,
            explanation:
              "return mengirimkan nilai hasil fungsi kembali ke baris yang memanggilnya.",
          },
          {
            question: "Apa itu parameter fungsi?",
            options: [
              "Data yang dikirim ke fungsi saat dipanggil",
              "Nama file tempat fungsi disimpan",
              "Hasil akhir dari fungsi",
              "Jumlah baris di dalam fungsi",
            ],
            answer: 0,
            explanation:
              "Parameter adalah nilai masukan yang diterima fungsi saat dipanggil, misalnya panjang dan lebar.",
          },
          {
            question: "Apa yang terjadi pada variabel yang dibuat di dalam fungsi?",
            options: [
              "Hanya bisa dipakai di dalam fungsi itu",
              "Bisa dipakai di seluruh program",
              "Tersimpan otomatis di browser",
              "Menjadi variabel global selamanya",
            ],
            answer: 0,
            explanation:
              "Variabel di dalam fungsi punya scope lokal dan tidak dikenal di luar fungsi tersebut.",
          },
        ],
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
        body: [
          {
            heading: "Apa itu array",
            paragraphs: [
              "Array adalah cara menyimpan banyak nilai dalam satu variabel. Nilainya ditulis di dalam kurung siku dan dipisah koma, contohnya const buah = [apel, mangga, jeruk].",
              "Setiap nilai di array punya nomor urut yang disebut indeks, dan indeks dimulai dari 0, bukan 1. Jadi buah[0] adalah apel, buah[1] adalah mangga, dan buah[2] adalah jeruk.",
            ],
          },
          {
            heading: "Menambah dan menghapus isi",
            paragraphs: [
              "Method push menambahkan nilai baru di akhir array, dan pop menghapus nilai terakhir. Keduanya mengubah array aslinya, jadi setelah push, panjang array bertambah satu.",
              "Panjang array bisa dicek dengan properti length. Properti ini sering dipakai di loop for supaya loop berjalan tepat sebanyak isi array, tanpa perlu menghitung manual.",
            ],
          },
          {
            heading: "map dan filter",
            paragraphs: [
              "Method map membuat array baru dengan mengubah setiap isinya memakai fungsi yang kamu berikan. Misalnya map bisa mengubah semua nama buah menjadi huruf besar tanpa mengubah array aslinya.",
              "Method filter membuat array baru yang hanya berisi nilai yang lolos syarat. Misalnya filter bisa mengambil hanya angka genap dari array angka. map dan filter tidak mengubah array asli, mereka mengembalikan array baru.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `const buah = ["apel", "mangga", "jeruk"];
buah.push("pisang");
const hurufBesar = buah.map(function (item) {
  return item.toUpperCase();
});
console.log(hurufBesar);`,
          note: "Setelah push, array berisi empat buah. map mengubah semuanya menjadi huruf besar, jadi console menampilkan: [APEL, MANGGA, JERUK, PISANG].",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di console?",
          "options": [
            "[\"APEL\",\"MANGGA\",\"JERUK\",\"PISANG\"]",
            "[\"apel\",\"mangga\",\"jeruk\",\"pisang\"]",
            "[\"APEL\",\"MANGGA\",\"JERUK\"]",
            "APEL, MANGGA, JERUK, PISANG"
          ],
          "answer": 0,
          "explanation": "push menambah pisang, lalu map mengubah semua item menjadi huruf besar."
        },
        exercise: {
          language: "javascript",
          instructions:
            "Buat const angka berisi array [1, 2, 3, 4, 5]. Pakai filter dengan syarat angka % 2 === 0 untuk mengambil hanya angka genap, simpan hasilnya, lalu tampilkan dengan console.log.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan array [2, 4], yaitu angka genap dari array awal.",
          hints: ["Filter mengembalikan array baru berisi elemen yang lolos syarat.", "Tulis const angka = [1, 2, 3, 4, 5]; lalu const genap = angka.filter(function (n) { return n % 2 === 0; }); dan console.log(genap)."],
          checks: [
            { label: "Ada method filter di kodemu", kind: "code", needle: "filter" },
            { label: "Ada operator sisa bagi % di kodemu", kind: "code", needle: "%" },
            { label: "Ada console.log di kodemu", kind: "code", needle: "console.log" },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Indeks array dimulai dari 0. Indeks berapa untuk \"jeruk\"?",
          code: "let buah = [\"apel\", \"jeruk\"];\nconsole.log(buah[____]); // jeruk",
          options: ["1", "0", "2", "-1"],
          answer: 0,
        },
        quiz: [
          {
            question: "Berapa indeks dari nilai pertama di sebuah array?",
            options: [
              "0",
              "1",
              "-1",
              "Tergantung panjang array",
            ],
            answer: 0,
            explanation:
              "Indeks array selalu dimulai dari 0, jadi nilai pertama ada di indeks 0.",
          },
          {
            question: "Apa yang dilakukan push pada array?",
            options: [
              "Menambahkan nilai baru di akhir array",
              "Menghapus nilai pertama array",
              "Mengurutkan isi array",
              "Membalik urutan isi array",
            ],
            answer: 0,
            explanation:
              "push menambahkan satu nilai di akhir array dan panjang array bertambah satu.",
          },
          {
            question: "Apa beda map dan filter?",
            options: [
              "map mengubah setiap nilai, filter hanya mengambil nilai yang lolos syarat",
              "map menghapus nilai, filter menambah nilai",
              "map hanya untuk teks, filter hanya untuk angka",
              "Keduanya melakukan hal yang sama",
            ],
            answer: 0,
            explanation:
              "map mengubah semua isi menjadi nilai baru, sedangkan filter memilih isi yang memenuhi syarat.",
          },
        ],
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
        body: [
          {
            heading: "Apa itu object",
            paragraphs: [
              "Object adalah cara mengelompokkan data yang saling berhubungan ke dalam satu wadah. Data disimpan sebagai pasangan nama dan nilai yang disebut properti, contohnya nama: Iksan dan kelas: X.",
              "Kalau array cocok untuk daftar nilai yang sejenis, object cocok untuk satu hal yang punya banyak keterangan. Sebuah siswa punya nama, kelas, dan umur, dan ketiganya lebih masuk akal disimpan dalam satu object daripada tiga variabel terpisah.",
            ],
          },
          {
            heading: "Mengakses dan mengubah properti",
            paragraphs: [
              "Properti diakses dengan notasi titik, misalnya siswa.nama. Kamu juga bisa mengubah nilainya dengan cara yang sama, misalnya siswa.umur = 21, dan nilai lama akan tertimpa.",
              "Properti baru bisa ditambahkan kapan saja dengan cara yang sama: tulis nama properti yang belum ada, lalu beri nilai. Object di JavaScript fleksibel dan bisa berubah bentuk setelah dibuat.",
            ],
          },
          {
            heading: "Object di dalam array",
            paragraphs: [
              "Object dan array sering dipakai bersama. Misalnya daftar siswa bisa disimpan sebagai array yang isinya object, di mana setiap object mewakili satu siswa dengan nama dan kelasnya.",
              "Untuk membaca isinya, gabungkan keduanya: daftarSiswa[0] mengambil object siswa pertama, dan daftarSiswa[0].nama mengambil namanya. Kombinasi ini adalah dasar dari hampir semua data di aplikasi web.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `const siswa = {
  nama: "Iksan",
  kelas: "X",
  umur: 20,
};
siswa.umur = 21;
console.log(siswa.nama + " kelas " + siswa.kelas + ", umur " + siswa.umur);`,
          note: "Properti umur diubah dari 20 menjadi 21 sebelum ditampilkan. Console menampilkan: Iksan kelas X, umur 21.",
        },
        prediction: {
          "prompt": "Kode contoh ini dijalankan. Apa yang tampil di console?",
          "options": [
            "Iksan kelas X, umur 21",
            "Iksan kelas X, umur 20",
            "Iksan umur 21",
            "Iksan kelas X"
          ],
          "answer": 0,
          "explanation": "umur diubah dari 20 menjadi 21 sebelum ditampilkan."
        },
        exercise: {
          language: "javascript",
          instructions:
            "Buat const buku berupa object dengan properti judul, penulis, dan halaman. Ubah nilai halaman menjadi 250, lalu tampilkan judul dan penulis buku itu dengan console.log.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan judul dan penulis buku yang kamu buat, misalnya Laskar Pelangi oleh Andrea Hirata.",
          hints: ["Properti object bisa diubah nilainya dengan tanda sama dengan.", "Tulis const buku = { judul: \"...\", penulis: \"...\", halaman: 100 }; lalu buku.halaman = 250; dan console.log(buku.judul); console.log(buku.penulis)."],
          checks: [
            { label: "Ada properti judul di kodemu", kind: "code", needle: "judul" },
            { label: "Ada properti penulis di kodemu", kind: "code", needle: "penulis" },
            { label: "Ada console.log di kodemu", kind: "code", needle: "console.log" },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Baca properti nama dari object siswa.",
          code: "let siswa = { nama: \"Iksan\", umur: 20 };\nconsole.log(siswa.____); // Iksan",
          options: ["nama", "umur", "siswa", "20"],
          answer: 0,
        },
        quiz: [
          {
            question: "Bagaimana cara mengakses properti nama dari object siswa?",
            options: [
              "siswa.nama",
              "siswa(nama)",
              "siswa->nama",
              "nama.siswa",
            ],
            answer: 0,
            explanation:
              "Notasi titik dipakai untuk mengakses properti object, misalnya siswa.nama.",
          },
          {
            question: "Bagaimana cara mengubah nilai properti umur di object siswa?",
            options: [
              "siswa.umur = 21",
              "siswa[umur] == 21",
              "umur.siswa = 21",
              "siswa.umur == 21",
            ],
            answer: 0,
            explanation:
              "Penugasan memakai satu tanda sama dengan: siswa.umur = 21 mengganti nilai properti umur.",
          },
          {
            question: "Apa bentuk data yang cocok untuk daftar berisi banyak siswa?",
            options: [
              "Array yang isinya object",
              "Satu string panjang",
              "Satu number besar",
              "Boolean true atau false",
            ],
            answer: 0,
            explanation:
              "Array berisi object cocok untuk daftar: tiap object mewakili satu siswa dengan propertinya sendiri.",
          },
        ],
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
        body: [
          {
            heading: "Apa itu DOM",
            paragraphs: [
              "DOM adalah singkatan dari Document Object Model, yaitu gambaran halaman web dalam bentuk object yang bisa dibaca dan diubah JavaScript. Setiap tag HTML menjadi satu node di dalam DOM.",
              "Dengan DOM, JavaScript bisa mengubah halaman setelah halaman dimuat: mengganti teks, mengubah warna, menambah elemen baru, atau menghapus elemen yang tidak dibutuhkan lagi.",
            ],
          },
          {
            heading: "Memilih elemen dengan querySelector",
            paragraphs: [
              "Langkah pertama memanipulasi DOM adalah memilih elemen yang mau diubah. Method document.querySelector memakai selector CSS, jadi querySelector(h1) memilih heading pertama dan querySelector(#pesan) memilih elemen dengan id pesan.",
              "Hasilnya disimpan ke variabel supaya bisa dipakai berkali-kali. Kalau tidak ada elemen yang cocok, querySelector mengembalikan null, jadi pastikan selectornya benar sebelum memakai hasilnya.",
            ],
          },
          {
            heading: "Mengubah dan menambah elemen",
            paragraphs: [
              "Teks elemen diubah lewat properti textContent. Menulis judul.textContent = Halo baru akan mengganti isi teks elemen tersebut di layar, tanpa mengubah tag HTML lainnya.",
              "Elemen baru dibuat dengan document.createElement, lalu ditempel dengan appendChild. Untuk menghapus elemen, pakai method remove pada elemen yang mau dihapus. Ketiganya adalah alat dasar untuk membuat halaman yang berubah-ubah.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `const judul = document.querySelector("h1");
judul.textContent = "Halo dari JavaScript";
console.log(judul.textContent);`,
          note: "Di browser, baris kedua mengubah teks heading di halaman menjadi Halo dari JavaScript. Di preview Codexa, DOM contoh terbatas, jadi preview JS hanya menampilkan output console.log di dalam kotak pre: Halo dari JavaScript.",
        },
        exercise: {
          language: "javascript",
          instructions:
            "Pilih elemen dengan id pesan memakai document.querySelector, lalu ubah textContent-nya menjadi Belajar DOM itu seru. Terakhir, tampilkan isi textContent tersebut dengan console.log.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan teks Belajar DOM itu seru. Di browser, teks elemen dengan id pesan juga berubah menjadi teks yang sama.",
          hints: ["Pilih elemen dulu dengan querySelector, baru ubah isinya.", "Tulis document.querySelector(\"#pesan\").textContent = \"Belajar DOM itu seru\"; lalu console.log(document.querySelector(\"#pesan\").textContent)."],
          checks: [
            { label: "Ada querySelector di kodemu", kind: "code", needle: "querySelector" },
            { label: "Ada textContent di kodemu", kind: "code", needle: "textContent" },
            { label: "Ada console.log di kodemu", kind: "code", needle: "console.log" },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Method apa yang memilih elemen berdasarkan id?",
          code: "document.____(\"pesan\").textContent = \"Halo\";",
          options: ["getElementById", "querySelector", "getElement", "findById"],
          answer: 0,
        },
        quiz: [
          {
            question: "Apa yang dilakukan document.querySelector?",
            options: [
              "Memilih elemen pertama yang cocok dengan selector CSS",
              "Membuat elemen baru di halaman",
              "Menghapus semua elemen di halaman",
              "Mengubah warna latar halaman",
            ],
            answer: 0,
            explanation:
              "querySelector mencari elemen pertama yang cocok dengan selector yang diberikan dan mengembalikannya.",
          },
          {
            question: "Properti apa yang dipakai untuk mengubah teks sebuah elemen?",
            options: [
              "textContent",
              "textColor",
              "innerImage",
              "textSize",
            ],
            answer: 0,
            explanation:
              "textContent berisi teks di dalam elemen, dan mengubahnya akan mengganti teks yang tampil di layar.",
          },
          {
            question: "Method apa yang dipakai untuk membuat elemen baru?",
            options: [
              "document.createElement",
              "document.newElement",
              "document.makeTag",
              "document.buildElement",
            ],
            answer: 0,
            explanation:
              "createElement membuat elemen baru yang kemudian bisa ditempel ke halaman dengan appendChild.",
          },
        ],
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
        body: [
          {
            heading: "Apa itu event",
            paragraphs: [
              "Event adalah kejadian yang terjadi di halaman, seperti klik mouse, ketikan keyboard, atau pengiriman form. JavaScript bisa mendengarkan kejadian ini lalu menjalankan kode sebagai tanggapan.",
              "Tanpa event, halaman hanya bisa menampilkan konten dan menunggu. Dengan event, halaman menjadi percakapan dua arah: pengguna berbuat sesuatu, dan halaman merespons.",
            ],
          },
          {
            heading: "Menambahkan event listener",
            paragraphs: [
              "Event listener dipasang dengan method addEventListener. Method ini menerima dua hal: nama event yang didengarkan, misalnya click, dan fungsi yang dijalankan saat event itu terjadi.",
              "Fungsi yang dipasang sebagai listener tidak langsung dijalankan. Ia hanya disimpan, lalu browser memanggilnya setiap kali event terjadi. Satu elemen bisa punya banyak listener untuk event yang berbeda.",
            ],
          },
          {
            heading: "Event form dan preventDefault",
            paragraphs: [
              "Saat form dikirim, browser punya perilaku bawaan: memuat ulang halaman dan mengirim data ke server. Perilaku ini sering tidak diinginkan saat kamu ingin memeriksa data dulu dengan JavaScript.",
              "Untuk menghentikannya, panggil event.preventDefault di dalam listener submit. Setelah itu halaman tidak memuat ulang, dan kamu bebas memeriksa isian form atau menampilkan pesan error sendiri.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `const tombol = document.querySelector("button");
tombol.addEventListener("click", function () {
  console.log("Tombol diklik");
});`,
          note: "Di browser, setiap kali tombol diklik, console menampilkan: Tombol diklik. Di preview Codexa, DOM contoh terbatas, jadi listener tidak bisa diklik di sini dan preview JS hanya menampilkan output console.log yang sudah terjadi di dalam kotak pre.",
        },
        exercise: {
          language: "javascript",
          instructions:
            "Pilih tombol dengan id tombol-sapa memakai document.querySelector. Tambahkan addEventListener untuk event click yang menampilkan console.log berisi teks Halo, tombol diklik.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Di browser, setiap klik pada tombol menampilkan Halo, tombol diklik di console. Di preview Codexa, tidak ada output sampai tombol diklik, karena listener hanya berjalan saat event terjadi.",
          hints: ["Event dipasang dengan addEventListener, nama event click tanpa awalan on.", "Tulis document.querySelector(\"#tombol-sapa\").addEventListener(\"click\", function () { console.log(\"Halo, tombol diklik!\"); });."],
          checks: [
            { label: "Ada querySelector di kodemu", kind: "code", needle: "querySelector" },
            { label: "Ada addEventListener di kodemu", kind: "code", needle: "addEventListener" },
            { label: "Ada event click di kodemu", kind: "code", needle: "click" },
          ],
        },
        tapExercise: {
          kind: "blank",
          prompt: "Method apa yang memasang pendengar event klik pada tombol?",
          code: "tombol.____(\"click\", () => {\n  alert(\"Diklik!\");\n});",
          options: ["addEventListener", "onClick", "addEvent", "listen"],
          answer: 0,
        },
        quiz: [
          {
            question: "Method apa yang dipakai untuk mendengarkan event pada elemen?",
            options: [
              "addEventListener",
              "onEvent",
              "listenEvent",
              "attachClick",
            ],
            answer: 0,
            explanation:
              "addEventListener memasang fungsi yang dijalankan saat event tertentu terjadi pada elemen.",
          },
          {
            question: "Kapan fungsi di dalam addEventListener dijalankan?",
            options: [
              "Saat event yang didengarkan terjadi",
              "Segera setelah halaman dimuat",
              "Satu kali setiap detik",
              "Saat browser ditutup",
            ],
            answer: 0,
            explanation:
              "Fungsi listener hanya dipanggil browser saat event yang didengarkan benar-benar terjadi.",
          },
          {
            question: "Apa gunanya event.preventDefault pada form submit?",
            options: [
              "Mencegah halaman memuat ulang saat form dikirim",
              "Menghapus semua isi form",
              "Menutup browser secara otomatis",
              "Mengirim form dua kali",
            ],
            answer: 0,
            explanation:
              "preventDefault membatalkan perilaku bawaan browser supaya JavaScript bisa menangani pengiriman form sendiri.",
          },
        ],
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
        body: [
          {
            heading: "Kenapa JavaScript butuh async",
            paragraphs: [
              "JavaScript berjalan dalam satu jalur, jadi satu perintah harus selesai sebelum perintah berikutnya dimulai. Kalau perintahnya butuh waktu lama, seperti mengambil data dari internet, halaman akan terasa beku selama menunggu.",
              "Kode asynchronous menyelesaikan masalah ini. Perintah yang lambat dijalankan di latar belakang, sementara halaman tetap bisa merespons klik dan ketikan pengguna. Saat datanya siap, program melanjutkannya.",
            ],
          },
          {
            heading: "Promise dan async await",
            paragraphs: [
              "Promise adalah janji bahwa sebuah nilai akan tersedia di masa depan. Promise punya tiga keadaan: pending saat masih menunggu, fulfilled saat berhasil, dan rejected saat gagal.",
              "Kata kunci async dan await membuat kode promise mudah dibaca. Fungsi yang ditandai async boleh memakai await di dalamnya, dan await akan menunggu promise selesai sebelum lanjut ke baris berikutnya, tanpa membekukan halaman.",
            ],
          },
          {
            heading: "Mengambil data dengan fetch",
            paragraphs: [
              "Fungsi fetch dipakai untuk mengambil data dari internet, misalnya dari API. fetch mengembalikan promise, jadi ia dipakai bersama await di dalam fungsi async.",
              "Hasil fetch adalah objek Response yang masih perlu diubah menjadi data JavaScript. Untuk data JSON, panggil method json pada Response dengan await, lalu datanya bisa dipakai seperti object biasa.",
            ],
          },
        ],
        example: {
          language: "javascript",
          code: `async function ambilData() {
  const respon = await fetch("https://jsonplaceholder.typicode.com/todos/1");
  const data = await respon.json();
  console.log(data.title);
}
ambilData();`,
          note: "Kode ini mengambil satu tugas dari API contoh lalu menampilkan judulnya. Console menampilkan: delectus aut autem. Di preview Codexa, fetch butuh koneksi internet dan hasilnya bergantung pada jaringan, jadi jalankan di browser kalau preview tidak menampilkan output.",
        },
        exercise: {
          language: "javascript",
          instructions:
            "Buat fungsi async bernama ambilJudul. Di dalamnya, pakai fetch ke https://jsonplaceholder.typicode.com/todos/1, ubah hasilnya dengan await respon.json, lalu tampilkan data.title dengan console.log. Panggil fungsi itu di baris terakhir.",
          starterCode: "// Tulis kodemu di sini\n",
          expectedOutput:
            "Console menampilkan teks delectus aut autem, yaitu judul tugas pertama dari API contoh.",
          hints: ["Fungsi async memakai await untuk menunggu fetch dan json sebelum lanjut.", "Tulis async function ambilJudul() { const respon = await fetch(\"https://jsonplaceholder.typicode.com/todos/1\"); const data = await respon.json(); console.log(data.title); } lalu ambilJudul()."],
          checks: [
            { label: "Ada fungsi async di kodemu", kind: "code", needle: "async" },
            { label: "Ada await di kodemu", kind: "code", needle: "await" },
            { label: "Ada fetch di kodemu", kind: "code", needle: "fetch(" },
          ],
        },
        tapExercise: {
          kind: "order",
          prompt: "Susun baris kode sesuai urutan yang muncul di console (yang muncul duluan di atas).",
          blocks: ["console.log(\"A\");", "console.log(\"C\");", "setTimeout(() => console.log(\"B\"), 0);"],
        },
        quiz: [
          {
            question: "Kenapa kode asynchronous dibutuhkan di JavaScript?",
            options: [
              "Supaya halaman tetap responsif saat menunggu pekerjaan yang lambat",
              "Supaya kode berjalan dua kali lebih cepat",
              "Supaya browser tidak perlu internet",
              "Supaya variabel tidak perlu dideklarasikan",
            ],
            answer: 0,
            explanation:
              "Kode async membiarkan pekerjaan lambat berjalan di latar belakang sementara halaman tetap bisa merespons pengguna.",
          },
          {
            question: "Apa yang dikembalikan oleh fungsi fetch?",
            options: [
              "Sebuah promise",
              "Sebuah string",
              "Sebuah number",
              "Sebuah array",
            ],
            answer: 0,
            explanation:
              "fetch mengembalikan promise yang akan berisi objek Response saat data dari internet sudah diterima.",
          },
          {
            question: "Di mana await boleh dipakai?",
            options: [
              "Di dalam fungsi yang ditandai async",
              "Di mana saja, termasuk di luar fungsi",
              "Hanya di dalam loop for",
              "Hanya di file HTML",
            ],
            answer: 0,
            explanation:
              "await hanya boleh dipakai di dalam fungsi async, karena hanya di sana JavaScript tahu cara menunggu promise.",
          },
        ],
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

/** Indeks jalur berdasarkan id, supaya getPath tidak memindai array tiap panggil. */
const PATH_BY_ID = new Map(PATHS.map((p) => [p.id, p]));

/** Cache hasil getLesson/next/prev: referensi stabil, tidak membuat
 * objek baru tiap panggil (menghindari re-render React yang tidak perlu). */
const LESSON_CACHE = new Map<
  string,
  { path: Path; lesson: Lesson } | undefined
>();
const ADJACENT_CACHE = new Map<
  string,
  { path: Path; lesson: Lesson } | undefined
>();

export function getPath(pathId: string): Path | undefined {
  return PATH_BY_ID.get(pathId);
}

export function getLesson(
  pathId: string,
  lessonId: string,
): { path: Path; lesson: Lesson } | undefined {
  const key = `${pathId}/${lessonId}`;
  const cached = LESSON_CACHE.get(key);
  if (cached !== undefined || LESSON_CACHE.has(key)) return cached;
  const path = getPath(pathId);
  if (!path) {
    LESSON_CACHE.set(key, undefined);
    return undefined;
  }
  const lesson = path.lessons.find((l) => l.id === lessonId);
  const result = lesson ? { path, lesson } : undefined;
  LESSON_CACHE.set(key, result);
  return result;
}

/** Total pelajaran dan menit, dihitung sekali di modul (bukan reduce penuh tiap panggil). */
const TOTAL_LESSONS = PATHS.reduce((sum, p) => sum + p.lessons.length, 0);
const TOTAL_MINUTES = PATHS.reduce(
  (sum, p) => sum + p.lessons.reduce((s, l) => s + l.minutes, 0),
  0,
);

export function totalLessons(): number {
  return TOTAL_LESSONS;
}

export function totalMinutes(): number {
  return TOTAL_MINUTES;
}

/**
 * Pelajaran tetangga dalam urutan kurikulum: langkah +1 (berikutnya)
 * atau -1 (sebelumnya), melintasi batas jalur. Mengembalikan undefined
 * di ujung kurikulum, untuk jalur yang tidak ada, pelajaran yang tidak
 * ada, dan jalur yang lessons-nya kosong.
 */
export function findAdjacentLesson(
  pathId: string,
  lessonId: string,
  direction: 1 | -1,
): { path: Path; lesson: Lesson } | undefined {
  const cacheKey = `${pathId}/${lessonId}/${direction}`;
  const cached = ADJACENT_CACHE.get(cacheKey);
  if (cached !== undefined || ADJACENT_CACHE.has(cacheKey)) return cached;
  let result: { path: Path; lesson: Lesson } | undefined;
  const path = getPath(pathId);
  const pathIdx = PATHS.findIndex((p) => p.id === pathId);
  if (!path || pathIdx === -1) {
    result = undefined;
  } else {
    const idx = path.lessons.findIndex((l) => l.id === lessonId);
    if (idx === -1) {
      result = undefined;
    } else if (direction === 1) {
      if (idx + 1 < path.lessons.length) {
        result = { path, lesson: path.lessons[idx + 1] };
      } else {
        // pathIdx sudah dipastikan >= 0 di atas, jadi PATHS[pathIdx + 1]
        // tidak pernah jatuh ke PATHS[0] karena -1.
        const nextPath = PATHS[pathIdx + 1];
        result =
          nextPath && nextPath.lessons.length > 0
            ? { path: nextPath, lesson: nextPath.lessons[0] }
            : undefined;
      }
    } else if (idx > 0) {
      result = { path, lesson: path.lessons[idx - 1] };
    } else {
      const prevPath = PATHS[pathIdx - 1];
      result =
        prevPath && prevPath.lessons.length > 0
          ? {
              path: prevPath,
              lesson: prevPath.lessons[prevPath.lessons.length - 1],
            }
          : undefined;
    }
  }
  ADJACENT_CACHE.set(cacheKey, result);
  return result;
}

export function nextLessonAfter(
  pathId: string,
  lessonId: string,
): { path: Path; lesson: Lesson } | undefined {
  return findAdjacentLesson(pathId, lessonId, 1);
}

export function prevLessonBefore(
  pathId: string,
  lessonId: string,
): { path: Path; lesson: Lesson } | undefined {
  return findAdjacentLesson(pathId, lessonId, -1);
}

export function firstLesson(): { path: Path; lesson: Lesson } | undefined {
  const first = PATHS[0];
  if (!first || first.lessons.length === 0) return undefined;
  return { path: first, lesson: first.lessons[0] };
}

/** Satu masalah integritas data kurikulum. */
export type CurriculumIssue = {
  location: string;
  problem: string;
};

/**
 * Validasi integritas data kurikulum: id jalur dan pelajaran unik,
 * needle cek tidak kosong, answer selalu di dalam rentang options,
 * blok TapExercise "order" tidak kosong dan unik, minutes positif.
 * Mengembalikan daftar masalah (kosong berarti data bersih). Hanya
 * memeriksa data, tidak melempar, supaya bisa dipakai di tes.
 */
export function validateCurriculum(): CurriculumIssue[] {
  const issues: CurriculumIssue[] = [];
  const pathIds = new Set<string>();
  for (const path of PATHS) {
    if (!path.id) issues.push({ location: "path", problem: "id jalur kosong" });
    if (pathIds.has(path.id)) {
      issues.push({ location: `path:${path.id}`, problem: "id jalur duplikat" });
    }
    pathIds.add(path.id);
    const lessonIds = new Set<string>();
    for (const lesson of path.lessons) {
      const loc = `${path.id}/${lesson.id}`;
      if (!lesson.id) issues.push({ location: loc, problem: "id pelajaran kosong" });
      if (lessonIds.has(lesson.id)) {
        issues.push({ location: loc, problem: "id pelajaran duplikat di jalur ini" });
      }
      lessonIds.add(lesson.id);
      if (!(lesson.minutes > 0)) {
        issues.push({ location: loc, problem: "minutes harus positif" });
      }
      const checkAnswer = (
        options: string[] | undefined,
        answer: number,
        what: string,
      ) => {
        if (!options || options.length === 0) {
          issues.push({ location: loc, problem: `${what} tidak punya options` });
          return;
        }
        if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
          issues.push({
            location: loc,
            problem: `${what} answer ${answer} di luar rentang 0-${options.length - 1}`,
          });
        }
      };
      lesson.quiz?.forEach((q, i) => checkAnswer(q.options, q.answer, `kuis soal ${i}`));
      if (lesson.prediction) {
        checkAnswer(lesson.prediction.options, lesson.prediction.answer, "prediction");
      }
      if (lesson.tapExercise?.kind === "blank") {
        checkAnswer(lesson.tapExercise.options, lesson.tapExercise.answer, "tap blank");
      }
      if (lesson.tapExercise?.kind === "order") {
        const blocks = lesson.tapExercise.blocks;
        if (blocks.length === 0) {
          issues.push({ location: loc, problem: "tap order blocks kosong" });
        }
        if (new Set(blocks).size !== blocks.length) {
          issues.push({ location: loc, problem: "tap order blocks tidak unik" });
        }
        if (blocks.some((b) => !b.trim())) {
          issues.push({ location: loc, problem: "tap order ada blok kosong" });
        }
      }
      lesson.exercise?.checks.forEach((c, i) => {
        if (!c.needle.trim()) {
          issues.push({ location: loc, problem: `exercise cek ${i} needle kosong` });
        }
      });
    }
  }
  return issues;
}
