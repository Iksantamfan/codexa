import { createClient } from "./supabase/client";
import { getWorkspaceUserId } from "./workspace-sync";
import {
  generateDuelCode,
  normalizeDuelCode,
  type DuelRow,
} from "./duel";

/**
 * Sinkronisasi Duel Kode ke Supabase (tabel `duels`).
 * Pola sama seperti Portofolio dan Brankas Snippet: semua fungsi aman
 * dipanggil saat belum masuk atau saat jaringan gagal, hasilnya
 * null/false dan pemanggil menampilkan pesan yang jelas. Kalau migrasi
 * tabel belum diterapkan, semua panggilan gagal diam-diam dan halaman
 * duel menjelaskan bahwa duel belum bisa dibuat.
 *
 * Duel memakai polling: tidak ada realtime di Codexa, jadi ruang duel
 * memuat ulang baris duel tiap 3 detik (lihat DUEL_POLL_MS).
 */

export type DuelUser = { id: string; name: string };

export async function getDuelUser(): Promise<DuelUser | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return null;
    const name =
      (user.user_metadata?.display_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Pembelajar";
    return { id: user.id, name };
  } catch {
    return null;
  }
}

export function getDuelUserId(): Promise<string | null> {
  return getWorkspaceUserId();
}

const DUEL_COLUMNS =
  "id, code, challenge_id, host_id, host_name, guest_id, guest_name, status, host_passed, host_passed_tests, host_passed_at, guest_passed, guest_passed_tests, guest_passed_at, winner_id, created_at, started_at";

function isDuelRow(value: unknown): value is DuelRow {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.code === "string" &&
    typeof row.challenge_id === "string" &&
    typeof row.host_id === "string" &&
    typeof row.status === "string"
  );
}

export async function createDuel(
  user: DuelUser,
  challengeId: string,
): Promise<{ duel: DuelRow | null; message: string }> {
  try {
    const supabase = createClient();
    // Kode undangan dibuat di perangkat; kalau kebetulan bentrok dengan
    // duel lain, coba kode baru sampai 3 kali.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const code = generateDuelCode();
      const { data, error } = await supabase
        .from("duels")
        .insert({
          code,
          challenge_id: challengeId,
          host_id: user.id,
          host_name: user.name,
          status: "waiting",
        })
        .select(DUEL_COLUMNS)
        .single();
      if (!error && data && isDuelRow(data)) {
        return { duel: data, message: "Duel berhasil dibuat." };
      }
      if (error && !error.message.includes("duels_code_key")) {
        return { duel: null, message: "Duel gagal dibuat, coba lagi sebentar lagi." };
      }
    }
    return { duel: null, message: "Duel gagal dibuat, coba lagi sebentar lagi." };
  } catch {
    return { duel: null, message: "Duel gagal dibuat, coba lagi sebentar lagi." };
  }
}

export async function loadDuelByCode(code: string): Promise<DuelRow | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("duels")
      .select(DUEL_COLUMNS)
      .eq("code", normalizeDuelCode(code))
      .maybeSingle();
    if (error || !data || !isDuelRow(data)) return null;
    return data;
  } catch {
    return null;
  }
}

export async function loadDuelById(id: string): Promise<DuelRow | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("duels")
      .select(DUEL_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (error || !data || !isDuelRow(data)) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Gabung duel sebagai tamu. Hanya berhasil kalau duel masih menunggu
 * dan belum ada tamu; kondisi ditulis di query supaya dua orang yang
 * gabung bersamaan tidak saling menimpa.
 */
export async function joinDuel(
  duelId: string,
  user: DuelUser,
): Promise<{ ok: boolean; message: string }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("duels")
      .update({
        guest_id: user.id,
        guest_name: user.name,
        status: "playing",
        started_at: new Date().toISOString(),
      })
      .eq("id", duelId)
      .eq("status", "waiting")
      .is("guest_id", null)
      .select("id")
      .maybeSingle();
    if (error) {
      return { ok: false, message: "Gagal gabung duel, coba lagi sebentar lagi." };
    }
    if (!data) {
      return { ok: false, message: "Duel ini sudah punya lawan atau sudah tidak menunggu." };
    }
    return { ok: true, message: "Berhasil gabung duel." };
  } catch {
    return { ok: false, message: "Gagal gabung duel, coba lagi sebentar lagi." };
  }
}

/**
 * Simpan progres pengerjaan sendiri (jumlah test lolos). Dipanggil
 * tiap kali pemain menekan Periksa jawaban di ruang duel.
 */
export async function updateDuelProgress(
  duelId: string,
  role: "host" | "guest",
  passed: boolean,
  passedTests: number,
): Promise<boolean> {
  try {
    const supabase = createClient();
    const fields =
      role === "host"
        ? {
            host_passed: passed,
            host_passed_tests: passedTests,
            ...(passed ? { host_passed_at: new Date().toISOString() } : {}),
          }
        : {
            guest_passed: passed,
            guest_passed_tests: passedTests,
            ...(passed ? { guest_passed_at: new Date().toISOString() } : {}),
          };
    const { error } = await supabase
      .from("duels")
      .update(fields)
      .eq("id", duelId);
    return !error;
  } catch {
    return false;
  }
}

/**
 * Klaim kemenangan setelah lolos semua test. Hanya berhasil kalau
 * belum ada pemenang; kondisi ditulis di query supaya yang lolos
 * duluan di server yang menang, walau keduanya lolos hampir bersamaan.
 */
export async function claimDuelWin(
  duelId: string,
  userId: string,
): Promise<boolean> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("duels")
      .update({ winner_id: userId, status: "finished" })
      .eq("id", duelId)
      .is("winner_id", null)
      .select("id")
      .maybeSingle();
    return !error && Boolean(data);
  } catch {
    return false;
  }
}

/** Batalkan duel yang masih menunggu atau berlangsung (hanya host). */
export async function cancelDuel(
  duelId: string,
  userId: string,
): Promise<boolean> {
  try {
    const supabase = createClient();
    const { error } = await supabase
      .from("duels")
      .update({ status: "cancelled" })
      .eq("id", duelId)
      .eq("host_id", userId)
      .in("status", ["waiting", "playing"]);
    return !error;
  } catch {
    return false;
  }
}

/** Duel aktif milik pengguna (host atau tamu), terbaru dulu. */
export async function loadMyActiveDuels(
  userId: string,
): Promise<DuelRow[] | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("duels")
      .select(DUEL_COLUMNS)
      .or(`host_id.eq.${userId},guest_id.eq.${userId}`)
      .in("status", ["waiting", "playing"])
      .order("created_at", { ascending: false })
      .limit(10);
    if (error || !data) return null;
    return (data as unknown[]).filter(isDuelRow);
  } catch {
    return null;
  }
}
