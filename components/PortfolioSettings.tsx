"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, SectionTitle } from "@/components/ui";
import { useProgress } from "@/components/ProgressProvider";
import { CHALLENGES, LEVEL_LABEL } from "@/lib/challenges";
import {
  challengeXp,
  completedChallengeIds,
} from "@/lib/challenge-progress";
import { loadPassedRemote } from "@/lib/challenge-submissions";
import { PROJECTS } from "@/lib/curriculum";
import {
  buildPortfolioStats,
  completedProjectIds,
  isValidSlug,
  portfolioHref,
  slugifyName,
  PORTFOLIO_THEMES,
  type PortfolioData,
  type PortfolioThemeId,
  type PortfolioWork,
} from "@/lib/portfolio";
import { copyText } from "@/lib/clipboard";
import {
  getPortfolioUserId,
  isSlugAvailable,
  loadOwnPortfolio,
  unpublishPortfolio,
  upsertPortfolio,
} from "@/lib/portfolio-sync";

/**
 * Editor Portofolio Otomatis (Fitur Opus no 4).
 * Pengguna memilih nama tampil, bio, tautan, tema, dan karya yang
 * ditampilkan, lalu menerbitkan portofolio ke tautan publik. Statistik
 * dihitung dari data perangkat saat tombol Terbitkan ditekan; terbitkan
 * ulang untuk memperbarui statistik setelah belajar lebih banyak.
 * Hanya proyek yang sudah selesai dan tantangan yang sudah lolos yang
 * bisa dipilih. Email tidak pernah ditampilkan di halaman publik.
 */

function workKey(work: PortfolioWork): string {
  return `${work.kind}:${work.id}`;
}

