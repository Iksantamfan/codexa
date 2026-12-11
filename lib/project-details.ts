/**
 * Detail proyek terpandu Codexa (Fase 4).
 * Daftar ringkas ada di lib/curriculum.ts (PROJECTS); file ini menambah
 * overview, syarat, tujuan, langkah demi langkah, kriteria selesai,
 * dan file awal untuk tombol "Mulai di Workspace".
 * Jumlah steps di sini sama dengan jumlah milestones di PROJECTS.
 */

export type ProjectStep = {
  title: string;
  detail: string;
};

export type ProjectStarterFile = {
  name: string;
  content: string;
};

export type ProjectDetail = {
  overview: string;
  requirements: string[];
  goals: string[];
  steps: ProjectStep[];
  criteria: string[];
  starterFiles: ProjectStarterFile[];
};

export const PROJECT_DETAILS: Record<string, ProjectDetail> = {
  "profil-pribadi": {
    overview:
      "Halaman profil diri sendiri: foto, bio singkat, dan daftar keahlian. Proyek pertama yang mempraktikkan struktur HTML dan penataan dasar CSS.",
    requirements: [
      "Satu halaman HTML dengan foto, nama, dan bio",
      "Daftar keahlian minimal 3 item",
      "Tautan ke satu media sosial atau kontak",
    ],
    goals: [
      "Memahami struktur dasar dokumen HTML",
      "Menata teks dan gambar dengan CSS",
      "Membuat halaman yang rapi di HP dan desktop",
    ],
    steps: [
      {
        title: "Kerangka HTML",
        detail:
          "Buat index.html dengan h1 berisi namamu, satu paragraf bio, dan img untuk foto profil.",
      },
      {
        title: "Daftar keahlian",
        detail:
          "Tambahkan ul berisi minimal 3 keahlianmu, masing-masing satu li.",
      },
      {
        title: "Tata dengan CSS",
        detail:
          "Buat style.css: pusatkan konten, batasi lebar halaman 640px, beri warna aksen pada nama.",
      },
      {
        title: "Tautan kontak",
        detail:
          "Tambahkan tautan ke Instagram, GitHub, atau emailmu, lalu cek semua tampil rapi di preview.",
      },
    ],
    criteria: [
      "Foto, nama, dan bio tampil di preview",
      "Daftar keahlian berisi minimal 3 item",
      "Halaman enak dibaca di layar HP",
    ],
    starterFiles: [
      {
        name: "index.html",
        content: "<h1>Nama Kamu</h1>\n<p>Halo! Aku sedang belajar web development di Codexa.</p>\n<img src=\"foto.jpg\" alt=\"Foto profil\">\n<h2>Keahlianku</h2>\n<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ul>\n<a href=\"https://instagram.com\">Instagramku</a>\n",
      },
      {
        name: "style.css",
        content: "body {\n  font-family: system-ui, sans-serif;\n  max-width: 640px;\n  margin: 0 auto;\n  padding: 24px 16px;\n  color: #221d33;\n}\n\nh1 {\n  color: #6d28d9;\n}\n\nimg {\n  width: 160px;\n  border-radius: 50%;\n}\n",
      },
    ],
  },
  "landing-page": {
    overview:
      "Landing page produk yang rapi di HP dan desktop: hero, fitur, testimoni, dan ajakan bertindak.",
    requirements: [
      "Section hero dengan judul dan tombol ajakan",
      "Minimal 3 kartu fitur",
      "Section testimoni dan footer",
      "Tata letak berubah rapi di layar kecil",
    ],
    goals: [
      "Memakai Flexbox dan Grid untuk layout",
      "Membuat halaman responsif dengan media query",
      "Menyusun halaman mengikuti alur baca pengunjung",
    ],
    steps: [
      {
        title: "Hero",
        detail:
          "Buat header dengan nama produk, lalu section hero berisi h1, satu paragraf, dan tombol.",
      },
      {
        title: "Fitur",
        detail:
          "Tambahkan 3 kartu fitur memakai Grid, masing-masing berisi judul dan deskripsi singkat.",
      },
      {
        title: "Testimoni",
        detail:
          "Tambahkan 2 kutipan pelanggan dengan nama dan peran mereka.",
      },
      {
        title: "Responsif",
        detail:
          "Tambahkan media query: di layar kecil, kartu fitur menumpuk satu kolom.",
      },
      {
        title: "Finishing",
        detail:
          "Tambahkan footer dan cek tampilan di lebar HP dan desktop lewat preview.",
      },
    ],
    criteria: [
      "Hero, fitur, testimoni, dan footer semuanya tampil",
      "Kartu fitur menumpuk satu kolom di layar kecil",
      "Tidak ada teks yang terpotong atau meluber",
    ],
    starterFiles: [
      {
        name: "index.html",
        content: "<header>\n  <strong>Produkku</strong>\n</header>\n<section>\n  <h1>Atur keuanganmu dengan mudah</h1>\n  <p>Aplikasi pencatat keuangan untuk pemula, gratis selamanya.</p>\n  <button>Mulai Gratis</button>\n</section>\n<section>\n  <h2>Fitur</h2>\n  <div>\n    <h3>Cepat</h3>\n    <p>Catat transaksi dalam 5 detik.</p>\n  </div>\n  <div>\n    <h3>Aman</h3>\n    <p>Datamu tersimpan di perangkatmu.</p>\n  </div>\n  <div>\n    <h3>Rapi</h3>\n    <p>Laporan mingguan otomatis.</p>\n  </div>\n</section>\n<footer>\n  <p>Produkku, 2026</p>\n</footer>\n",
      },
      {
        name: "style.css",
        content: "body {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  padding: 16px;\n  color: #221d33;\n}\n\nsection {\n  display: grid;\n  gap: 16px;\n  margin: 32px 0;\n}\n\nbutton {\n  background: #6d28d9;\n  color: #fff;\n  border: 0;\n  border-radius: 10px;\n  padding: 12px 20px;\n  font-size: 15px;\n  cursor: pointer;\n}\n\n@media (max-width: 640px) {\n  section {\n    grid-template-columns: 1fr;\n  }\n}\n",
      },
    ],
  },
  kalkulator: {
    overview:
      "Kalkulator yang benar-benar bisa menghitung: tombol angka, operator, dan layar hasil dengan JavaScript.",
    requirements: [
      "Tombol angka 0-9 dan operator tambah, kurang, kali, bagi",
      "Layar menampilkan angka yang diketik dan hasil",
      "Tombol sama dengan dan tombol hapus",
    ],
    goals: [
      "Menangani klik tombol dengan event listener",
      "Menyimpan state angka dan operator",
      "Menghitung dan menampilkan hasil dengan benar",
    ],
    steps: [
      {
        title: "Kerangka dan tampilan",
        detail:
          "Buat index.html berisi layar (div) dan tombol-tombol, lalu tata dengan CSS jadi grid 4 kolom.",
      },
      {
        title: "Klik angka",
        detail:
          "Di script.js, saat tombol angka diklik, tambahkan angkanya ke layar.",
      },
      {
        title: "Operator",
        detail:
          "Simpan angka pertama dan operator saat tombol operator diklik, lalu kosongkan layar.",
      },
      {
        title: "Tombol sama dengan",
        detail:
          "Saat = diklik, hitung berdasarkan operator yang tersimpan dan tampilkan hasilnya.",
      },
      {
        title: "Hapus dan uji",
        detail:
          "Tambahkan tombol C untuk menghapus, lalu uji: 12 + 8, 10 - 3, 4 x 5, 20 : 4.",
      },
    ],
    criteria: [
      "12 + 8 menampilkan 20",
      "Tombol C mengosongkan layar",
      "Tombol tersusun rapi dalam grid",
    ],
    starterFiles: [
      {
        name: "index.html",
        content: "<div id=\"layar\">0</div>\n<div>\n  <button>7</button>\n  <button>8</button>\n  <button>9</button>\n  <button>+</button>\n  <button>4</button>\n  <button>5</button>\n  <button>6</button>\n  <button>-</button>\n  <button>1</button>\n  <button>2</button>\n  <button>3</button>\n  <button>x</button>\n  <button>0</button>\n  <button>C</button>\n  <button>=</button>\n  <button>:</button>\n</div>\n",
      },
      {
        name: "style.css",
        content: "body {\n  font-family: system-ui, sans-serif;\n  max-width: 320px;\n  margin: 0 auto;\n  padding: 24px 16px;\n  color: #221d33;\n}\n\n#layar {\n  font-size: 32px;\n  text-align: right;\n  padding: 12px;\n  border: 1px solid #d5d0e8;\n  border-radius: 12px;\n  margin-bottom: 12px;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 14px;\n  border: 1px solid #d5d0e8;\n  border-radius: 10px;\n  background: #fff;\n  cursor: pointer;\n}\n",
      },
      {
        name: "script.js",
        content: "var layar = document.getElementById(\"layar\");\nvar angkaPertama = null;\nvar operator = null;\nvar menungguAngkaBaru = false;\n\nfunction tampilkan(angka) {\n  layar.textContent = String(angka);\n}\n\ndocument.querySelectorAll(\"button\").forEach(function (tombol) {\n  tombol.addEventListener(\"click\", function () {\n    var nilai = tombol.textContent;\n    if (nilai >= \"0\" && nilai <= \"9\") {\n      if (menungguAngkaBaru || layar.textContent === \"0\") {\n        tampilkan(nilai);\n        menungguAngkaBaru = false;\n      } else {\n        tampilkan(layar.textContent + nilai);\n      }\n    }\n  });\n});\n",
      },
    ],
  },
  "todo-list": {
    overview:
      "Aplikasi daftar tugas dengan tambah, centang selesai, dan hapus. Data tersimpan di browser sehingga tidak hilang saat refresh.",
    requirements: [
      "Form tambah tugas dengan input dan tombol",
      "Tugas bisa dicentang selesai dan dihapus",
      "Tugas tersimpan di localStorage",
    ],
    goals: [
      "Memakai DOM untuk menambah dan menghapus elemen",
      "Menyimpan dan memuat data dengan localStorage",
      "Mengelola state berupa array tugas",
    ],
    steps: [
      {
        title: "Kerangka",
        detail:
          "Buat index.html: input teks, tombol Tambah, dan ul kosong untuk daftar tugas.",
      },
      {
        title: "Tambah tugas",
        detail:
          "Saat tombol diklik, baca input, tambahkan tugas ke array, lalu render ulang list.",
      },
      {
        title: "Centang selesai",
        detail:
          "Tiap tugas punya checkbox; saat dicentang, tampilkan coretan pada teksnya.",
      },
      {
        title: "Hapus tugas",
        detail:
          "Tambahkan tombol hapus di tiap item; saat diklik, keluarkan tugas dari array.",
      },
      {
        title: "Simpan di localStorage",
        detail:
          "Setiap perubahan array, simpan dengan JSON.stringify. Saat halaman dimuat, baca lagi.",
      },
      {
        title: "Uji refresh",
        detail:
          "Tambahkan 3 tugas, centang 1, refresh halaman, pastikan tugas tetap ada.",
      },
    ],
    criteria: [
      "Tugas baru muncul setelah tombol Tambah diklik",
      "Tugas tetap ada setelah refresh halaman",
      "Tugas selesai tampil tercoret dan bisa dihapus",
    ],
    starterFiles: [
      {
        name: "index.html",
        content: "<h1>To-do List</h1>\n<input id=\"input-tugas\" type=\"text\" placeholder=\"Tulis tugas baru\">\n<button id=\"tombol-tambah\">Tambah</button>\n<ul id=\"daftar\"></ul>\n",
      },
      {
        name: "style.css",
        content: "body {\n  font-family: system-ui, sans-serif;\n  max-width: 480px;\n  margin: 0 auto;\n  padding: 24px 16px;\n  color: #221d33;\n}\n\nli.selesai {\n  text-decoration: line-through;\n  color: #6b6580;\n}\n\nbutton {\n  background: #6d28d9;\n  color: #fff;\n  border: 0;\n  border-radius: 8px;\n  padding: 8px 14px;\n  cursor: pointer;\n}\n",
      },
      {
        name: "script.js",
        content: "var daftar = document.getElementById(\"daftar\");\nvar input = document.getElementById(\"input-tugas\");\nvar tugas = JSON.parse(localStorage.getItem(\"tugas\") || \"[]\");\n\nfunction simpan() {\n  localStorage.setItem(\"tugas\", JSON.stringify(tugas));\n}\n\nfunction render() {\n  daftar.innerHTML = \"\";\n  tugas.forEach(function (item, i) {\n    var li = document.createElement(\"li\");\n    if (item.selesai) li.className = \"selesai\";\n    li.textContent = item.teks + \" \";\n    var hapus = document.createElement(\"button\");\n    hapus.textContent = \"Hapus\";\n    hapus.addEventListener(\"click\", function () {\n      tugas.splice(i, 1);\n      simpan();\n      render();\n    });\n    li.appendChild(hapus);\n    li.addEventListener(\"click\", function () {\n      item.selesai = !item.selesai;\n      simpan();\n      render();\n    });\n    daftar.appendChild(li);\n  });\n}\n\ndocument.getElementById(\"tombol-tambah\").addEventListener(\"click\", function () {\n  var teks = input.value.trim();\n  if (!teks) return;\n  tugas.push({ teks: teks, selesai: false });\n  input.value = \"\";\n  simpan();\n  render();\n});\n\nrender();\n",
      },
    ],
  },
  "jam-digital": {
    overview:
      "Tampilkan jam yang bergerak setiap detik lengkap dengan tanggal. Latihan memakai Date dan interval di JavaScript.",
    requirements: [
      "Jam tampil dalam format JJ:MM:DD dan bergerak tiap detik",
      "Tanggal tampil lengkap dengan nama hari",
      "Tampilan besar dan mudah dibaca",
    ],
    goals: [
      "Memakai Date untuk waktu saat ini",
      "Memakai setInterval untuk update berkala",
      "Memformat angka dengan padStart",
    ],
    steps: [
      {
        title: "Kerangka dan tampilan",
        detail:
          "Buat index.html dengan dua div: satu untuk jam, satu untuk tanggal. Tata dengan CSS supaya besar dan di tengah.",
      },
      {
        title: "Fungsi update",
        detail:
          "Di script.js, buat fungsi yang membaca new Date(), lalu menulis jam dan tanggal ke halaman.",
      },
      {
        title: "Jalankan tiap detik",
        detail:
          "Panggil fungsi update sekali, lalu setInterval setiap 1000 milidetik.",
      },
    ],
    criteria: [
      "Jam berubah tiap detik tanpa refresh",
      "Tanggal menampilkan nama hari yang benar",
      "Angka jam selalu dua digit (misal 09:05:03)",
    ],
    starterFiles: [
      {
        name: "index.html",
        content: "<div id=\"jam\">00:00:00</div>\n<div id=\"tanggal\"></div>\n",
      },
      {
        name: "style.css",
        content: "body {\n  font-family: ui-monospace, monospace;\n  text-align: center;\n  padding-top: 80px;\n  color: #221d33;\n}\n\n#jam {\n  font-size: 56px;\n  font-weight: bold;\n  color: #6d28d9;\n}\n\n#tanggal {\n  font-size: 18px;\n  margin-top: 8px;\n}\n",
      },
      {
        name: "script.js",
        content: "function duaDigit(n) {\n  return String(n).padStart(2, \"0\");\n}\n\nfunction update() {\n  var sekarang = new Date();\n  var jam = duaDigit(sekarang.getHours()) + \":\" + duaDigit(sekarang.getMinutes()) + \":\" + duaDigit(sekarang.getSeconds());\n  document.getElementById(\"jam\").textContent = jam;\n  document.getElementById(\"tanggal\").textContent = sekarang.toLocaleDateString(\"id-ID\", { weekday: \"long\", day: \"numeric\", month: \"long\", year: \"numeric\" });\n}\n\nupdate();\nsetInterval(update, 1000);\n",
      },
    ],
  },
  "expense-tracker": {
    overview:
      "Catat pemasukan dan pengeluaran, lihat total saldo, dan tampilkan riwayat transaksi dalam tabel yang rapi.",
    requirements: [
      "Form tambah transaksi: keterangan, jumlah, dan jenis (masuk/keluar)",
      "Saldo total yang selalu diperbarui",
      "Riwayat transaksi dalam tabel dengan tombol hapus",
    ],
    goals: [
      "Mengolah array data dengan reduce dan filter",
      "Memformat angka sebagai rupiah",
      "Menyimpan data di localStorage",
    ],
    steps: [
      {
        title: "Kerangka dan form",
        detail:
          "Buat index.html: form (input keterangan, input jumlah, select jenis, tombol), div saldo, dan tabel riwayat.",
      },
      {
        title: "Tambah transaksi",
        detail:
          "Saat form disubmit, tambahkan transaksi ke array, simpan ke localStorage, lalu render ulang.",
      },
      {
        title: "Hitung saldo",
        detail:
          "Hitung total pemasukan dikurangi total pengeluaran dengan reduce, tampilkan sebagai rupiah.",
      },
      {
        title: "Render tabel",
        detail:
          "Tampilkan tiap transaksi sebagai baris tabel dengan keterangan, jenis, dan jumlah.",
      },
      {
        title: "Hapus transaksi",
        detail:
          "Tambahkan tombol hapus tiap baris; saat diklik, keluarkan transaksi dan perbarui saldo.",
      },
      {
        title: "Uji dengan data",
        detail:
          "Tambahkan pemasukan 100000 dan pengeluaran 25000, pastikan saldo menampilkan 75000.",
      },
    ],
    criteria: [
      "Saldo berubah benar setelah tambah dan hapus",
      "Riwayat tampil sebagai tabel yang rapi",
      "Data tetap ada setelah refresh halaman",
    ],
    starterFiles: [
      {
        name: "index.html",
        content: "<h1>Expense Tracker</h1>\n<p>Saldo: <strong id=\"saldo\">Rp0</strong></p>\n<form id=\"form\">\n  <input id=\"keterangan\" type=\"text\" placeholder=\"Keterangan\" required>\n  <input id=\"jumlah\" type=\"number\" placeholder=\"Jumlah\" min=\"1\" required>\n  <select id=\"jenis\">\n    <option value=\"masuk\">Pemasukan</option>\n    <option value=\"keluar\">Pengeluaran</option>\n  </select>\n  <button>Tambah</button>\n</form>\n<table>\n  <thead><tr><th>Keterangan</th><th>Jenis</th><th>Jumlah</th><th></th></tr></thead>\n  <tbody id=\"riwayat\"></tbody>\n</table>\n",
      },
      {
        name: "style.css",
        content: "body {\n  font-family: system-ui, sans-serif;\n  max-width: 560px;\n  margin: 0 auto;\n  padding: 24px 16px;\n  color: #221d33;\n}\n\ntable {\n  width: 100%;\n  border-collapse: collapse;\n  margin-top: 16px;\n}\n\nth, td {\n  text-align: left;\n  padding: 8px;\n  border-bottom: 1px solid #e6e3f2;\n}\n\nbutton {\n  background: #6d28d9;\n  color: #fff;\n  border: 0;\n  border-radius: 8px;\n  padding: 8px 14px;\n  cursor: pointer;\n}\n",
      },
      {
        name: "script.js",
        content: "var riwayat = document.getElementById(\"riwayat\");\nvar transaksi = JSON.parse(localStorage.getItem(\"transaksi\") || \"[]\");\n\nfunction rupiah(n) {\n  return \"Rp\" + n.toLocaleString(\"id-ID\");\n}\n\nfunction render() {\n  var saldo = transaksi.reduce(function (total, t) {\n    return total + (t.jenis === \"masuk\" ? t.jumlah : -t.jumlah);\n  }, 0);\n  document.getElementById(\"saldo\").textContent = rupiah(saldo);\n  riwayat.innerHTML = \"\";\n  transaksi.forEach(function (t, i) {\n    var tr = document.createElement(\"tr\");\n    tr.innerHTML = \"<td></td><td></td><td></td><td></td>\";\n    tr.children[0].textContent = t.keterangan;\n    tr.children[1].textContent = t.jenis;\n    tr.children[2].textContent = rupiah(t.jumlah);\n    var hapus = document.createElement(\"button\");\n    hapus.textContent = \"Hapus\";\n    hapus.addEventListener(\"click\", function () {\n      transaksi.splice(i, 1);\n      localStorage.setItem(\"transaksi\", JSON.stringify(transaksi));\n      render();\n    });\n    tr.children[3].appendChild(hapus);\n    riwayat.appendChild(tr);\n  });\n}\n\ndocument.getElementById(\"form\").addEventListener(\"submit\", function (e) {\n  e.preventDefault();\n  transaksi.push({\n    keterangan: document.getElementById(\"keterangan\").value,\n    jumlah: Number(document.getElementById(\"jumlah\").value),\n    jenis: document.getElementById(\"jenis\").value,\n  });\n  localStorage.setItem(\"transaksi\", JSON.stringify(transaksi));\n  e.target.reset();\n  render();\n});\n\nrender();\n",
      },
    ],
  },
  "weather-dashboard": {
    overview:
      "Tampilkan cuaca kota pilihan dengan data dari API publik. Latihan fetch, async await, dan menampilkan data dinamis.",
    requirements: [
      "Pilih kota dari daftar, data cuaca dimuat dari API publik",
      "Tampilkan suhu saat ini dan kondisi cuaca",
      "Tampilkan status loading dan pesan error kalau gagal",
    ],
    goals: [
      "Memakai fetch dan async await",
      "Membaca data JSON dari API",
      "Menangani loading dan error dengan jujur",
    ],
    steps: [
      {
        title: "Kerangka",
        detail:
          "Buat index.html: select berisi 3 kota (Jakarta, Bandung, Surabaya), tombol Lihat Cuaca, dan div hasil.",
      },
      {
        title: "Data kota",
        detail:
          "Di script.js, buat objek berisi koordinat tiap kota: Jakarta (-6.2, 106.8), Bandung (-6.9, 107.6), Surabaya (-7.25, 112.75).",
      },
      {
        title: "Fetch API",
        detail:
          "Buat fungsi async yang fetch ke Open-Meteo dengan koordinat kota pilihan dan membaca current temperature_2m.",
      },
      {
        title: "Tampilkan hasil",
        detail:
          "Tulis suhu dan nama kota ke div hasil setelah fetch selesai.",
      },
      {
        title: "Loading dan error",
        detail:
          "Saat memuat, tampilkan Memuat... Kalau fetch gagal, tampilkan pesan Gagal memuat cuaca.",
      },
      {
        title: "Uji tiga kota",
        detail:
          "Coba pilih tiap kota dan pastikan suhunya berubah sesuai kota.",
      },
    ],
    criteria: [
      "Suhu tampil setelah memilih kota",
      "Saat memuat ada tulisan loading",
      "Kalau API gagal, muncul pesan error, bukan angka palsu",
    ],
    starterFiles: [
      {
        name: "index.html",
        content: "<h1>Cuaca Hari Ini</h1>\n<select id=\"kota\">\n  <option value=\"jakarta\">Jakarta</option>\n  <option value=\"bandung\">Bandung</option>\n  <option value=\"surabaya\">Surabaya</option>\n</select>\n<button id=\"tombol\">Lihat Cuaca</button>\n<p id=\"hasil\">Pilih kota lalu tekan Lihat Cuaca.</p>\n",
      },
      {
        name: "style.css",
        content: "body {\n  font-family: system-ui, sans-serif;\n  max-width: 480px;\n  margin: 0 auto;\n  padding: 24px 16px;\n  color: #221d33;\n}\n\n#hasil {\n  font-size: 20px;\n  font-weight: bold;\n  color: #4c1d95;\n}\n\nbutton {\n  background: #6d28d9;\n  color: #fff;\n  border: 0;\n  border-radius: 8px;\n  padding: 8px 14px;\n  cursor: pointer;\n}\n",
      },
      {
        name: "script.js",
        content: "var kota = {\n  jakarta: { nama: \"Jakarta\", lat: -6.2, lon: 106.8 },\n  bandung: { nama: \"Bandung\", lat: -6.9, lon: 107.6 },\n  surabaya: { nama: \"Surabaya\", lat: -7.25, lon: 112.75 },\n};\n\nasync function lihatCuaca() {\n  var pilihan = document.getElementById(\"kota\").value;\n  var info = kota[pilihan];\n  var hasil = document.getElementById(\"hasil\");\n  hasil.textContent = \"Memuat...\";\n  try {\n    var res = await fetch(\"https://api.open-meteo.com/v1/forecast?latitude=\" + info.lat + \"&longitude=\" + info.lon + \"&current=temperature_2m\");\n    var data = await res.json();\n    hasil.textContent = info.nama + \": \" + data.current.temperature_2m + \" C\";\n  } catch (e) {\n    hasil.textContent = \"Gagal memuat cuaca. Cek koneksi lalu coba lagi.\";\n  }\n}\n\ndocument.getElementById(\"tombol\").addEventListener(\"click\", lihatCuaca);\n",
      },
    ],
  },
  portfolio: {
    overview:
      "Rangkum semua yang sudah dipelajari ke dalam satu website portfolio: profil, proyek, dan kontak.",
    requirements: [
      "Section profil, daftar proyek, dan kontak",
      "Minimal 3 proyek ditampilkan dengan deskripsi",
      "Navigasi antar section dan tampilan responsif",
    ],
    goals: [
      "Merancang struktur halaman multi-section",
      "Menggabungkan HTML, CSS, dan JavaScript",
      "Menyajikan karya sendiri secara rapi",
    ],
    steps: [
      {
        title: "Rencana struktur",
        detail:
          "Tentukan section: header navigasi, hero profil, proyek, keahlian, kontak. Tulis kerangkanya di index.html.",
      },
      {
        title: "Hero profil",
        detail:
          "Isi hero dengan nama, satu kalimat perkenalan, dan foto atau inisial.",
      },
      {
        title: "Daftar proyek",
        detail:
          "Tambahkan 3 kartu proyek (Profil Pribadi, Kalkulator, To-do List) dengan deskripsi dan tautan.",
      },
      {
        title: "Keahlian",
        detail:
          "Tambahkan daftar keahlian dengan level sederhana, misalnya memakai bar atau label.",
      },
      {
        title: "Kontak",
        detail:
          "Tambahkan section kontak dengan email dan tautan media sosial.",
      },
      {
        title: "Navigasi",
        detail:
          "Buat tautan navigasi yang melompat ke tiap section memakai id dan href #.",
      },
      {
        title: "Responsif dan cek akhir",
        detail:
          "Pastikan kartu proyek menumpuk di HP, lalu cek semua tautan berfungsi.",
      },
    ],
    criteria: [
      "Semua section tampil: profil, proyek, keahlian, kontak",
      "Minimal 3 kartu proyek dengan deskripsi",
      "Tautan navigasi melompat ke section yang benar",
    ],
    starterFiles: [
      {
        name: "index.html",
        content: "<nav>\n  <a href=\"#profil\">Profil</a>\n  <a href=\"#proyek\">Proyek</a>\n  <a href=\"#kontak\">Kontak</a>\n</nav>\n<section id=\"profil\">\n  <h1>Nama Kamu</h1>\n  <p>Web developer pemula yang sedang membangun portfolio pertamanya.</p>\n</section>\n<section id=\"proyek\">\n  <h2>Proyekku</h2>\n  <div>\n    <h3>Website Profil Pribadi</h3>\n    <p>Halaman profil dengan foto dan daftar keahlian.</p>\n  </div>\n  <div>\n    <h3>Kalkulator</h3>\n    <p>Kalkulator yang bisa menghitung dengan JavaScript.</p>\n  </div>\n  <div>\n    <h3>To-do List</h3>\n    <p>Daftar tugas yang tersimpan di browser.</p>\n  </div>\n</section>\n<section id=\"kontak\">\n  <h2>Kontak</h2>\n  <p>Email: nama@email.com</p>\n</section>\n",
      },
      {
        name: "style.css",
        content: "body {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  padding: 0 16px 32px;\n  color: #221d33;\n}\n\nnav {\n  display: flex;\n  gap: 16px;\n  padding: 16px 0;\n}\n\nnav a {\n  color: #6d28d9;\n  font-weight: 600;\n  text-decoration: none;\n}\n\nsection {\n  margin: 32px 0;\n}\n\nh1 {\n  color: #6d28d9;\n}\n",
      },
    ],
  },
};

export function getProjectDetail(id: string): ProjectDetail | undefined {
  return PROJECT_DETAILS[id];
}
