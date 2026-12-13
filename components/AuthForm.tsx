"use client";

import Link from "next/link";
import { GUEST_LESSON_HREF } from "@/lib/guest";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!SUPABASE_CONFIGURED) {
      setError(
        "Supabase belum dikonfigurasi. Atur NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY dari project Supabase Codexa sebelum login.",
      );
      return;
    }

    const emailTrimmed = email.trim().toLowerCase();
    // Regex sengaja ketat: label domain harus berisi huruf, dan TLD
    // minimal 2 huruf. Regex longgar sebelumnya menerima "a@b.c" dan
    // sejenisnya yang hampir pasti bukan alamat sungguhan.
    if (
      emailTrimmed.length > 254 ||
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(
        emailTrimmed,
      ) ||
      emailTrimmed.includes("..")
    ) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }
    if (isRegister) {
      if (name.trim().length < 2) {
        setError("Nama minimal 2 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Konfirmasi password tidak sama dengan password.");
        return;
      }
    }

    setLoading(true);
    const supabase = createClient();

    if (isRegister) {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: emailTrimmed,
        password,
        options: {
          data: { display_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      setLoading(false);
      if (signUpError) {
        // Pesan mentah Supabase tidak ditampilkan: pesannya membedakan
        // "email sudah terdaftar" dari "email tidak dikenal", jadi bisa
        // dipakai menebak alamat mana yang punya akun. Semua kegagalan
        // daftar memakai satu pesan generik yang sama.
        setError(
          "Tidak bisa membuat akun. Periksa email dan password kamu, lalu coba lagi.",
        );
        return;
      }
      if (data.session) {
        router.push("/");
        router.refresh();
        return;
      }
      setNotice(
        "Akun berhasil dibuat. Cek email kamu dan klik link konfirmasi untuk mengaktifkan akun, lalu masuk.",
      );
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: emailTrimmed,
      password,
    });
    setLoading(false);
    if (signInError) {
      // Pesan generik yang sama untuk semua kegagalan masuk, supaya tidak
      // bocor apakah emailnya terdaftar atau passwordnya yang salah.
      setError("Email atau password salah. Coba lagi.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent font-mono text-base font-bold text-white">
            {"</>"}
          </span>
          <span className="text-xl font-bold tracking-tight text-ink">Codexa</span>
        </Link>
        <p className="mt-2 text-sm text-muted">Learn. Code. Experiment. Build.</p>
      </div>

      <div className="sheen rounded-card border border-line p-6 sm:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          {isRegister ? "Buat akun" : "Masuk ke Codexa"}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {isRegister
            ? "Satu akun untuk semua jalur belajar, progres, dan proyek kamu."
            : "Lanjutkan belajarmu dari tempat terakhir berhenti."}
        </p>

        {!SUPABASE_CONFIGURED ? (
          <p className="mt-5 rounded-lg bg-accent-soft px-3.5 py-2.5 text-sm leading-relaxed text-accent-ink">
            Supabase belum dikonfigurasi di deployment ini. Login dan daftar
            akan aktif setelah NEXT_PUBLIC_SUPABASE_URL dan
            NEXT_PUBLIC_SUPABASE_ANON_KEY diatur.
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
          {isRegister ? (
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink">
                Nama
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                autoComplete="name"
                placeholder="Nama kamu"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "auth-error" : undefined}
                className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>
          ) : null}
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="kamu@email.com"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "auth-error" : undefined}
              className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegister ? "new-password" : "current-password"}
              placeholder="Minimal 8 karakter"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "auth-error" : undefined}
              className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>
          {isRegister ? (
            <div>
              <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium text-ink">
                Konfirmasi password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Ulangi password"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "auth-error" : undefined}
                className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>
          ) : null}

          {error ? (
            <p id="auth-error" role="alert" className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p role="status" className="rounded-lg bg-accent-soft px-3.5 py-2.5 text-sm text-accent-ink">
              {notice}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
          >
            {loading ? "Memproses..." : isRegister ? "Buat akun" : "Masuk"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          {isRegister ? (
            <>
              Sudah punya akun?{" "}
              <Link href="/login" className="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                Masuk
              </Link>
            </>
          ) : (
            <>
              Belum punya akun?{" "}
              <Link href="/register" className="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                Daftar
              </Link>
            </>
          )}
        </p>

        <p className="mt-3 text-center text-sm text-muted">
          Atau{" "}
          <Link href={GUEST_LESSON_HREF} className="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            coba pelajaran pertama tanpa daftar
          </Link>
        </p>
      </div>
    </div>
  );
}
