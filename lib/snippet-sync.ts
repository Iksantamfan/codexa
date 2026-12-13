import { createClient } from "./supabase/client";
import { getWorkspaceUserId } from "./workspace-sync";
import { normalizeSnippet } from "./snippets";
import type { Snippet } from "./snippets";

/**
 * Sinkronisasi Brankas Snippet ke Supabase (tabel `snippets`).
 * Pola sama seperti file workspace: localStorage tetap sumber kebenaran,
 * semua fungsi aman dipanggil saat belum masuk atau saat jaringan gagal:
 * hasilnya null/false dan pemanggil memakai localStorage saja.
 * Kalau tabel migrasi belum diterapkan, semua panggilan gagal diam-diam.
 */

export async function getSnippetUserId(): Promise<string | null> {
  return getWorkspaceUserId();
}

type SnippetRow = {
  id: string;
  name: string;
  category: string;
  code: string;
  note: string;
  created_at: string;
  updated_at: string;
};

export async function loadRemoteSnippets(
  userId: string,
): Promise<Snippet[] | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("snippets")
      .select("id, name, category, code, note, created_at, updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });
    if (error || !data) {
      if (error) console.warn("[snippet] gagal memuat snippet remote:", error);
      return null;
    }
    return (data as SnippetRow[])
      .map((row) =>
        normalizeSnippet({
          id: row.id,
          name: row.name,
          category: row.category,
          code: row.code,
          note: row.note,
          created_at: row.created_at,
          updated_at: row.updated_at,
        }),
      )
      .filter((s): s is Snippet => s !== null);
  } catch {
    return null;
  }
}

export async function upsertRemoteSnippet(
  userId: string,
  snippet: Snippet,
): Promise<boolean> {
  try {
    const supabase = createClient();
    // onConflict "id": id adalah primary key tabel dan RLS membatasi
    // baris ke pemiliknya saja (lihat migrasi snippets), jadi upsert
    // tidak bisa menimpa snippet pengguna lain. Tidak ada unique
    // constraint (user_id, id), jadi "user_id,id" tidak bisa dipakai
    // sebagai target konflik di sini.
    const { error } = await supabase.from("snippets").upsert(
      {
        id: snippet.id,
        user_id: userId,
        name: snippet.name,
        category: snippet.category,
        code: snippet.code,
        note: snippet.note,
        created_at: new Date(snippet.createdAt).toISOString(),
        updated_at: new Date(snippet.updatedAt).toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) console.warn("[snippet] gagal menyimpan snippet remote:", error);
    return !error;
  } catch {
    return false;
  }
}

export async function deleteRemoteSnippet(
  userId: string,
  snippetId: string,
): Promise<boolean> {
  try {
    const supabase = createClient();
    const { error } = await supabase
      .from("snippets")
      .delete()
      .eq("user_id", userId)
      .eq("id", snippetId);
    if (error) console.warn("[snippet] gagal menghapus snippet remote:", error);
    return !error;
  } catch {
    return false;
  }
}
