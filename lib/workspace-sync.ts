import { createClient } from "./supabase/client";
import type { WorkspaceFile, WorkspaceLanguage } from "./workspace";
import { languageFromName } from "./workspace";

/**
 * Sinkronisasi file workspace ke Supabase (tabel `user_files`).
 * Semua fungsi aman dipanggil saat belum masuk atau saat jaringan gagal:
 * hasilnya null/false dan pemanggil memakai localStorage sebagai gantinya.
 */

export async function getWorkspaceUserId(): Promise<string | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    return data.user ? data.user.id : null;
  } catch {
    return null;
  }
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
  return {
    id: row.id,
    name: row.name,
    language,
    content: row.content ?? "",
    updatedAt: Date.parse(row.updated_at) || Date.now(),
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
    const files = (data as UserFileRow[])
      .map(rowToFile)
      .filter((f): f is WorkspaceFile => f !== null);
    return files;
  } catch {
    return null;
  }
}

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
