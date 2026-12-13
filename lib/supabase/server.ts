import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_CONFIGURED } from "./client";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Dipanggil dari Server Component, pengubahan cookie diabaikan.
          }
        },
      },
    },
  );
}

export { SUPABASE_CONFIGURED };

/**
 * Ambil user yang sedang masuk, di-cache per request. Layout dan
 * halaman memanggil getUser() masing-masing, tanpa helper bersama
 * mereka membuat panggilan auth berulang dalam satu request yang sama.
 * `cache()` React mendedupe berdasarkan fungsi yang sama, jadi semua
 * pemanggil harus memakai helper ini, bukan getUser() langsung dari
 * client Supabase.
 */
export const getCurrentUser = cache(async () => {
  if (!SUPABASE_CONFIGURED) return null;
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) return null;
  return user;
});
