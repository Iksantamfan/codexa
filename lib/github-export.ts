/**
 * Ekspor ke GitHub (Fitur Opus no 6).
 * Semua logika murni di sini supaya bisa diuji dengan node.
 *
 * Alur yang dipakai panel:
 * 1. Cek repo tujuan lewat GitHub API. Kalau tidak ada dan pengguna
 *    memilih "Buat repo baru", repo dibuat dulu (privat, lewat API).
 * 2. Tiap file dikirim lewat Contents API (PUT). Kalau file sudah ada
 *    di repo, sha lama diambil dulu lewat GET supaya isinya ditimpa,
 *    bukan gagal.
 * 3. README.md dibuat otomatis kalau pengguna belum punya.
 *
 * Token GitHub TIDAK PERNAH disimpan: hanya dipakai di browser untuk
 * request ini, lalu hilang saat halaman ditutup. Yang disimpan di
 * localStorage hanya nama pengguna, nama repo, dan nama proyek.
 */

export const GITHUB_API_BASE = "https://api.github.com";

export const GITHUB_EXPORT_PREFS_KEY = "codexa-github-export-v1";

export type GithubExportPrefs = {
  owner: string;
  repo: string;
  createIfMissing: boolean;
  projectName: string;
};

export type ExportFileItem = {
  /** Jalur file di repo, misal index.html atau README.md. */
  path: string;
  content: string;
  /** True kalau file ini README yang dibuat otomatis. */
  isReadme: boolean;
};

/** Nama pengguna GitHub: 1-39 karakter, huruf/angka/strip, tanpa strip di ujung dan tanpa strip ganda. */
export function isValidGithubUsername(name: string): boolean {
  if (name.length < 1 || name.length > 39) return false;
  if (name.startsWith("-") || name.endsWith("-")) return false;
  if (name.includes("--")) return false;
  return /^[A-Za-z0-9-]+$/.test(name);
}

/** Nama repo GitHub: 1-100 karakter, huruf/angka/titik/strip/garis bawah, bukan "." atau ".." dan tanpa ".." di dalam. */
export function isValidRepoName(name: string): boolean {
  if (name.length < 1 || name.length > 100) return false;
  if (name === "." || name === "..") return false;
  if (name.includes("..")) return false;
  return /^[A-Za-z0-9._-]+$/.test(name);
}

/**
 * Cek ketat apakah string kelihatan seperti token GitHub yang sah:
 * token classic/OAuth diawali ghp_/gho_/ghu_/ghs_/ghr_/ghx_ lalu
 * tepat 36 karakter alfanumerik, token fine-grained diawali
 * github_pat_ lalu 22 karakter, garis bawah, lalu 59 karakter.
 * Prefix saja tidak cukup, token palsu atau terpotong ditolak.
 */
export function looksLikeGithubToken(token: string): boolean {
  const t = token.trim();
  return (
    /^gh[pousrx]_[A-Za-z0-9]{36}$/.test(t) ||
    /^github_pat_[A-Za-z0-9]{22}_[A-Za-z0-9]{59}$/.test(t)
  );
}

export function repoUrl(owner: string, repo: string): string {
  return `https://github.com/${owner}/${repo}`;
}

export function pagesUrl(owner: string, repo: string): string {
  return `https://${owner.toLowerCase()}.github.io/${repo}/`;
}

