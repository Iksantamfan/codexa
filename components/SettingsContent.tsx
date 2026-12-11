"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Card, SectionTitle } from "@/components/ui";
import { useProgress } from "@/components/ProgressProvider";
import { MAX_DAILY_GOAL, MIN_DAILY_GOAL } from "@/lib/daily-goal";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import {
  getInstallSnapshot,
  promptInstall,
  subscribeInstall,
} from "@/lib/pwa";
import {
  ONE_HAND_DEFAULT,
  getOneHandSettingsSnapshot,
  saveOneHandSettings,
  subscribeOneHandSettings,
  type OneHandHand,
} from "@/lib/one-hand";

function getIsIosSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function subscribeNever(): () => void {
  return () => {};
}

function AppInstallCard() {
  const snapshot = useSyncExternalStore(
    subscribeInstall,
    getInstallSnapshot,
    () => "unavailable" as const,
  );
  const isIos = useSyncExternalStore(
    subscribeNever,
    getIsIosSnapshot,
    () => false,
  );
  const [installing, setInstalling] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function handleInstall() {
    setInstalling(true);
    const outcome = await promptInstall();
    setInstalling(false);
    if (outcome === "accepted") {
      setResult("Codexa sedang dipasang, cek layar utama kamu.");
    } else if (outcome === "dismissed") {
      setResult("Pemasangan dibatalkan, kamu bisa coba lagi kapan saja.");
    } else {
      setResult("Browser ini belum menawarkan install langsung.");
    }
  }

  if (snapshot === "installed") {
    return (
      <Card className="p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-ink">
          Codexa sudah terinstall di perangkat ini.
        </p>
      </Card>
    );
  }

  if (snapshot === "available") {
    return (
      <Card className="p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-muted">
          Install Codexa supaya bisa dibuka seperti aplikasi, dan pelajaran
          tetap bisa dibaca saat sinyal jelek.
        </p>
        <button
          type="button"
          onClick={handleInstall}
          disabled={installing}
          className="mt-4 min-h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
        >
          {installing ? "Memasang..." : "Install aplikasi"}
        </button>
        {result ? (
          <p
            role="status"
            className="mt-3 rounded-lg bg-accent-soft px-3.5 py-2.5 text-sm text-accent-ink"
          >
            {result}
          </p>
        ) : null}
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-6">
      <p className="text-sm leading-relaxed text-muted">
        Browser ini belum menawarkan install langsung.
      </p>
      {isIos ? (
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Di iPhone: buka Codexa di Safari, ketuk tombol Bagikan, lalu pilih
          Buat pintasan.
        </p>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Coba buka Codexa di Chrome atau Edge versi terbaru untuk install
          langsung.
        </p>
      )}
    </Card>
  );
}

function OneHandSettings() {
  const settings = useSyncExternalStore(
    subscribeOneHandSettings,
    getOneHandSettingsSnapshot,
    () => ONE_HAND_DEFAULT,
  );

  const setHand = (hand: OneHandHand) => {
    saveOneHandSettings({ ...settings, hand });
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted">Mode Satu Tangan:</span>
        <button
          type="button"
          onClick={() =>
            saveOneHandSettings({ ...settings, enabled: !settings.enabled })
          }
          aria-pressed={settings.enabled}
          className={`min-h-10 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
            settings.enabled
              ? "bg-accent text-white"
              : "border border-line bg-surface text-ink hover:border-line-strong"
          }`}
        >
          {settings.enabled ? "Aktif" : "Mati"}
        </button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Tangan yang dipakai:</span>
        {(["kiri", "kanan"] as const).map((hand) => (
          <button
            key={hand}
            type="button"
            onClick={() => setHand(hand)}
            disabled={!settings.enabled}
            aria-pressed={settings.enabled && settings.hand === hand}
            className={`min-h-10 rounded-lg px-3.5 text-sm font-semibold capitalize transition-colors disabled:opacity-50 ${
              settings.enabled && settings.hand === hand
                ? "bg-accent text-white"
                : "border border-line bg-surface text-ink hover:border-line-strong"
            }`}
          >
            {hand}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Saat aktif, tombol Jalankan dan navigasi pelajaran pindah ke bilah
        bawah yang gampang dijangkau jempol, di atas tab bar. Di workspace,
        bilah bawah berisi pengalih Editor dan Preview. Pilihan tangan
        menentukan sisi tombol utamanya.
      </p>
    </Card>
  );
}

function DailyGoalSettings() {
  const { progress, loaded, setDailyGoal } = useProgress();
  const goal = progress.goal.goal;
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Target harian:</span>
        {[MIN_DAILY_GOAL, 2, MAX_DAILY_GOAL].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setDailyGoal(n)}
            aria-pressed={loaded && goal === n}
            className={`min-h-10 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
              loaded && goal === n
                ? "bg-accent text-white"
                : "border border-line bg-surface text-ink hover:border-line-strong"
            }`}
          >
            {n}
          </button>
        ))}
        <span className="text-sm text-muted">pelajaran per hari</span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Target ringan supaya konsisten setiap hari. Streak dihitung dari
        hari-hari yang targetnya tercapai.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Freeze: {loaded ? progress.goal.freezes : 0} tersedia. Kamu dapat 1
        freeze tiap 7 hari streak, maksimal 2. Kalau satu hari terlewat,
        freeze otomatis terpakai dan streak tetap jalan. Freeze yang sudah
        terpakai tidak kembali.
      </p>
    </Card>
  );
}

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
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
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
        <SectionTitle title="Target harian" />
        <DailyGoalSettings />
      </section>

      <section>
        <SectionTitle title="Mode Satu Tangan" />
        <OneHandSettings />
      </section>

      <section>
        <SectionTitle title="Portofolio" />
        <Card className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-muted">
            Rangkum perjalanan belajarmu jadi satu halaman publik yang bisa
            dibagikan: proyek yang sudah selesai, tantangan yang lolos,
            pelajaran, XP, dan streak.
          </p>
          <Link
            href="/portofolio"
            className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Atur portofolio
          </Link>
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
        <SectionTitle title="Aplikasi" />
        <AppInstallCard />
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
