import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  GUEST_LESSON_HEADER,
  isGuestLessonPath,
} from "@/lib/guest";
import { isKamusPath, KAMUS_HEADER } from "@/lib/dictionary";
import { isPortfolioPath } from "@/lib/portfolio";
import { isSharePath } from "@/lib/share";

const SUPABASE_CONFIGURED = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/auth/callback",
  "/manifest.webmanifest",
  "/sw.js",
];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isGuestLesson = isGuestLessonPath(pathname);
  const isKamus = isKamusPath(pathname);
  // Teruskan penanda ke layout supaya halaman pelajaran tamu dan kamus
  // boleh dirender tanpa sesi. Penanda ini bukan gerbang keamanan: proxy
  // di bawah tetap memeriksa sesi dan mengarahkan semua rute lain ke /login.
  const requestHeaders = new Headers(request.headers);
  if (isGuestLesson) requestHeaders.set(GUEST_LESSON_HEADER, "1");
  if (isKamus) requestHeaders.set(KAMUS_HEADER, "1");
  const response = NextResponse.next({ request: { headers: requestHeaders } });

  if (!SUPABASE_CONFIGURED) {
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

  const isPublic =
    PUBLIC_PATHS.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`),
    ) || isGuestLesson
    || isKamus
    || isSharePath(pathname)
    || isPortfolioPath(pathname);

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && (pathname === "/login" || pathname === "/register")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