export function repoApiUrl(owner: string, repo: string): string {
  return `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}

/** URL Contents API untuk satu file; tiap segmen jalur di-encode sendiri supaya "/" tetap jadi pemisah. */
export function contentsApiUrl(
  owner: string,
  repo: string,
  path: string,
): string {
  const encoded = path
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
  return `${repoApiUrl(owner, repo)}/contents/${encoded}`;
}

export function commitMessageFor(path: string): string {
  return `Ekspor dari Codexa: ${path}`;
}

/** Encode isi file ke Base64 UTF-8 seperti yang diminta Contents API. Aman untuk karakter non-ASCII. */
export function encodeContentBase64(content: string): string {
  const bytes = new TextEncoder().encode(content);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(
      null,
      Array.from(bytes.subarray(i, i + chunk)),
    );
  }
  return btoa(binary);
}

/** Nama proyek: ambil dari <title> di index.html kalau ada, kalau tidak pakai nama baku. */
export function projectNameFromFiles(
  files: { name: string; content: string }[],
): string {
  const html = files.find((f) => f.name.toLowerCase() === "index.html");
  if (html) {
    const match = html.content.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = match?.[1]?.trim();
    if (title) return title;
  }
  return "Proyek Codexa";
}

/** README sederhana Bahasa Indonesia yang dibuat otomatis di repo tujuan. */
export function buildReadme(projectName: string, fileNames: string[]): string {
  const list = fileNames.map((n) => `- ${n}`).join("\n");
  return `# ${projectName}

Proyek web sederhana yang dibuat sambil belajar coding di Codexa.

## File

${list}

## Cara menjalankan

Buka file index.html di browser, atau aktifkan GitHub Pages dari repo ini.

Dibuat dengan Codexa (https://codexa-iksan-s-projects.vercel.app).
`;
}

/**
 * Daftar file yang dikirim: semua file workspace, ditambah README.md
 * otomatis kalau pengguna belum punya file bernama itu.
 */
export function buildExportFiles(
  files: { name: string; content: string }[],
  projectName: string,
): ExportFileItem[] {
  const hasReadme = files.some((f) => f.name.toLowerCase() === "readme.md");
  const list: ExportFileItem[] = files.map((f) => ({
    path: f.name,
    content: f.content,
    isReadme: false,
  }));
  if (!hasReadme) {
    list.push({
      path: "README.md",
      content: buildReadme(
        projectName,
        files.map((f) => f.name),
      ),
      isReadme: true,
    });
  }
  return list;
}

/** File kosong dilewati saat ekspor karena Contents API menolak isi kosong. */
export function isEmptyFileContent(content: string): boolean {
  return content.trim() === "";
}

/** Terjemahkan error GitHub API ke pesan Bahasa Indonesia yang bisa ditindaklanjuti. */
export function parseGithubError(
  status: number | null,
  bodyText: string,
): string {
  if (status === null) {
    return "Tidak bisa terhubung ke GitHub. Cek koneksi internet, lalu coba lagi.";
  }
  if (status === 401) {
    return "Token ditolak GitHub. Cek lagi tokennya, mungkin salah salin atau sudah kedaluwarsa. Buat token baru kalau perlu.";
  }
  if (status === 403) {
    if (/rate limit/i.test(bodyText)) {
      return "GitHub membatasi permintaan untuk sementara (rate limit). Tunggu beberapa menit, lalu coba lagi.";
    }
    return "Token tidak punya izin untuk repo ini. Pastikan token punya izin repo (classic) atau Contents baca dan tulis (fine-grained).";
  }
  if (status === 404) {
    return "Repo tidak ditemukan, atau token tidak punya akses ke repo itu. Cek nama pengguna dan nama repo, atau aktifkan Buat repo baru.";
  }
  if (status === 422) {
    return "GitHub menolak permintaan ini. Nama repo mungkin sudah dipakai atau datanya tidak valid.";
  }
  return `GitHub mengembalikan error ${status}. Coba lagi, kalau masih gagal cek nama repo dan token.`;
}

/** Langkah membuat token GitHub (classic) yang ditampilkan di panel. */
export const GITHUB_TOKEN_STEPS: string[] = [
  "Buka github.com/settings/tokens di browser.",
  "Pilih Generate new token, lalu Generate new token (classic).",
  "Beri nama token, misal Codexa, lalu centang izin repo.",
  "Tekan Generate token, salin tokennya, lalu tempel di sini.",
];

/** Langkah mengaktifkan GitHub Pages setelah ekspor berhasil. */
export const GITHUB_PAGES_STEPS: string[] = [
  "Buka halaman repo di GitHub, lalu masuk ke Settings.",
  "Di menu kiri, pilih Pages.",
  "Di bagian Build and deployment, pilih Source: Deploy from a branch.",
  "Pilih branch main dan folder /(root), lalu tekan Save.",
  "Tunggu 1-2 menit, lalu buka alamat GitHub Pages di bawah.",
];

export const GITHUB_PAGES_NOTE =
  "GitHub Pages di akun gratis butuh repo publik. Kalau repo dibuat privat, ubah dulu ke publik di Settings.";