export default function PortfolioSettings({
  initialName,
}: {
  initialName: string;
}) {
  const { progress, loaded } = useProgress();
  const [userId, setUserId] = useState<string | null>(null);
  const [existing, setExisting] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState(initialName);
  const [bio, setBio] = useState("");
  const [slug, setSlug] = useState("");
  const [themeId, setThemeId] = useState<PortfolioThemeId>("ungu");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [doneProjects, setDoneProjects] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [hiding, setHiding] = useState(false);
  const [copying, setCopying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copyNote, setCopyNote] = useState<string | null>(null);

  // Muat portofolio yang sudah ada + data perangkat setelah mount, supaya
  // HTML server dan hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    let cancelled = false;
    getPortfolioUserId().then((id) => {
      if (cancelled || !id) {
        if (!cancelled) setLoading(false);
        return;
      }
      setUserId(id);
      loadOwnPortfolio(id).then((row) => {
        if (cancelled) return;
        if (row) {
          setExisting(row);
          setDisplayName(row.displayName);
          setBio(row.bio);
          setSlug(row.slug);
          setThemeId(row.theme);
          setSelected(new Set(row.works.map(workKey)));
        }
        setLoading(false);
      });
    });
    setDoneProjects(completedProjectIds());
    const localPassed = completedChallengeIds();
    setPassedIds(localPassed);
    loadPassedRemote().then((remote) => {
      if (cancelled || !remote) return;
      setPassedIds((prev) => Array.from(new Set([...prev, ...remote])));
    });
    return () => {
      cancelled = true;
    };
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const stats = buildPortfolioStats(
    progress,
    passedIds,
    challengeXp(),
  );
  const suggestedSlug = slugifyName(displayName);
  const publicUrl =
    typeof window !== "undefined" && existing
      ? `${window.location.origin}${portfolioHref(existing.slug)}`
      : null;

  function toggleWork(work: PortfolioWork) {
    setSelected((prev) => {
      const next = new Set(prev);
      const key = workKey(work);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function handlePublish() {
    setMessage(null);
    setError(null);
    const name = displayName.trim();
    if (name.length < 2) {
      setError("Nama tampilan minimal 2 karakter.");
      return;
    }
    const finalSlug = slug.trim().toLowerCase();
    if (!isValidSlug(finalSlug)) {
      setError(
        "Nama tautan harus 1 sampai 30 karakter, huruf kecil, angka, atau strip, dan tidak boleh diawali atau diakhiri strip.",
      );
      return;
    }
    if (!userId) {
      setError("Kamu harus masuk dulu untuk menerbitkan portofolio.");
      return;
    }
    setSaving(true);
    const available = await isSlugAvailable(finalSlug, userId);
    if (available === false) {
      setSaving(false);
      setError("Nama tautan itu sudah dipakai orang lain, coba nama lain.");
      return;
    }
    const works: PortfolioWork[] = Array.from(selected)
      .map((key) => {
        // Pisah di ":" pertama saja: id karya bisa saja mengandung ":".
        const sep = key.indexOf(":");
        if (sep < 0) return null;
        const kind = key.slice(0, sep);
        const id = key.slice(sep + 1);
        if ((kind === "project" || kind === "challenge") && id) {
          return { kind, id };
        }
        return null;
      })
      .filter((w): w is PortfolioWork => w !== null);
    const data: PortfolioData = {
      slug: finalSlug,
      displayName: name,
      bio: bio.trim(),
      theme: themeId,
      works,
      stats,
      published: true,
      updatedAt: new Date().toISOString(),
    };
    const result = await upsertPortfolio(userId, data);
    setSaving(false);
    if (!result.ok) {
      // Termasuk bentrok slug yang baru ketahuan di server (unique
      // constraint), karena cek isSlugAvailable sebelumnya bisa
      // keduluan pengguna lain.
      setError(result.message);
      return;
    }
    // Baca status lama sebelum setExisting: state belum berubah saat
    // baris ini jalan, jadi pesan sukses ditentukan dari flag lokal.
    const wasExisting = existing !== null;
    setExisting(data);
    setMessage(
      wasExisting
        ? "Portofolio berhasil diperbarui."
        : "Portofolio berhasil diterbitkan.",
    );
  }

  async function handleHide() {
    if (!userId || !existing) return;
    setHiding(true);
    const ok = await unpublishPortfolio(userId);
    setHiding(false);
    if (!ok) {
      setError("Portofolio gagal disembunyikan, coba lagi sebentar lagi.");
      return;
    }
    setExisting({ ...existing, published: false });
    setMessage("Portofolio disembunyikan, tautan publik tidak bisa dibuka lagi.");
  }

  async function handleCopy() {
    if (!publicUrl) return;
    setCopying(true);
    try {
      const ok = await copyText(publicUrl);
      setCopyNote(
        ok
          ? "Tautan berhasil disalin."
          : "Tautan gagal disalin, salin manual dari alamat di atas.",
      );
    } catch {
      setCopyNote("Tautan gagal disalin, salin manual dari alamat di atas.");
    }
    setCopying(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Portofolio
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Rangkum perjalanan belajarmu jadi satu halaman publik yang bisa
          dibagikan ke siapa saja.
        </p>
      </header>

      {loading ? (
        <Card className="p-5 sm:p-6">
          <p className="text-sm text-muted">Memuat portofolio...</p>
        </Card>
      ) : (
        <>
          {existing?.published ? (
            <Card className="p-5 sm:p-6">
              <p className="text-sm font-semibold text-ink">
                Portofoliomu sudah diterbitkan.
              </p>
              <p className="mt-1 text-sm leading-relaxed break-all text-muted">
                {publicUrl}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={copying}
                  className="min-h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
                >
                  {copying ? "Menyalin..." : "Salin tautan"}
                </button>
                <Link
                  href={portfolioHref(existing.slug)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-line-strong"
                >
                  Lihat portofolio
                </Link>
                <button
                  type="button"
                  onClick={handleHide}
                  disabled={hiding}
                  className="min-h-11 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-line-strong disabled:opacity-60"
                >
                  {hiding ? "Menyembunyikan..." : "Sembunyikan"}
                </button>
              </div>
              {copyNote ? (
                <p
                  role="status"
                  className="mt-3 rounded-lg bg-accent-soft px-3.5 py-2.5 text-sm text-accent-ink"
                >
                  {copyNote}
                </p>
              ) : null}
            </Card>
          ) : null}

          <section>
            <SectionTitle title="Profil publik" />
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col gap-4">
                <div>
                  <label
                    htmlFor="portfolio-name"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Nama tampilan
                  </label>
                  <input
                    id="portfolio-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={60}
                    className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                  />
                  <p className="mt-1.5 text-xs text-muted">
                    Hanya nama ini yang tampil di halaman publik, bukan email.
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="portfolio-bio"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Bio singkat
                  </label>
                  <textarea
                    id="portfolio-bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    maxLength={160}
                    rows={3}
                    placeholder="Contoh: Lagi belajar web development, suka bikin halaman yang rapi di HP."
                    className="w-full resize-none rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                  />
                  <p className="mt-1.5 text-xs text-muted">
                    {bio.length}/160 karakter.
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="portfolio-slug"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Nama tautan
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 text-sm text-muted">
                      /portofolio/
                    </span>
                    <input
                      id="portfolio-slug"
                      type="text"
                      value={slug}
                      onChange={(e) =>
                        setSlug(e.target.value.toLowerCase())
                      }
                      maxLength={30}
                      placeholder={suggestedSlug || "nama-kamu"}
                      autoComplete="off"
                      className="w-full min-w-0 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    1 sampai 30 karakter, huruf kecil, angka, atau strip.
                    {suggestedSlug && !slug
                      ? ` Saran dari namamu: ${suggestedSlug}.`
                      : ""}
                  </p>
                </div>
              </div>
            </Card>
          </section>

          <section>
            <SectionTitle title="Tema tampilan" />
            <Card className="p-5 sm:p-6">
              <div
                className="grid gap-3 sm:grid-cols-3"
                role="radiogroup"
                aria-label="Tema tampilan portofolio"
              >
                {PORTFOLIO_THEMES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={themeId === option.id}
                    onClick={() => setThemeId(option.id)}
                    className={`min-h-11 rounded-xl border-2 p-3 text-left transition-colors ${
                      themeId === option.id
                        ? "border-accent"
                        : "border-line hover:border-line-strong"
                    }`}
                    style={{ background: option.bg }}
                  >
                    <span
                      className="block h-8 rounded-lg"
                      style={{ background: option.accent }}
                    />
                    <span
                      className="mt-2 block text-sm font-semibold"
                      style={{ color: option.ink }}
                    >
                      {option.label}
                    </span>
                    <span
                      className="mt-0.5 block text-xs leading-relaxed"
                      style={{ color: option.inkSoft }}
                    >
                      {option.description}
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          </section>

          <section>
            <SectionTitle title="Karya pilihan" />
            <Card className="p-5 sm:p-6">
              <p className="text-sm leading-relaxed text-muted">
                Hanya proyek yang sudah selesai dan tantangan yang sudah lolos
                yang bisa dipilih. Karya yang belum selesai tidak bisa
                ditampilkan dulu.
              </p>
              <h3 className="mt-5 text-sm font-bold text-ink">
                Proyek terpandu ({doneProjects.length} dari {PROJECTS.length}{" "}
                selesai)
              </h3>
              <ul className="mt-2 flex flex-col gap-2">
                {PROJECTS.map((project) => {
                  const done = doneProjects.includes(project.id);
                  const key = workKey({ kind: "project", id: project.id });
                  return (
                    <li key={project.id}>
                      <button
                        type="button"
                        disabled={!done}
                        aria-pressed={selected.has(key)}
                        onClick={() =>
                          toggleWork({ kind: "project", id: project.id })
                        }
                        className={`flex min-h-11 w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors disabled:opacity-50 ${
                          selected.has(key)
                            ? "border-accent bg-accent-soft font-semibold text-accent-ink"
                            : "border-line bg-surface text-ink hover:border-line-strong"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                            selected.has(key)
                              ? "border-accent bg-accent text-white"
                              : "border-line-strong bg-surface text-muted"
                          }`}
                        >
                          {selected.has(key) ? "✓" : ""}
                        </span>
                        <span className="min-w-0 flex-1">
                          {project.title}
                          {!done ? (
                            <span className="block text-xs font-normal text-muted">
                              Selesaikan semua langkahnya dulu di halaman proyek.
                            </span>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <h3 className="mt-5 text-sm font-bold text-ink">
                Tantangan ({passedIds.length} dari {CHALLENGES.length} lolos)
              </h3>
              <ul className="mt-2 flex flex-col gap-2">
                {CHALLENGES.map((challenge) => {
                  const passed = passedIds.includes(challenge.id);
                  const key = workKey({ kind: "challenge", id: challenge.id });
                  return (
                    <li key={challenge.id}>
                      <button
                        type="button"
                        disabled={!passed}
                        aria-pressed={selected.has(key)}
                        onClick={() =>
                          toggleWork({ kind: "challenge", id: challenge.id })
                        }
                        className={`flex min-h-11 w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors disabled:opacity-50 ${
                          selected.has(key)
                            ? "border-accent bg-accent-soft font-semibold text-accent-ink"
                            : "border-line bg-surface text-ink hover:border-line-strong"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                            selected.has(key)
                              ? "border-accent bg-accent text-white"
                              : "border-line-strong bg-surface text-muted"
                          }`}
                        >
                          {selected.has(key) ? "✓" : ""}
                        </span>
                        <span className="min-w-0 flex-1">
                          {challenge.title}
                          <span className="block text-xs font-normal text-muted">
                            {LEVEL_LABEL[challenge.level]} - {challenge.xp} XP
                            {!passed ? " - belum lolos" : ""}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </section>

          <section>
            <SectionTitle title="Statistik saat ini" />
            <Card className="p-5 sm:p-6">
              <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-muted">Pelajaran selesai</dt>
                  <dd className="mt-0.5 font-bold text-ink">
                    {stats.lessonsDone} / {stats.lessonsTotal}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Tantangan lolos</dt>
                  <dd className="mt-0.5 font-bold text-ink">
                    {stats.challengesDone} / {stats.challengesTotal}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Proyek selesai</dt>
                  <dd className="mt-0.5 font-bold text-ink">
                    {stats.projectsDone} / {stats.projectsTotal}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Total XP</dt>
                  <dd className="mt-0.5 font-bold text-ink">{stats.xp} XP</dd>
                </div>
                <div>
                  <dt className="text-muted">Streak</dt>
                  <dd className="mt-0.5 font-bold text-ink">
                    {stats.streak} hari
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Statistik dihitung dari perangkat ini saat kamu menekan
                Terbitkan. Kalau progresmu bertambah, terbitkan ulang supaya
                halaman publik ikut baru.
              </p>
              {!loaded ? (
                <p className="mt-2 text-xs text-muted">
                  Progres masih dimuat, angka di atas bisa berubah setelah
                  sinkronisasi selesai.
                </p>
              ) : null}
            </Card>
          </section>

          {error ? (
            <p
              role="alert"
              className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
            >
              {error}
            </p>
          ) : null}
          {message ? (
            <p
              role="status"
              className="rounded-lg bg-accent-soft px-3.5 py-2.5 text-sm text-accent-ink"
            >
              {message}
            </p>
          ) : null}
          <div>
            <button
              type="button"
              onClick={handlePublish}
              disabled={saving || loading || !loaded}
              className="min-h-11 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
            >
              {saving
                ? "Menerbitkan..."
                : existing
                  ? "Perbarui portofolio"
                  : "Terbitkan portofolio"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
