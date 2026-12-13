import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import {
  GUEST_LESSON_HEADER,
  isGuestLessonPath,
} from "@/lib/guest";
import { isKamusPath, KAMUS_HEADER } from "@/lib/dictionary";
import { isPortfolioPath } from "@/lib/portfolio";
import { isSharePath } from "@/lib/share";

const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/auth/callback",
  "/manifest.webmanifest",
  "/sw.js",
];

const AUTH_PAGES = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isGuestLesson = isGuestLessonPath(pathname);
  const isKamus = isKamusPath(pathname);

  // Hapus dulu header penanda yang dikirim dari luar: penanda ini hanya
  // boleh dipasang proxy sendiri di bawah, untuk rute yang memang
  // diizinkan tamu. Tanpa ini, pengunjung bisa memalsukan header dan
  // meyakinkan layout bahwa ia sedang membuka pelajaran tamu/kamus.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(GUEST_LESSON_HEADER);
  requestHeaders.delete(KAMUS_HEADER);
  // Teruskan penanda ke layout supaya halaman pelajaran tamu dan kamus
  // boleh dirender tanpa sesi. Penanda ini bukan gerbang keamanan: proxy
  // di bawah tetap memeriksa sesi dan mengarahkan semua rute lain ke /login.
  if (isGuestLesson) requestHeaders.set(GUEST_LESSON_HEADER, "1");
  if (isKamus) requestHeaders.set(KAMUS_HEADER, "1");
  const response = NextResponse.next({ request: { headers: requestHeaders } });

  const isPublic =
    PUBLIC_PATHS.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`),
    ) || isGuestLesson
    || isKamus
    || isSharePath(pathname)
    || isPortfolioPath(pathname);

  // Fail-closed: kalau Supabase belum dikonfigurasi, jangan teruskan
  // request begitu saja. Hanya rute publik yang lolos, sisanya ke /login.
  // Dulu di sini proxy mengembalikan response tanpa cek sesi apa pun.
  if (!SUPABASE_CONFIGURED) {
    if (isPublic) return response;
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Rute publik tidak butuh sesi, jadi jangan panggil getUser() untuk
  // mereka. Pengecualian: /login dan /register tetap dicek supaya
  // pengguna yang sudah masuk diarahkan ke beranda.
  if (isPublic && !AUTH_PAGES.includes(pathname)) {
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && AUTH_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
