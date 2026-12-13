/**
 * Mesin Waktu Kode (round-3 no 3).
 * Titik simpan otomatis setiap kode berhasil dijalankan, plus simpan
 * manual. Disimpan di localStorage per latihan/file, maksimal 20
 * titik simpan terakhir. Logika murni, bisa diuji Node.
 *
 * Definisi "berhasil jalan":
 * - Latihan: semua cek latihan lolos (satu-satunya sinyal sukses
 *   yang bisa dibaca parent; error runtime JS di iframe tidak
 *   dilaporkan ke parent).
 * - Workspace: perintah `run` di terminal selesai tanpa error.
 */

export type SnapshotSource = "run" | "manual" | "restore";

export type CodeSnapshot = {
  id: string;
  code: string;
  createdAt: number;
  source: SnapshotSource;
};

export const TIME_MACHINE_MAX = 20;

export function snapshotKey(scope: "lesson" | "workspace", id: string): string {
  return scope === "lesson"
    ? `codexa-time-machine-lesson-${id}`
    : `codexa-time-machine-workspace-${id}`;
}

export function newSnapshotId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `snap-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  }
}

export function formatSnapshotTime(createdAt: number): string {
  return new Date(createdAt).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function snapshotLabel(snap: CodeSnapshot): string {
  const time = formatSnapshotTime(snap.createdAt);
  if (snap.source === "run") return `Berhasil jalan ${time}`;
  if (snap.source === "manual") return `Disimpan manual ${time}`;
  return `Disimpan sebelum kembali ${time}`;
}

/**
 * Tambah titik simpan; kode yang sama dengan titik terakhir tidak
 * diduplikasi. Daftar diurutkan dari yang paling lama ke terbaru.
 */
export function addSnapshot(
  list: CodeSnapshot[],
  code: string,
  source: SnapshotSource,
  createdAt: number = Date.now(),
): CodeSnapshot[] {
  if (list.length > 0 && list[list.length - 1].code === code) return list;
  const next = [
    ...list,
    { id: newSnapshotId(), code, createdAt, source },
  ];
  return next.length > TIME_MACHINE_MAX
    ? next.slice(next.length - TIME_MACHINE_MAX)
    : next;
}

/**
 * Kembali ke titik simpan: versi yang sedang berjalan ikut disimpan
 * dulu supaya tidak hilang, kecuali kode itu sudah ada di daftar
 * (misal bolak-balik antar dua titik simpan), supaya restore
 * berulang tidak memenuhi kuota 20 dengan cepat.
 * Mengembalikan kode tujuan dan daftar baru, atau null kalau id
 * tidak ditemukan.
 */
export function restoreSnapshot(
  list: CodeSnapshot[],
  id: string,
  currentCode: string,
  createdAt: number = Date.now(),
): { code: string; list: CodeSnapshot[] } | null {
  const target = list.find((s) => s.id === id);
  if (!target) return null;
  if (target.code === currentCode) return { code: currentCode, list };
  if (list.some((s) => s.code === currentCode)) {
    return { code: target.code, list };
  }
  return {
    code: target.code,
    list: addSnapshot(list, currentCode, "restore", createdAt),
  };
}

/** Ringkasan singkat perubahan baris dari versi lama ke versi baru. */
export function summarizeDiff(prevCode: string, nextCode: string): string {
  const prev = new Map<string, number>();
  for (const line of prevCode.split("\n")) {
    prev.set(line, (prev.get(line) ?? 0) + 1);
  }
  let added = 0;
  for (const line of nextCode.split("\n")) {
    const n = prev.get(line) ?? 0;
    if (n > 0) prev.set(line, n - 1);
    else added++;
  }
  let removed = 0;
  for (const n of prev.values()) removed += n;
  const parts: string[] = [];
  if (added > 0) parts.push(`${added} baris ditambah`);
  if (removed > 0) parts.push(`${removed} baris dihapus`);
  return parts.length > 0 ? parts.join(", ") : "tidak ada perubahan baris";
}

function storage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadSnapshots(key: string): CodeSnapshot[] {
  try {
    const store = storage();
    if (!store) return [];
    const raw = store.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const list = parsed.filter(
      (s): s is CodeSnapshot =>
        typeof s === "object" &&
        s !== null &&
        typeof (s as CodeSnapshot).id === "string" &&
        typeof (s as CodeSnapshot).code === "string" &&
        typeof (s as CodeSnapshot).createdAt === "number" &&
        (s as CodeSnapshot).source !== undefined,
    );
    return list.slice(-TIME_MACHINE_MAX);
  } catch {
    return [];
  }
}

export function saveSnapshots(key: string, list: CodeSnapshot[]): void {
  try {
    storage()?.setItem(key, JSON.stringify(list));
  } catch {
    // Penyimpanan penuh atau tidak tersedia, riwayat sesi ini tetap tampil.
  }
}
