import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROJECTS } from "@/lib/curriculum";
import { CHALLENGES, LEVEL_LABEL } from "@/lib/challenges";
import {
  normalizePortfolioData,
  portfolioHref,
  themeById,
  type PortfolioData,
} from "@/lib/portfolio";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/server";

/**
 * Halaman publik Portofolio Otomatis (Fitur Opus no 4).
 * Rute ini di luar grup (app), jadi tidak memakai layout yang meminta
 * login. Proxy menandainya sebagai rute publik. Yang ditampilkan hanya
 * nama tampilan, bio, tema, karya pilihan, dan statistik yang sudah
 * diterbitkan pemiliknya; tidak ada email atau data akun lain.
 * Data dibaca saat halaman dibuka, jadi perubahan setelah diterbitkan
 * ulang langsung terlihat tanpa deploy baru.
 */
export const dynamic = "force-dynamic";

/**
 * Di-cache per request: generateMetadata + komponen halaman memanggil
 * fungsi ini dengan slug yang sama, jadi Supabase hanya ditanya sekali.
 * Error dicatat ke log server lalu dikembalikan null (halaman 404),
 * bukan ditelan diam-diam.
 */
const loadPublicPortfolio = cache(
  async (slug: string): Promise<PortfolioData | null> => {
    if (!SUPABASE_CONFIGURED) return null;
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("portfolios")
        .select(
          "slug, display_name, bio, theme, works, stats, published, updated_at",
        )
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      if (error || !data) {
        if (error) console.error("loadPublicPortfolio gagal:", error.message);
        return null;
      }
      return normalizePortfolioData(data);
    } catch (error) {
      console.error("loadPublicPortfolio gagal:", error);
      return null;
    }
  },
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await loadPublicPortfolio(slug);
  if (!portfolio) return { title: "Portofolio tidak ditemukan - Codexa" };
  return {
    title: `${portfolio.displayName} - Portofolio Codexa`,
    description:
      portfolio.bio ||
      `Portofolio belajar ngoding ${portfolio.displayName} di Codexa.`,
  };
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await loadPublicPortfolio(slug);
  if (!portfolio) notFound();

  const theme = themeById(portfolio.theme);
  const stats = portfolio.stats;
  const projectWorks = portfolio.works.filter((w) => w.kind === "project");
  const challengeWorks = portfolio.works.filter(
    (w) => w.kind === "challenge",
  );
  const updated = formatDate(portfolio.updatedAt);

  return (
    <div
      className="flex min-h-full flex-col"
      style={{ background: theme.bg, color: theme.ink }}
    >
      <header
        className="border-b"
        style={{ borderColor: theme.line, background: theme.surface }}
      >
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/register" className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white"
              style={{ background: theme.accent }}
            >
              {"</>"}
            </span>
            <span className="text-base font-bold" style={{ color: theme.ink }}>
              Codexa
            </span>
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: theme.accent }}
          >
            Daftar gratis
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <section>
          <p
            className="text-xs font-semibold tracking-wide uppercase"
            style={{ color: theme.accent }}
          >
            Portofolio Codexa
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {portfolio.displayName}
          </h1>
          {portfolio.bio ? (
            <p
              className="mt-2 max-w-2xl text-sm leading-relaxed sm:text-base"
              style={{ color: theme.inkSoft }}
            >
              {portfolio.bio}
            </p>
          ) : null}
        </section>

        <section aria-label="Statistik belajar">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              {
                label: "Pelajaran selesai",
                value: `${stats.lessonsDone} / ${stats.lessonsTotal}`,
              },
              {
                label: "Tantangan lolos",
                value: `${stats.challengesDone} / ${stats.challengesTotal}`,
              },
              {
                label: "Proyek selesai",
                value: `${stats.projectsDone} / ${stats.projectsTotal}`,
              },
              { label: "Total XP", value: `${stats.xp} XP` },
              { label: "Streak", value: `${stats.streak} hari` },
              {
                label: "Tautan",
                value: portfolioHref(portfolio.slug),
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border p-4"
                style={{
                  background: theme.surface,
                  borderColor: theme.line,
                }}
              >
                <p
                  className="text-xs font-medium"
                  style={{ color: theme.inkSoft }}
                >
                  {stat.label}
                </p>
                <p className="mt-1 text-lg font-bold break-words">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {projectWorks.length > 0 ? (
          <section aria-label="Proyek pilihan">
            <h2 className="text-lg font-bold">Proyek pilihan</h2>
            <div className="mt-3 flex flex-col gap-3">
              {projectWorks.map((work) => {
                const project = PROJECTS.find((p) => p.id === work.id);
                if (!project) return null;
                return (
                  <article
                    key={work.id}
                    className="rounded-xl border p-4 sm:p-5"
                    style={{
                      background: theme.surface,
                      borderColor: theme.line,
                    }}
                  >
                    <h3 className="text-base font-bold">{project.title}</h3>
                    <p
                      className="mt-1 text-sm leading-relaxed"
                      style={{ color: theme.inkSoft }}
                    >
                      {project.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {project.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full px-2.5 py-1 text-xs font-semibold"
                          style={{
                            background: theme.accentSoft,
                            color: theme.accent,
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                      <Link
                        href={`/bagikan/${project.id}`}
                        className="ml-auto inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                        style={{ background: theme.accent }}
                      >
                        Lihat preview
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {challengeWorks.length > 0 ? (
          <section aria-label="Tantangan yang dilalui">
            <h2 className="text-lg font-bold">Tantangan yang dilalui</h2>
            <div className="mt-3 flex flex-col gap-3">
              {challengeWorks.map((work) => {
                const challenge = CHALLENGES.find((c) => c.id === work.id);
                if (!challenge) return null;
                return (
                  <article
                    key={work.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border p-4"
                    style={{
                      background: theme.surface,
                      borderColor: theme.line,
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold">
                        {challenge.title}
                      </h3>
                      <p
                        className="mt-0.5 text-sm"
                        style={{ color: theme.inkSoft }}
                      >
                        {LEVEL_LABEL[challenge.level]} -{" "}
                        {challenge.language.toUpperCase()}
                      </p>
                    </div>
                    <span
                      className="rounded-full px-2.5 py-1 text-xs font-semibold"
                      style={{
                        background: theme.accentSoft,
                        color: theme.accent,
                      }}
                    >
                      {challenge.xp} XP
                    </span>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {projectWorks.length === 0 && challengeWorks.length === 0 ? (
          <p
            className="text-sm leading-relaxed"
            style={{ color: theme.inkSoft }}
          >
            Belum ada karya yang dipilih untuk ditampilkan di portofolio ini.
          </p>
        ) : null}

        <section
          className="rounded-xl border p-4 sm:p-5"
          style={{ background: theme.accentSoft, borderColor: theme.line }}
        >
          <h2 className="text-base font-bold">Dibuat dengan Codexa</h2>
          <p
            className="mt-1 text-sm leading-relaxed"
            style={{ color: theme.inkSoft }}
          >
            Portofolio ini dibuat otomatis dari perjalanan belajar di Codexa,
            platform belajar ngoding berbahasa Indonesia. Kamu juga bisa
            membuat yang sama, langkah demi langkah, langsung dari HP.
          </p>
          {updated ? (
            <p
              className="mt-2 text-xs"
              style={{ color: theme.inkSoft }}
            >
              Terakhir diperbarui {updated}.
            </p>
          ) : null}
          <Link
            href="/register"
            className="mt-3 inline-flex min-h-11 items-center rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: theme.accent }}
          >
            Buat juga di Codexa
          </Link>
        </section>
      </main>
    </div>
  );
}
