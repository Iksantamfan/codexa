"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, Card, EmptyState, SectionTitle } from "./ui";
import {
  DUEL_CHALLENGES,
  isDuelExpired,
  isValidDuelCode,
  normalizeDuelCode,
  pickDuelChallenge,
  type DuelRow,
} from "@/lib/duel";
import {
  createDuel,
  getDuelUser,
  loadMyActiveDuels,
  type DuelUser,
} from "@/lib/duel-sync";

/**
 * Lobi Duel Kode: buat duel baru, gabung dengan kode undangan, dan
 * daftar duel aktif milik pengguna. Duel memakai polling Supabase
 * tiap 3 detik, bukan realtime, jadi status lawan bisa tertinggal
 * beberapa detik.
 */

const LEVEL_LABEL: Record<string, string> = {
  pemula: "Pemula",
  menengah: "Menengah",
  lanjut: "Lanjut",
};

export default function DuelLobby() {
  const router = useRouter();
  const [user, setUser] = useState<DuelUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [challengeId, setChallengeId] = useState(
    () => pickDuelChallenge().id,
  );
  const [code, setCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [activeDuels, setActiveDuels] = useState<DuelRow[] | null>(null);
  const [loadingDuels, setLoadingDuels] = useState(true);

  // Muat pengguna dan duel aktif setelah mount, supaya prerender
  // statis tidak memakai data akun.
  useEffect(() => {
    let alive = true;
    getDuelUser().then((me) => {
      if (!alive) return;
      setUser(me);
      setLoadingUser(false);
      if (me) {
        loadMyActiveDuels(me.id).then((rows) => {
          if (!alive) return;
          setActiveDuels(rows);
          setLoadingDuels(false);
        });
      } else {
        setLoadingDuels(false);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const handleCreate = async () => {
    if (!user || creating) return;
    setCreating(true);
    setNotice("");
    const result = await createDuel(user, challengeId);
    if (!result.duel) {
      setNotice(result.message);
      setCreating(false);
      return;
    }
    router.push(`/duel/${result.duel.code}`);
  };

  const handleJoin = () => {
    const clean = normalizeDuelCode(code);
    if (!isValidDuelCode(clean)) {
      setNotice("Kode undangan harus 6 huruf atau angka.");
      return;
    }
    router.push(`/duel/${clean}`);
  };

  if (loadingUser) {
    return (
      <EmptyState
        title="Memuat duel..."
        description="Sebentar, lobi duel sedang disiapkan."
      />
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Duel Kode
        </h1>
        <EmptyState
          title="Masuk dulu untuk duel"
          description="Duel 1 lawan 1 memakai dua akun yang berbeda, jadi masuk dulu sebelum membuat atau gabung duel."
        >
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Masuk
          </Link>
        </EmptyState>
      </div>
    );
  }

  const selected = DUEL_CHALLENGES.find((c) => c.id === challengeId);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Duel Kode
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Tantang temanmu 1 lawan 1. Kalian mengerjakan soal yang sama, yang
          pertama lolos semua test menang. Soal duel diambil dari tantangan
          Pemula dan Menengah.
        </p>
      </header>

      {notice ? (
        <p className="rounded-lg bg-surface-soft px-4 py-3 text-sm leading-relaxed text-ink-soft">
          {notice}
        </p>
      ) : null}

      <section>
        <SectionTitle
          title="Buat duel baru"
          subtitle="Pilih soal, buat duel, lalu bagikan kodenya ke lawanmu."
        />
        <Card className="p-5 sm:p-6">
          <label
            htmlFor="duel-challenge"
            className="text-sm font-semibold text-ink"
          >
            Soal duel
          </label>
          <select
            id="duel-challenge"
            value={challengeId}
            onChange={(event) => setChallengeId(event.target.value)}
            className="mt-2 min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          >
            {DUEL_CHALLENGES.map((challenge) => (
              <option key={challenge.id} value={challenge.id}>
                {challenge.title} ({LEVEL_LABEL[challenge.level]},{" "}
                {challenge.tests.length} test, {challenge.xp} XP)
              </option>
            ))}
          </select>
          {selected ? (
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {selected.description}
            </p>
          ) : null}
          <button
            type="button"
            onClick={handleCreate}
            disabled={creating}
            className="mt-4 min-h-11 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
          >
            {creating ? "Membuat duel..." : "Buat duel dan dapatkan kode"}
          </button>
        </Card>
      </section>

      <section>
        <SectionTitle
          title="Gabung duel"
          subtitle="Masukkan kode undangan 6 karakter dari lawanmu."
        />
        <Card className="p-5 sm:p-6">
          <label htmlFor="duel-code" className="text-sm font-semibold text-ink">
            Kode undangan
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              id="duel-code"
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              placeholder="Contoh: K7M2QX"
              maxLength={6}
              autoCapitalize="characters"
              autoComplete="off"
              className="min-h-11 w-40 flex-none rounded-lg border border-line bg-surface px-3 py-2.5 font-mono text-base font-semibold uppercase tracking-[0.2em] text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={handleJoin}
              className="min-h-11 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Gabung duel
            </button>
          </div>
        </Card>
      </section>

      <section>
        <SectionTitle
          title="Duel aktifmu"
          subtitle="Duel yang masih menunggu lawan atau sedang berjalan."
        />
        {loadingDuels ? (
          <p className="text-sm text-muted">Memuat duel aktif...</p>
        ) : activeDuels === null ? (
          <p className="text-sm text-muted">
            Duel aktif tidak bisa dimuat saat ini. Coba lagi sebentar lagi.
          </p>
        ) : activeDuels.length === 0 ? (
          <EmptyState
            title="Belum ada duel aktif"
            description="Buat duel baru di atas, atau gabung duel temanmu dengan kode undangan."
          />
        ) : (
          <Card className="divide-y divide-line overflow-hidden">
            {activeDuels.map((duel) => {
              const expired = isDuelExpired(duel);
              const challenge = DUEL_CHALLENGES.find(
                (c) => c.id === duel.challenge_id,
              );
              const isHost = duel.host_id === user.id;
              const otherName = isHost ? duel.guest_name || "Belum ada lawan" : duel.host_name;
              return (
                <Link
                  key={duel.id}
                  href={`/duel/${duel.code}`}
                  className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-soft"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-xs font-bold text-accent-ink" aria-hidden="true">
                    VS
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {challenge?.title ?? "Soal duel"} · Kode {duel.code}
                    </span>
                    <span className="block text-xs text-muted">
                      {expired
                        ? "Kedaluwarsa, menunggu lawan lebih dari 30 menit"
                        : duel.status === "waiting"
                          ? `Menunggu lawan · melawan ${otherName}`
                          : `Berlangsung · melawan ${otherName}`}
                    </span>
                  </span>
                  <Badge tone={expired ? "soft" : "accent"}>
                    {expired ? "Kedaluwarsa" : duel.status === "waiting" ? "Menunggu" : "Berlangsung"}
                  </Badge>
                </Link>
              );
            })}
          </Card>
        )}
      </section>

      <Card className="p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-ink">Cara main duel</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
          <li>
            Host membuat duel dan membagikan kode 6 karakter ke lawannya.
          </li>
          <li>
            Begitu lawan gabung, duel langsung mulai dan kalian mengerjakan
            soal yang sama.
          </li>
          <li>
            Yang pertama lolos semua test menang. Yang kalah tetap bisa
            menyelesaikan soalnya dan XP tantangan tetap masuk kalau lolos.
          </li>
          <li>
            Duel yang menunggu lawan lebih dari 30 menit kedaluwarsa dan bisa
            dibuat ulang.
          </li>
          <li>
            Codexa tidak punya server realtime, jadi skor lawan diperbarui
            tiap 3 detik. Pemenang ditentukan di server dari siapa yang lolos
            duluan.
          </li>
        </ul>
      </Card>
    </div>
  );
}
