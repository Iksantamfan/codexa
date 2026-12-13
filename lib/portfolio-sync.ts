import { createClient } from "./supabase/client";
import { getWorkspaceUserId } from "./workspace-sync";
import {
  normalizePortfolioData,
  type PortfolioData,
} from "./portfolio";

/**
 * Sinkronisasi Portofolio Otomatis ke Supabase (tabel `portfolios`).
 * Pola sama seperti Brankas Snippet: semua fungsi aman dipanggil saat
 * belum masuk atau saat jaringan gagal, hasilnya null/false dan
 * pemanggil menampilkan pesan yang jelas. Kalau migrasi tabel belum
 * diterapkan, semua panggilan gagal diam-diam dan editor menjelaskan
 * bahwa penerbitan belum bisa dilakukan.
 * Satu baris per pengguna (primary key user_id); slug unik antar pengguna.
 */

export async function getPortfolioUserId(): Promise<string | null> {
  return getWorkspaceUserId();
}

type PortfolioRow = {
  user_id: string;
  slug: string;
  display_name: string;
  bio: string;
  theme: string;
  works: unknown;
  stats: unknown;
  published: boolean;
  updated_at: string;
};

function rowToData(row: PortfolioRow): PortfolioData | null {
  return normalizePortfolioData({
    slug: row.slug,
    display_name: row.display_name,
    bio: row.bio,
    theme: row.theme,
    works: row.works,
    stats: row.stats,
    published: row.published,
    updated_at: row.updated_at,
  });
}

export async function loadOwnPortfolio(
  userId: string,
): Promise<PortfolioData | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("portfolios")
      .select(
        "user_id, slug, display_name, bio, theme, works, stats, published, updated_at",
      )
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !data) {
      if (error) console.warn("[portfolio] gagal memuat portofolio:", error);
      return null;
    }
    return rowToData(data as PortfolioRow);
  } catch {
    return null;
  }
}

/** Cek apakah slug masih bebas. null berarti tidak bisa memeriksa. */
export async function isSlugAvailable(
  slug: string,
  ownUserId: string,
): Promise<boolean | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("portfolios")
      .select("user_id")
      .eq("slug", slug)
      .maybeSingle();
    if (error) return null;
    if (!data) return true;
    return (data as { user_id: string }).user_id === ownUserId;
  } catch {
    return null;
  }
}

export async function upsertPortfolio(
  userId: string,
  data: PortfolioData,
): Promise<{ ok: boolean; message: string }> {
  try {
    const supabase = createClient();
    const { error } = await supabase.from("portfolios").upsert(
      {
        user_id: userId,
        slug: data.slug,
        display_name: data.displayName,
        bio: data.bio,
        theme: data.theme,
        works: data.works,
        stats: data.stats,
        published: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
    if (error) {
      // Pelanggaran unique slug: dipakai pengguna lain. Cek kode
      // Postgres 23505, bukan nama constraint di pesan error yang
      // bisa berubah kalau constraint diganti nama.
      if (error.code === "23505") {
        return {
          ok: false,
          message:
            "Nama tautan itu sudah dipakai orang lain, coba nama lain.",
        };
      }
      console.warn("[portfolio] gagal menerbitkan portofolio:", error);
      return {
        ok: false,
        message: "Portofolio gagal diterbitkan, coba lagi sebentar lagi.",
      };
    }
    return { ok: true, message: "Portofolio berhasil diterbitkan." };
  } catch {
    return {
      ok: false,
      message: "Portofolio gagal diterbitkan, coba lagi sebentar lagi.",
    };
  }
}

export async function unpublishPortfolio(
  userId: string,
): Promise<boolean> {
  try {
    const supabase = createClient();
    const { error } = await supabase
      .from("portfolios")
      .update({ published: false, updated_at: new Date().toISOString() })
      .eq("user_id", userId);
    if (error) console.warn("[portfolio] gagal menyembunyikan portofolio:", error);
    return !error;
  } catch {
    return false;
  }
}
