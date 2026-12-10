"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Card, SectionTitle } from "@/components/ui";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";

export default function SettingsContent({
  initialName,
  email,
  supabaseHost,
}: {
  initialName: string;
  email: string;
  supabaseHost: string | null;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSaveName(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Nama minimal 2 karakter.");
      return;
    }
    if (!SUPABASE_CONFIGURED) {
      setError("Supabase belum dikonfigurasi, nama tidak bisa disimpan ke akun.");
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({
      data: { display_name: trimmed },
    });
    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setMessage("Nama berhasil disimpan.");
    router.refresh();
  }

  async function handleLogout() {
    setSigningOut(true);
    if (SUPABASE_CONFIGURED) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Profil, koneksi, dan akun kamu.
        </p>
      </header>

      <section>
        <SectionTitle title="Profil" />
        <Card className="p-5 sm:p-6">
          <form onSubmit={handleSaveName} className="flex flex-col gap-4">
            <div>
              <label htmlFor="display-name" className="mb-1.5 block text-sm font-medium text-ink">
                Nama tampilan
              </label>
              <input
                id="display-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                autoComplete="name"
                className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-line bg-surface-soft px-3.5 py-2.5 text-sm text-muted"
              />
              <p className="mt-1.5 text-xs text-muted">
                Email tidak bisa diubah dari halaman ini.
              </p>
            </div>
            {error ? (
              <p role="alert" className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
                {error}
              </p>
            ) : null}
            {message ? (
              <p role="status" className="rounded-lg bg-accent-soft px-3.5 py-2.5 text-sm text-accent-ink">
                {message}
              </p>
            ) : null}
            <div>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan perubahan"}
              </button>
            </div>
          </form>
        </Card>
      </section>

      <section>
        <SectionTitle title="Koneksi" />
        <Card className="p-5 sm:p-6">
          <dl className="space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted">Supabase Auth</dt>
              <dd className="font-semibold text-ink">
                {SUPABASE_CONFIGURED ? "Terhubung" : "Belum dikonfigurasi"}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted">Project URL</dt>
              <dd className="font-mono text-xs text-ink break-all">
                {supabaseHost ?? "Belum diatur"}
              </dd>
            </div>
          </dl>
          {!SUPABASE_CONFIGURED ? (
            <p className="mt-4 rounded-lg bg-accent-soft px-3.5 py-2.5 text-sm leading-relaxed text-accent-ink">
              Atur NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY
              dari project Supabase Codexa untuk mengaktifkan login dan
              sinkronisasi progres.
            </p>
          ) : null}
        </Card>
      </section>

      <section>
        <SectionTitle title="Akun" />
        <Card className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-muted">
            Penghapusan akun belum tersedia di Fase 1. Kalau kamu ingin
            menghapus akun, hubungi pengelola Codexa.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="mt-4 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-line-strong disabled:opacity-60"
          >
            {signingOut ? "Keluar..." : "Keluar dari akun"}
          </button>
        </Card>
      </section>
    </div>
  );
}
