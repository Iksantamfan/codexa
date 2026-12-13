import { CODE_LANGUAGE_LABEL } from "./challenges";

/**
 * Brankas Snippet Pribadi (round-3 no 5).
 * Potongan kode berguna yang disimpan pengguna, lalu bisa disisipkan
 * lagi ke editor latihan atau workspace dengan satu ketukan.
 * Penyimpanan utama localStorage (jalan untuk tamu), plus sinkron
 * Supabase kalau sudah masuk (lihat lib/snippet-sync.ts).
 * Logika murni, bisa diuji Node.
 */

export type SnippetCategory = "html" | "css" | "javascript";

export type Snippet = {
  id: string;
  name: string;
  category: SnippetCategory;
  code: string;
  note: string;
  createdAt: number;
  updatedAt: number;
};

export type SnippetInput = {
  name: string;
  category: SnippetCategory;
  code: string;
  note: string;
};

export const SNIPPETS_KEY = "codexa-snippets-v1";
export const MAX_SNIPPETS = 50;
export const MAX_CODE_LENGTH = 10000;
export const MAX_NAME_LENGTH = 60;
export const MAX_NOTE_LENGTH = 200;

export const CATEGORY_LABEL: Record<SnippetCategory, string> =
  CODE_LANGUAGE_LABEL;

export function isSnippetCategory(value: unknown): value is SnippetCategory {
  return value === "html" || value === "css" || value === "javascript";
}

