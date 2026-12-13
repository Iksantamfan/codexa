// Mode Satu Tangan: pindahkan tombol penting (Jalankan, navigasi
// pelajaran, pengalih Editor/Preview) ke bilah bawah yang gampang
// dijangkau jempol di HP. Pengaturan disimpan di localStorage saja,
// jadi berlaku untuk tamu dan pengguna login tanpa migrasi Supabase.
// Modul ini hanya menyentuh window/localStorage dari dalam fungsi,
// jadi aman diimpor komponen client.

export type OneHandHand = "kiri" | "kanan";

export type OneHandSettings = {
  enabled: boolean;
  hand: OneHandHand;
};

export const ONE_HAND_DEFAULT: OneHandSettings = {
  enabled: false,
  hand: "kanan",
};

const SETTINGS_KEY = "codexa-one-hand-v1";

const settingsListeners = new Set<() => void>();
let cachedSettings: OneHandSettings = ONE_HAND_DEFAULT;
let settingsLoaded = false;

function notifySettings() {
  settingsListeners.forEach((fn) => fn());
}

function parseSettings(raw: string | null): OneHandSettings {
  if (raw === null) return ONE_HAND_DEFAULT;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return ONE_HAND_DEFAULT;
    }
    const obj = parsed as Record<string, unknown>;
    return {
      enabled: obj.enabled === true,
      hand: obj.hand === "kiri" ? "kiri" : "kanan",
    };
  } catch {
    return ONE_HAND_DEFAULT;
  }
}

export function loadOneHandSettings(): OneHandSettings {
  if (typeof window === "undefined") return ONE_HAND_DEFAULT;
  try {
    return parseSettings(window.localStorage.getItem(SETTINGS_KEY));
  } catch {
    return ONE_HAND_DEFAULT;
  }
}

export function saveOneHandSettings(next: OneHandSettings): void {
  cachedSettings = next;
  settingsLoaded = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // localStorage tidak tersedia, pengaturan cukup berlaku sesi ini.
    }
  }
  notifySettings();
}

// Snapshot untuk useSyncExternalStore: objek yang sama sampai ada
// perubahan. Nilai server selalu default (mode mati). Pemuatan dari
// localStorage HANYA lewat initOneHandSettings() / save, bukan di
// dalam getSnapshot: getSnapshot tidak boleh bermutasi, karena React
// bisa memanggilnya kapan saja dan membandingkan hasilnya.
export function getOneHandSettingsSnapshot(): OneHandSettings {
  return cachedSettings;
}

export function subscribeOneHandSettings(fn: () => void): () => void {
  // Pemuatan pertama dilakukan di sini (saat komponen mount di
  // client), bukan di getSnapshot, supaya getSnapshot tetap murni.
  initOneHandSettings();
  settingsListeners.add(fn);
  return () => {
    settingsListeners.delete(fn);
  };
}

// Muat pengaturan tersimpan ke cache setelah mount, supaya pembacaan
// berikutnya tidak perlu menyentuh localStorage lagi. getSnapshot
// juga memuatnya sendiri saat pertama dibaca, jadi fungsi ini hanya
// jalan pintas untuk pemakaian di luar React.
export function initOneHandSettings(): void {
  if (typeof window === "undefined") return;
  if (!settingsLoaded) {
    settingsLoaded = true;
    cachedSettings = loadOneHandSettings();
  }
}

// Registri aksi untuk bilah bawah: komponen yang punya tombol penting
// (CodeRunner, LessonContent, Workspace) mendaftarkan aksinya di sini,
// OneHandBar menampilkannya. Fungsi onClick disimpan di memori saja,
// tidak pernah masuk localStorage.
export type OneHandActionKind = "run" | "prev" | "next" | "view";

export type OneHandAction = {
  id: string;
  label: string;
  kind: OneHandActionKind;
  /** Tautan, dipakai kalau aksi adalah navigasi. */
  href?: string;
  /** Aksi langsung, dipakai kalau bukan navigasi. */
  onClick?: () => void;
  /** Tombol utama (Jalankan / Preview), tampil lebih menonjol. */
  primary?: boolean;
  /** Keadaan aktif (misal tab Editor/Preview yang sedang tampil). */
  active?: boolean;
};

const actionListeners = new Set<() => void>();
const actionGroups = new Map<string, OneHandAction[]>();
let cachedActions: OneHandAction[] = [];

function notifyActions() {
  actionListeners.forEach((fn) => fn());
}

export function registerOneHandActions(
  groupId: string,
  actions: OneHandAction[],
): void {
  actionGroups.set(groupId, actions);
  cachedActions = [...actionGroups.values()].flat();
  notifyActions();
}

export function unregisterOneHandActions(groupId: string): void {
  if (!actionGroups.has(groupId)) return;
  actionGroups.delete(groupId);
  cachedActions = [...actionGroups.values()].flat();
  notifyActions();
}

/**
 * Perbarui penanda `active` satu grup tanpa mendaftar ulang seluruh
 * aksi (misalnya tab Editor/Preview yang sedang tampil). onClick
 * tidak disentuh, jadi pendaftaran cukup sekali saat mount.
 */
export function setOneHandGroupActive(
  groupId: string,
  activeId: string | null,
): void {
  const group = actionGroups.get(groupId);
  if (!group) return;
  const next = group.map((a) => ({ ...a, active: a.id === activeId }));
  actionGroups.set(groupId, next);
  cachedActions = [...actionGroups.values()].flat();
  notifyActions();
}

// Snapshot stabil untuk useSyncExternalStore: array yang sama sampai
// ada grup yang mendaftar atau membatalkan pendaftaran.
export function getOneHandActionsSnapshot(): OneHandAction[] {
  return cachedActions;
}

export function subscribeOneHandActions(fn: () => void): () => void {
  actionListeners.add(fn);
  return () => {
    actionListeners.delete(fn);
  };
}
