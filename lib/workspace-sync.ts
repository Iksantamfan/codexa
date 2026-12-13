import { createClient } from "./supabase/client";
import type { WorkspaceFile, WorkspaceLanguage } from "./workspace";
import { languageFromName } from "./workspace";

/**
 * Sinkronisasi file workspace ke Supabase (tabel `user_files`).
 * Semua fungsi aman dipanggil saat belum masuk atau saat jaringan gagal:
 * hasilnya null/false dan pemanggil memakai localStorage sebagai gantinya.
 */

/** Cache id pengguna + janji yang sedang berjalan, supaya getUser()
 * (panggilan jaringan) tidak diulang tiap autosave. TTL 60 detik;
 * kalau pengguna keluar lalu masuk lagi, cache lama kedaluwarsa
 * sendiri. Error tetap menghasilkan null, bukan id basi. */
let cachedUserId: string | null = null;
let cachedUserIdAt = 0;
let userIdPromise: Promise<string | null> | null = null;
const USER_ID_CACHE_TTL_MS = 60_000;

export async function getWorkspaceUserId(): Promise<string | null> {
  const now = Date.now();
  if (cachedUserId !== null && now - cachedUserIdAt < USER_ID_CACHE_TTL_MS) {
    return cachedUserId;
  }
  if (!userIdPromise) {
    userIdPromise = (async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.getUser();
        if (error) {
          console.warn("Gagal membaca pengguna workspace:", error.message);
          return null;
        }
        return data.user ? data.user.id : null;
      } catch (err) {
        console.warn("Gagal membaca pengguna workspace:", err);
        return null;
      } finally {
        userIdPromise = null;
      }
    })();
  }
  const id = await userIdPromise;
  if (id !== null) {
    cachedUserId = id;
    cachedUserIdAt = Date.now();
  }
  return id;
}

type UserFileRow = {
  id: string;
  name: string;
  language: string;
  content: string;
  updated_at: string;
};

function rowToFile(row: UserFileRow): WorkspaceFile | null {
  const language = languageFromName(row.name) as WorkspaceLanguage | null;
  if (!language) return null;
  // Bahasa dari server harus cocok dengan nama file; kalau beda,
  // barisnya dibuang daripada disimpan dengan bahasa yang salah.
  if (
    typeof row.language === "string" &&
    row.language !== "" &&
    row.language !== language
  ) {
    return null;
  }
  // updated_at rusak (NaN) tidak boleh diam-diam jadi Date.now(),
  // karena file rusak akan tampak paling baru. Buang barisnya.
  const parsed = Date.parse(row.updated_at);
  if (!Number.isFinite(parsed)) return null;
  return {
    id: row.id,
    name: row.name,
    language,
    content: row.content ?? "",
    updatedAt: parsed,
  };
}

export async function loadRemoteFiles(
  userId: string,
): Promise<WorkspaceFile[] | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("user_files")
      .select("id, name, language, content, updated_at")
      .eq("user_id", userId)
      .order("name", { ascending: true });
    if (error || !data) return null;
    const rows = data as UserFileRow[];
    const files: WorkspaceFile[] = [];
    let dropped = 0;
    for (const row of rows) {
      const file = rowToFile(row);
      if (file) files.push(file);
      else dropped += 1;
    }
    if (dropped > 0) {
      console.warn(
        `${dropped} file workspace dari server dibuang karena namanya tidak valid, bahasanya tidak cocok, atau tanggalnya rusak.`,
      );
    }
    return files;
  } catch {
    return null;
  }
}

/**
 * Keamanan antar pengguna di sini bergantung penuh pada RLS tabel
 * `user_files` (policy UPDATE/INSERT own-row, migrasi
 * 20261211_user_files.sql). `onConflict: "id"` dipakai karena `id`
 * adalah primary key; `onConflict: "user_id,id"` TIDAK bisa dipakai
 * tanpa migrasi baru, karena tidak ada unique constraint (user_id,
 * id) di tabel (yang ada hanya unique (user_id, name)). Kalau suatu
 * saat constraint itu ditambah, ganti ke "user_id,id".
 */
export async function upsertRemoteFile(
  userId: string,
  file: WorkspaceFile,
): Promise<boolean> {
  try {
    const supabase = createClient();
    const { error } = await supabase.from("user_files").upsert(
      {
        id: file.id,
        user_id: userId,
        name: file.name,
        language: file.language,
        content: file.content,
        updated_at: new Date(file.updatedAt).toISOString(),
      },
      { onConflict: "id" },
    );
    return !error;
  } catch {
    return false;
  }
}

export async function deleteRemoteFile(
  userId: string,
  fileId: string,
): Promise<boolean> {
  try {
    const supabase = createClient();
    const { error } = await supabase
      .from("user_files")
      .delete()
      .eq("user_id", userId)
      .eq("id", fileId);
    return !error;
  } catch {
    return false;
  }
}
