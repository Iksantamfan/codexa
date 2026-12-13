"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import ChallengeRunner from "./ChallengeRunner";
import { Badge, Card, EmptyState } from "./ui";
import {
  DUEL_POLL_MS,
  decideDuelWinner,
  duelMyProgress,
  duelOpponentName,
  duelOpponentProgress,
  duelRole,
  getDuelChallenge,
  isDuelExpired,
  type DuelRow,
} from "@/lib/duel";
import {
  cancelDuel,
  claimDuelWin,
  getDuelUser,
  joinDuel,
  loadDuelByCode,
  loadDuelById,
  updateDuelProgress,
  type DuelUser,
} from "@/lib/duel-sync";

/**
 * Ruang duel: menunggu lawan, mengerjakan soal yang sama, papan skor,
 * dan pengumuman pemenang.
 *
 * Batasan polling: status lawan diperbarui tiap 3 detik dari Supabase,
 * bukan realtime, jadi papan skor bisa tertinggal beberapa detik.
 * Pemenang ditentukan di server dari siapa yang lolos duluan.
 */

function ScoreRow({
  name,
  isMe,
  passed,
  passedTests,
  totalTests,
}: {
  name: string;
  isMe: boolean;
  passed: boolean;
  passedTests: number;
  totalTests: number;
}) {
  return (
    <div className="flex items-center gap-3 px-5 py-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-ink" aria-hidden="true">
        {name.charAt(0).toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">
          {name}
          {isMe ? " (kamu)" : ""}
        </span>
        <span className="block text-xs text-muted">
          {passedTests} dari {totalTests} test lolos
        </span>
      </span>
      {passed ? (
        <Badge tone="accent">Sudah lolos</Badge>
      ) : (
        <Badge tone="soft">Mengerjakan</Badge>
      )}
    </div>
  );
}

export default function DuelRoom({ code }: { code: string }) {
  const [user, setUser] = useState<DuelUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [duel, setDuel] = useState<DuelRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [joining, setJoining] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [notice, setNotice] = useState("");
  const [shareLink, setShareLink] = useState("");
  const claimedRef = useRef(false);
  const duelRef = useRef<DuelRow | null>(null);
  useEffect(() => {
    duelRef.current = duel;
  }, [duel]);

  // Muat pengguna dan duel setelah mount, supaya prerender statis
  // tidak memakai data akun.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    let alive = true;
    getDuelUser().then((me) => {
      if (!alive) return;
      setUser(me);
      setLoadingUser(false);
    });
    loadDuelByCode(code).then((row) => {
      if (!alive) return;
      setDuel(row);
      setNotFound(row === null);
      setLoading(false);
    });
    try {
      setShareLink(`${window.location.origin}/duel/${code.toUpperCase()}`);
    } catch {
      // Abaikan, tautan bagikan tetap bisa disalin dari alamat browser.
    }
    return () => {
      alive = false;
    };
  }, [code]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const refresh = useCallback(async () => {
    const current = duelRef.current;
    if (!current) return;
    const row = await loadDuelById(current.id);
    if (row) setDuel(row);
  }, []);

  // Polling status lawan tiap 3 detik selama duel masih berjalan.
  // Bukan realtime: ada jeda beberapa detik sebelum skor lawan tampil.
  const duelStatus = duel?.status;
  const duelId = duel?.id;
  useEffect(() => {
    if (!duelId || (duelStatus !== "waiting" && duelStatus !== "playing")) {
      return;
    }
    const timer = window.setInterval(() => {
      void refresh();
    }, DUEL_POLL_MS);
    return () => window.clearInterval(timer);
  }, [duelStatus, duelId, refresh]);

  const role = duel && user ? duelRole(duel, user.id) : null;
  const isParticipant = role === "host" || role === "guest";
  const challenge = duel ? getDuelChallenge(duel.challenge_id) : undefined;
  const expired = duel ? isDuelExpired(duel) : false;
  const winnerId = duel ? decideDuelWinner(duel) : null;
  const iWon = Boolean(user && winnerId && winnerId === user.id);

  const handleJoin = async () => {
    if (!duel || !user || joining) return;
    setJoining(true);
    setNotice("");
    const result = await joinDuel(duel.id, user);
    if (!result.ok) {
      setNotice(result.message);
      setJoining(false);
      return;
    }
    const row = await loadDuelById(duel.id);
    if (row) setDuel(row);
    setJoining(false);
  };

  const handleCancel = async () => {
    if (!duel || !user || cancelling) return;
    setCancelling(true);
    const ok = await cancelDuel(duel.id, user.id);
    setNotice(
      ok
        ? "Duel dibatalkan."
        : "Duel gagal dibatalkan, coba lagi sebentar lagi.",
    );
    if (ok) {
      const row = await loadDuelById(duel.id);
      if (row) setDuel(row);
    }
    setCancelling(false);
  };

  const handleCopyLink = async () => {
    if (!shareLink) return;
    try {
      await navigator.clipboard.writeText(shareLink);
      setNotice("Tautan duel disalin.");
    } catch {
      setNotice(`Salin tautan ini: ${shareLink}`);
    }
  };

  const handleResult = useCallback(
    async (result: { passed: boolean; passedTests: number; totalTests: number }) => {
      const current = duelRef.current;
      if (!current || !user || (role !== "host" && role !== "guest")) return;
      await updateDuelProgress(current.id, role, result.passed, result.passedTests, user.id);
      if (result.passed && !claimedRef.current) {
        claimedRef.current = true;
        await claimDuelWin(current.id, user.id);
      }
      void refresh();
    },
    [role, user, refresh],
  );

  if (loading || loadingUser) {
    return (
      <EmptyState
        title="Memuat duel..."
        description="Sebentar, ruang duel sedang disiapkan."
      />
    );
  }

  if (notFound || !duel) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <Link
            href="/duel"
            className="inline-flex min-h-11 items-center text-sm font-medium text-accent-ink hover:underline"
          >
            Kembali ke Duel Kode
          </Link>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Duel tidak ditemukan
          </h1>
        </div>
        <EmptyState
          title="Kode duel tidak cocok"
          description="Periksa lagi kode undangan dari lawanmu, atau buat duel baru dari halaman Duel Kode."
        >
          <Link
            href="/duel"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Buka halaman Duel Kode
          </Link>
        </EmptyState>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Masuk dulu untuk duel
        </h1>
        <EmptyState
          title="Duel butuh akun"
          description="Duel 1 lawan 1 memakai dua akun yang berbeda, jadi masuk dulu sebelum gabung atau membuat duel."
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

  if (!challenge) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Soal duel tidak ditemukan
        </h1>
        <EmptyState
          title="Soal duel ini sudah tidak ada"
          description="Duel ini memakai soal yang sudah tidak tersedia. Buat duel baru dari halaman Duel Kode."
        />
      </div>
    );
  }

  const totalTests = challenge.tests.length;
  const my = duelMyProgress(duel, user.id);
  const opponent = duelOpponentProgress(duel, user.id);
  const opponentName = duelOpponentName(duel, user.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/duel"
          className="inline-flex min-h-11 items-center text-sm font-medium text-accent-ink hover:underline"
        >
          Kembali ke Duel Kode
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Duel Kode
          </h1>
          <Badge tone="accent">Kode {duel.code}</Badge>
          <Badge tone="soft">{challenge.title}</Badge>
        </div>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Soal yang sama, siapa yang pertama lolos semua {totalTests} test dia
          yang menang. Status lawan diperbarui tiap 3 detik.
        </p>
      </div>

      {notice ? (
        <p className="rounded-lg bg-surface-soft px-4 py-3 text-sm leading-relaxed text-ink-soft">
          {notice}
        </p>
      ) : null}

      {duel.status === "cancelled" ? (
        <EmptyState
          title="Duel ini dibatalkan"
          description="Host membatalkan duel sebelum ada pemenang. Buat duel baru kalau mau tanding lagi."
        >
          <Link
            href="/duel"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Buat duel baru
          </Link>
        </EmptyState>
      ) : null}

      {duel.status === "waiting" && expired ? (
        <EmptyState
          title="Duel ini sudah kedaluwarsa"
          description="Duel menunggu lawan lebih dari 30 menit. Buat duel baru dengan kode yang baru."
        >
          <Link
            href="/duel"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Buat duel baru
          </Link>
        </EmptyState>
      ) : null}

      {duel.status === "waiting" && !expired && role === "host" ? (
        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">
            Menunggu lawan bergabung
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            Bagikan kode ini ke lawanmu. Duel mulai begitu lawan menekan
            tombol gabung. Kalau tidak ada yang gabung dalam 30 menit, duel
            kedaluwarsa.
          </p>
          <p className="mt-4 break-all text-center font-mono text-3xl font-bold tracking-[0.2em] text-accent-ink sm:text-4xl sm:tracking-[0.3em]">
            {duel.code}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-11 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Salin tautan duel
            </button>
            {shareLink ? (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Ayo duel coding di Codexa! Kodenya ${duel.code}, soalnya ${challenge.title}. Gabung di ${shareLink}`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft"
              >
                Kirim lewat WhatsApp
              </a>
            ) : null}
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft disabled:opacity-60"
            >
              {cancelling ? "Membatalkan..." : "Batalkan duel"}
            </button>
          </div>
        </Card>
      ) : null}

      {duel.status === "waiting" && !expired && role !== "host" ? (
        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">
            {duel.host_name} menantangmu duel
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            Soalnya {challenge.title} ({challenge.level === "pemula" ? "Pemula" : "Menengah"},
            {" "}{totalTests} test, {challenge.xp} XP). Begitu kamu gabung, duel langsung
            mulai dan kalian mengerjakan soal yang sama.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleJoin}
              disabled={joining}
              className="min-h-11 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
            >
              {joining ? "Bergabung..." : "Gabung duel"}
            </button>
            <Link
              href="/duel"
              className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft"
            >
              Nanti dulu
            </Link>
          </div>
        </Card>
      ) : null}

      {duel.status === "finished" ? (
        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-bold tracking-tight text-ink">
            {iWon ? "Kamu menang!" : `${winnerId ? opponentName : "Duel"} menang`}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            {iWon
              ? `Kamu lolos semua ${totalTests} test duluan. Tantangan ini tetap tercatat lolos dan XP-nya masuk seperti biasa.`
              : "Lawan lolos semua test duluan. Kamu tetap bisa menyelesaikan soal ini, XP tantangan tetap masuk kalau lolos."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/duel"
              className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Duel lagi
            </Link>
            <Link
              href="/challenges"
              className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft"
            >
              Lihat Challenges
            </Link>
          </div>
        </Card>
      ) : null}

      {duel.status === "playing" ? (
        <section>
          <h2 className="text-sm font-semibold text-muted">Papan skor</h2>
          <Card className="mt-2 divide-y divide-line overflow-hidden">
            <ScoreRow
              name={user.name}
              isMe
              passed={my.passed}
              passedTests={my.passedTests}
              totalTests={totalTests}
            />
            <ScoreRow
              name={opponentName}
              isMe={false}
              passed={opponent.passed}
              passedTests={opponent.passedTests}
              totalTests={totalTests}
            />
          </Card>
          <p className="mt-2 text-xs text-muted">
            Skor lawan diperbarui tiap 3 detik. Yang lolos duluan di server
            yang menang.
          </p>
        </section>
      ) : null}

      {duel.status === "playing" && isParticipant ? (
        <section>
          <h2 className="text-sm font-semibold text-muted">
            Soal duel: {challenge.title}
          </h2>
          <div className="mt-2">
            <ChallengeRunner challenge={challenge} onResult={handleResult} />
          </div>
        </section>
      ) : null}

      {duel.status === "playing" && !isParticipant ? (
        <EmptyState
          title="Duel ini sudah berjalan"
          description="Dua pemainnya sudah lengkap. Tunggu duel selesai atau buat duelmu sendiri."
        >
          <Link
            href="/duel"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Buat duel baru
          </Link>
        </EmptyState>
      ) : null}
    </div>
  );
}
