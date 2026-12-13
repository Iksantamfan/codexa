/**
 * Pustaka Aset Siap Pakai (round-3 no 6).
 * Gambar, ikon, dan palet warna yang bebas dipakai di proyek pengguna.
 * Semua aset disajikan dari repo sendiri (public/assets untuk gambar,
 * SVG inline untuk ikon, nilai hex untuk warna), tanpa hotlink ke
 * situs luar dan tanpa hak cipta pihak ketiga. Logika murni, bisa
 * diuji Node.
 */

export type AssetCategory = "gambar" | "ikon" | "warna";

export type AssetImage = {
  id: string;
  name: string;
  description: string;
  category: "gambar";
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type AssetIcon = {
  id: string;
  name: string;
  description: string;
  category: "ikon";
  /** Isi dalam tag svg (path, circle, rect), tanpa tag svg-nya. */
  inner: string;
};

export type AssetColor = {
  id: string;
  name: string;
  description: string;
  category: "warna";
  palette: string;
  hex: string;
};

export type Asset = AssetImage | AssetIcon | AssetColor;

export type AssetLanguage = "html" | "css";

export const CATEGORY_LABEL: Record<AssetCategory | "semua", string> = {
  semua: "Semua",
  gambar: "Gambar",
  ikon: "Ikon",
  warna: "Warna",
};

export const IMAGES: AssetImage[] = [
  {
    id: "pegunungan",
    name: "Pegunungan",
    description: "Gunung ungu dengan matahari dan langit biru, cocok untuk latar halaman.",
    category: "gambar",
    src: "/assets/pegunungan.svg",
    alt: "Ilustrasi pegunungan",
    width: 800,
    height: 600,
  },
  {
    id: "pantai",
    name: "Pantai",
    description: "Pantai dengan pohon kelapa dan laut biru.",
    category: "gambar",
    src: "/assets/pantai.svg",
    alt: "Ilustrasi pantai",
    width: 800,
    height: 600,
  },
  {
    id: "hutan",
    name: "Hutan",
    description: "Hutan pinus dengan bukit hijau.",
    category: "gambar",
    src: "/assets/hutan.svg",
    alt: "Ilustrasi hutan pinus",
    width: 800,
    height: 600,
  },
  {
    id: "kota",
    name: "Kota Senja",
    description: "Gedung kota saat senja dengan jendela menyala.",
    category: "gambar",
    src: "/assets/kota.svg",
    alt: "Ilustrasi kota saat senja",
    width: 800,
    height: 600,
  },
  {
    id: "matahari-terbenam",
    name: "Matahari Terbenam",
    description: "Matahari terbenam di atas laut.",
    category: "gambar",
    src: "/assets/matahari-terbenam.svg",
    alt: "Ilustrasi matahari terbenam di laut",
    width: 800,
    height: 600,
  },
  {
    id: "ombak",
    name: "Ombak",
    description: "Gelombang laut biru berlapis.",
    category: "gambar",
    src: "/assets/ombak.svg",
    alt: "Ilustrasi ombak laut",
    width: 800,
    height: 600,
  },
  {
    id: "bunga",
    name: "Taman Bunga",
    description: "Bunga warna warni di taman.",
    category: "gambar",
    src: "/assets/bunga.svg",
    alt: "Ilustrasi taman bunga",
    width: 800,
    height: 600,
  },
  {
    id: "langit-malam",
    name: "Langit Malam",
    description: "Langit malam dengan bulan dan bintang.",
    category: "gambar",
    src: "/assets/langit-malam.svg",
    alt: "Ilustrasi langit malam",
    width: 800,
    height: 600,
  },
  {
    id: "gradasi-ungu",
    name: "Gradasi Ungu",
    description: "Latar gradasi ungu, cocok untuk hero atau kartu.",
    category: "gambar",
    src: "/assets/gradasi-ungu.svg",
    alt: "Latar gradasi ungu",
    width: 800,
    height: 600,
  },
  {
    id: "gradasi-biru",
    name: "Gradasi Biru",
    description: "Latar gradasi biru, cocok untuk hero atau kartu.",
    category: "gambar",
    src: "/assets/gradasi-biru.svg",
    alt: "Latar gradasi biru",
    width: 800,
    height: 600,
  },
];

export const ICONS: AssetIcon[] = [
  {
    id: "rumah",
    name: "Rumah",
    description: "Ikon rumah, cocok untuk tombol beranda atau navigasi.",
    category: "ikon",
    inner: `<path d="M3 11 12 3l9 8"/><path d="M5 10v11h14V10"/>`,
  },
  {
    id: "cari",
    name: "Cari",
    description: "Ikon kaca pembesar, cocok untuk kotak pencarian.",
    category: "ikon",
    inner: `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`,
  },
  {
    id: "hati",
    name: "Hati",
    description: "Ikon hati, cocok untuk tombol suka atau favorit.",
    category: "ikon",
    inner: `<path d="M12 20.5C7 16.5 3 13.3 3 9.3 3 6.4 5.2 4.5 7.7 4.5c1.7 0 3.3.9 4.3 2.4 1-1.5 2.6-2.4 4.3-2.4 2.5 0 4.7 1.9 4.7 4.8 0 4-4 7.2-9 11.2Z"/>`,
  },
  {
    id: "bintang",
    name: "Bintang",
    description: "Ikon bintang, cocok untuk rating atau penanda.",
    category: "ikon",
    inner: `<path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.2L12 17.2 6.4 20.2 7.6 14 3 9.6l6.3-.8L12 3Z"/>`,
  },
  {
    id: "keranjang",
    name: "Keranjang",
    description: "Ikon keranjang belanja, cocok untuk toko atau katalog.",
    category: "ikon",
    inner: `<path d="M3 4h2l2.4 12.2A2 2 0 0 0 9.4 18h8.2a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="21" r="1.4"/><circle cx="18" cy="21" r="1.4"/>`,
  },
  {
    id: "pengguna",
    name: "Pengguna",
    description: "Ikon pengguna, cocok untuk profil atau akun.",
    category: "ikon",
    inner: `<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/>`,
  },
  {
    id: "surat",
    name: "Surat",
    description: "Ikon surat, cocok untuk kontak atau email.",
    category: "ikon",
    inner: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>`,
  },
  {
    id: "telepon",
    name: "Telepon",
    description: "Ikon telepon, cocok untuk kontak atau panggilan.",
    category: "ikon",
    inner: `<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>`,
  },
  {
    id: "jam",
    name: "Jam",
    description: "Ikon jam, cocok untuk jadwal atau waktu.",
    category: "ikon",
    inner: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
  },
  {
    id: "kalender",
    name: "Kalender",
    description: "Ikon kalender, cocok untuk tanggal atau agenda.",
    category: "ikon",
    inner: `<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>`,
  },
  {
    id: "pengaturan",
    name: "Pengaturan",
    description: "Ikon penggeser, cocok untuk pengaturan atau filter.",
    category: "ikon",
    inner: `<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>`,
  },
  {
    id: "panah-kanan",
    name: "Panah Kanan",
    description: "Ikon panah kanan, cocok untuk tombol lanjut.",
    category: "ikon",
    inner: `<path d="M4 12h16m-6-6 6 6-6 6"/>`,
  },
];

function color(
  id: string,
  name: string,
  palette: string,
  hex: string,
): AssetColor {
  return {
    id,
    name,
    description: `Warna ${name.toLowerCase()} dari palet ${palette}.`,
    category: "warna",
    palette,
    hex,
  };
}

export const COLORS: AssetColor[] = [
  color("ungu-utama", "Ungu utama", "Ungu Codexa", "#6d28d9"),
  color("ungu-muda", "Ungu muda", "Ungu Codexa", "#8b5cf6"),
  color("ungu-terang", "Ungu terang", "Ungu Codexa", "#a78bfa"),
  color("ungu-pucat", "Ungu pucat", "Ungu Codexa", "#ede9fe"),
  color("ungu-tua", "Ungu tua", "Ungu Codexa", "#4c1d95"),
  color("biru-laut-tua", "Biru laut tua", "Laut", "#0369a1"),
  color("biru-laut", "Biru laut", "Laut", "#0ea5e9"),
  color("biru-langit", "Biru langit", "Laut", "#38bdf8"),
  color("biru-pucat", "Biru pucat", "Laut", "#e0f2fe"),
  color("biru-malam", "Biru malam", "Laut", "#0c4a6e"),
  color("oranye-senja", "Oranye senja", "Senja", "#ea580c"),
  color("oranye-terang", "Oranye terang", "Senja", "#f97316"),
  color("kuning-senja", "Kuning senja", "Senja", "#fbbf24"),
  color("krem-senja", "Krem senja", "Senja", "#ffedd5"),
  color("cokelat-senja", "Cokelat senja", "Senja", "#7c2d12"),
  color("hijau-daun-tua", "Hijau daun tua", "Hutan", "#15803d"),
  color("hijau-daun", "Hijau daun", "Hutan", "#16a34a"),
  color("hijau-muda", "Hijau muda", "Hutan", "#4ade80"),
  color("hijau-pucat", "Hijau pucat", "Hutan", "#dcfce7"),
  color("hijau-hutan", "Hijau hutan", "Hutan", "#14532d"),
  color("merah-muda-tua", "Merah muda tua", "Mawar", "#be185d"),
  color("merah-muda", "Merah muda", "Mawar", "#ec4899"),
  color("merah-muda-muda", "Merah muda muda", "Mawar", "#f9a8d4"),
  color("merah-muda-pucat", "Merah muda pucat", "Mawar", "#fce7f3"),
  color("merah-anggur", "Merah anggur", "Mawar", "#9d174d"),
];

export const ASSETS: Asset[] = [...IMAGES, ...ICONS, ...COLORS];

export const PALETTES: string[] = [
  "Ungu Codexa",
  "Laut",
  "Senja",
  "Hutan",
  "Mawar",
];

/** Markup svg lengkap untuk ikon, stroke mengikuti warna teks sekitar. */
/**
 * Validasi ketat isi dalam tag svg ikon sebelum dirender lewat
 * dangerouslySetInnerHTML. Hanya elemen gambar dasar dan atribut
 * geometri yang diizinkan; script, event handler, href, style, dan
 * elemen asing ditolak. Mengembalikan isi yang sudah dibersihkan,
 * atau null kalau ada yang tidak diizinkan.
 */
const SAFE_SVG_TAGS = new Set([
  "path",
  "circle",
  "rect",
  "line",
  "polyline",
  "polygon",
  "ellipse",
  "g",
]);
const SAFE_SVG_ATTRS = new Set([
  "d",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "width",
  "height",
  "points",
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "transform",
  "opacity",
]);

export function sanitizeSvgInner(inner: string): string | null {
  const lower = inner.toLowerCase();
  if (
    lower.includes("<script") ||
    lower.includes("<foreignobject") ||
    lower.includes("<animate") ||
    lower.includes("<use") ||
    lower.includes("<image") ||
    lower.includes("<iframe") ||
    lower.includes("javascript:") ||
    lower.includes(" on") ||
    /url\s*\(/i.test(inner)
  ) {
    return null;
  }
  const tagPattern = /<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
  let match: RegExpExecArray | null;
  while ((match = tagPattern.exec(inner)) !== null) {
    const tag = match[1].toLowerCase();
    if (!SAFE_SVG_TAGS.has(tag)) return null;
    const attrs = match[2];
    const attrPattern = /([a-zA-Z-]+)\s*=/g;
    let attr: RegExpExecArray | null;
    while ((attr = attrPattern.exec(attrs)) !== null) {
      if (!SAFE_SVG_ATTRS.has(attr[1].toLowerCase())) return null;
    }
  }
  return inner;
}

export function iconMarkup(icon: AssetIcon): string {
  const inner = sanitizeSvgInner(icon.inner) ?? "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
}

/**
 * Data URI untuk memakai ikon sebagai background-image di CSS.
 * Data URI adalah dokumen gambar yang berdiri sendiri, jadi warna
 * garis dibekukan ke warna tinta (#221d33), bukan currentColor.
 */
export function iconDataUri(icon: AssetIcon): string {
  const inner = sanitizeSvgInner(icon.inner) ?? "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#221d33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Teks yang disisipkan ke editor saat aset diketuk.
 * Gambar di HTML jadi tag img, di CSS jadi background-image.
 * Ikon di HTML jadi svg inline, di CSS jadi background data URI.
 * Warna selalu jadi kode hex, di HTML maupun di CSS.
 */
export function insertTextFor(asset: Asset, language: AssetLanguage): string {
  if (asset.category === "gambar") {
    if (language === "css") {
      return `background-image: url(${asset.src});`;
    }
    return `<img src="${asset.src}" alt="${asset.alt}">`;
  }
  if (asset.category === "ikon") {
    if (language === "css") {
      return `background-image: url("${iconDataUri(asset)}");`;
    }
    return iconMarkup(asset);
  }
  return asset.hex;
}

/** Cari berdasarkan nama, deskripsi, palet, atau kode hex. */
export function filterAssets(
  assets: Asset[],
  query: string,
  category: AssetCategory | "semua",
): Asset[] {
  const q = query.trim().toLowerCase();
  return assets.filter((a) => {
    if (category !== "semua" && a.category !== category) return false;
    if (q.length === 0) return true;
    const haystack = [
      a.name,
      a.description,
      a.category,
      a.category === "warna" ? a.hex : "",
      a.category === "warna" ? a.palette : "",
    ]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}

/** Jumlah aset per kategori, untuk badge di panel. */
export function categoryCounts(assets: Asset[]): Record<AssetCategory, number> {
  const counts: Record<AssetCategory, number> = {
    gambar: 0,
    ikon: 0,
    warna: 0,
  };
  for (const a of assets) counts[a.category] += 1;
  return counts;
}
