import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import AppShell from "@/components/AppShell";
import { GUEST_LESSON_HEADER } from "@/lib/guest";
import { KAMUS_HEADER } from "@/lib/dictionary";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: ReactNode }) {
  if (!SUPABASE_CONFIGURED) {
    return (
      <AppShell user={{ name: "Tamu", email: "Mode lokal, Supabase belum dikonfigurasi" }}>
        {children}
      </AppShell>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Tamu hanya boleh sampai sini bila proxy menandai permintaan ini
  // sebagai pelajaran pertama atau kamus. Proxy tetap jadi gerbangnya:
  // semua rute lain sudah diarahkan ke /login sebelum layout ini
  // berjalan, jadi header ini tidak bisa dipakai untuk membuka rute lain.
  const headerList = await headers();
  const isGuestLesson = headerList.get(GUEST_LESSON_HEADER) === "1";
  const isKamus = headerList.get(KAMUS_HEADER) === "1";

  if (!user && !isGuestLesson && !isKamus) {
    redirect("/login");
  }

  const name = user
    ? (user.user_metadata?.display_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Pembelajar"
    : "Tamu";
  const email = user
    ? (user.email ?? "")
    : "Mode tamu, daftar untuk menyimpan progres";

  return (
    <AppShell user={{ name, email }}>{children}</AppShell>
  );
}
