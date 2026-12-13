import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Tujuan redirect setelah login hanya boleh jalur internal aplikasi.
 * `next=//evil.com` atau `next=/\evil.com` sebelumnya digabung dengan
 * origin begitu saja dan jadi redirect ke situs luar (open redirect).
 * Jalur auth juga ditolak supaya tidak ada putaran login -> /login.
 */
function getSafeNext(raw: string | null, origin: string): string {
  if (!raw) return "/";
  if (
    raw.startsWith("//") ||
    raw.startsWith("/\\") ||
    raw.startsWith("\\") ||
    !raw.startsWith("/")
  ) {
    return "/";
  }
  let url: URL;
  try {
    url = new URL(raw, origin);
  } catch {
    return "/";
  }
  if (url.origin !== origin) return "/";
  const path = url.pathname + url.search + url.hash;
  if (
    path === "/login" ||
    path === "/register" ||
    path.startsWith("/login?") ||
    path.startsWith("/register?") ||
    path.startsWith("/auth/")
  ) {
    return "/";
  }
  return path;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafeNext(searchParams.get("next"), origin);

  if (!code) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const response = NextResponse.redirect(`${origin}${next}`);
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

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(`${origin}/login`);
  }

  return response;
}