export function newSnippetId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `snippet-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  }
}

/** Id snippet yang sah: UUID (crypto.randomUUID) atau id darurat lama "snippet-<waktu>-<acak>". */
export function isValidSnippetId(id: unknown): id is string {
  if (typeof id !== "string" || id.length === 0) return false;
  return (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
    /^snippet-\d+-\d+$/.test(id)
  );
}

/**
 * Bentuk kanonis nama untuk perbandingan duplikat: huruf kecil,
 * spasi tunggal, dan angka di akhir tanpa nol di depan, supaya
 * "Snippet 01" tertangkap sebagai duplikat "Snippet 1".
 */
export function canonicalSnippetName(name: string): string {
  const clean = name.trim().toLowerCase().replace(/\s+/g, " ");
  return clean.replace(/(\d+)$/, (_, digits: string) =>
    String(parseInt(digits, 10)),
  );
}

/** Nama default: "Snippet 1", "Snippet 2", dan seterusnya. */
export function suggestName(list: Snippet[]): string {
  const taken = new Set(list.map((s) => canonicalSnippetName(s.name)));
  let n = list.length + 1;
  while (taken.has(canonicalSnippetName(`Snippet ${n}`))) n++;
  return `Snippet ${n}`;
}

function nameTaken(
  list: Snippet[],
  name: string,
  ignoreId?: string,
): boolean {
  const needle = canonicalSnippetName(name);
  return list.some(
    (s) =>
      s.id !== ignoreId && canonicalSnippetName(s.name) === needle,
  );
}

/**
 * Periksa masukan snippet baru. Mengembalikan pesan error Bahasa
 * Indonesia, atau null kalau valid.
 */
export function validateSnippetInput(
  input: SnippetInput,
  list: Snippet[],
  ignoreId?: string,
): string | null {
  const name = input.name.trim();
  if (name.length === 0) return "Nama snippet belum diisi.";
  if (name.length > MAX_NAME_LENGTH) {
    return `Nama terlalu panjang, maksimal ${MAX_NAME_LENGTH} karakter.`;
  }
  if (!isSnippetCategory(input.category)) {
    return "Kategori tidak dikenal, pilih HTML, CSS, atau JavaScript.";
  }
  const code = input.code;
  if (code.trim().length === 0) return "Kode snippet masih kosong.";
  if (code.length > MAX_CODE_LENGTH) {
    return `Kode terlalu panjang, maksimal ${MAX_CODE_LENGTH} karakter.`;
  }
  if (input.note.length > MAX_NOTE_LENGTH) {
    return `Catatan terlalu panjang, maksimal ${MAX_NOTE_LENGTH} karakter.`;
  }
  if (nameTaken(list, name, ignoreId)) {
    return `Nama "${name}" sudah dipakai snippet lain.`;
  }
  return null;
}

/** Tambah snippet baru. Gagal mengembalikan error, daftar tidak berubah. */
export function addSnippet(
  list: Snippet[],
  input: SnippetInput,
  createdAt: number = Date.now(),
): { list: Snippet[]; snippet: Snippet } | { error: string } {
  if (list.length >= MAX_SNIPPETS) {
    return { error: `Brankas penuh, maksimal ${MAX_SNIPPETS} snippet.` };
  }
  const error = validateSnippetInput(input, list);
  if (error) return { error };
  const snippet: Snippet = {
    id: newSnippetId(),
    name: input.name.trim(),
    category: input.category,
    code: input.code,
    note: input.note.trim(),
    createdAt,
    updatedAt: createdAt,
  };
  return { list: [snippet, ...list], snippet };
}

/** Ganti nama snippet. Nama harus unik dan tidak kosong. */
export function renameSnippet(
  list: Snippet[],
  id: string,
  newName: string,
  updatedAt: number = Date.now(),
): { list: Snippet[] } | { error: string } {
  const target = list.find((s) => s.id === id);
  if (!target) return { error: "Snippet tidak ditemukan." };
  const name = newName.trim();
  if (name.length === 0) return { error: "Nama snippet belum diisi." };
  if (name.length > MAX_NAME_LENGTH) {
    return {
      error: `Nama terlalu panjang, maksimal ${MAX_NAME_LENGTH} karakter.`,
    };
  }
  if (nameTaken(list, name, id)) {
    return { error: `Nama "${name}" sudah dipakai snippet lain.` };
  }
  return {
    list: list.map((s) =>
      s.id === id ? { ...s, name, updatedAt } : s,
    ),
  };
}

/** Hapus snippet berdasarkan id. Id yang tidak ada tidak mengubah apa-apa. */
export function deleteSnippet(list: Snippet[], id: string): Snippet[] {
  return list.filter((s) => s.id !== id);
}

/** Cari snippet berdasarkan nama, catatan, atau isi kode, plus filter kategori. */
export function filterSnippets(
  list: Snippet[],
  query: string,
  category: SnippetCategory | "semua",
): Snippet[] {
  const q = query.trim().toLowerCase();
  return list.filter((s) => {
    if (category !== "semua" && s.category !== category) return false;
    if (q.length === 0) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.note.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q)
    );
  });
}

/**
 * Gabung daftar lokal dan remote: satu entri per id, versi yang
 * terakhir diubah yang menang. Hasil diurutkan terbaru dulu.
 */
export function mergeSnippets(local: Snippet[], remote: Snippet[]): Snippet[] {
  const byId = new Map<string, Snippet>();
  for (const s of local) byId.set(s.id, s);
  for (const s of remote) {
    const existing = byId.get(s.id);
    // Remote menang hanya kalau benar-benar lebih baru; kalau
    // waktunya sama, versi lokal dipertahankan supaya merge tidak
    // menimpa snippet lokal yang sama barunya.
    if (!existing || s.updatedAt > existing.updatedAt) {
      byId.set(s.id, s);
    }
  }
  return [...byId.values()].sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Saring satu baris data mentah (localStorage / Supabase) jadi Snippet, atau null. */
export function normalizeSnippet(raw: unknown): Snippet | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (!isValidSnippetId(r.id)) return null;
  if (typeof r.name !== "string" || r.name.trim().length === 0) return null;
  if (!isSnippetCategory(r.category)) return null;
  if (typeof r.code !== "string" || r.code.trim().length === 0) return null;
  const createdAt =
    typeof r.createdAt === "number"
      ? r.createdAt
      : typeof r.created_at === "string"
        ? Date.parse(r.created_at)
        : NaN;
  const updatedAt =
    typeof r.updatedAt === "number"
      ? r.updatedAt
      : typeof r.updated_at === "string"
        ? Date.parse(r.updated_at)
        : NaN;
  if (!Number.isFinite(createdAt) || !Number.isFinite(updatedAt)) return null;
  return {
    id: r.id,
    name: r.name.trim().slice(0, MAX_NAME_LENGTH),
    category: r.category,
    code: r.code.slice(0, MAX_CODE_LENGTH),
    note: typeof r.note === "string" ? r.note.slice(0, MAX_NOTE_LENGTH) : "",
    createdAt,
    updatedAt,
  };
}

function storage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadSnippets(): Snippet[] {
  try {
    const store = storage();
    if (!store) return [];
    const raw = store.getItem(SNIPPETS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const list = parsed
      .map(normalizeSnippet)
      .filter((s): s is Snippet => s !== null);
    return list
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_SNIPPETS);
  } catch {
    return [];
  }
}

export function saveSnippets(list: Snippet[]): void {
  try {
    storage()?.setItem(SNIPPETS_KEY, JSON.stringify(list.slice(0, MAX_SNIPPETS)));
  } catch {
    // Penyimpanan penuh atau tidak tersedia, daftar sesi ini tetap tampil.
  }
}
