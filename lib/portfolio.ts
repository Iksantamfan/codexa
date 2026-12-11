import { CHALLENGES } from "./challenges";
import { PROJECTS, totalLessons } from "./curriculum";
import { PROJECT_DETAILS } from "./project-details";
import { computeStreak, type ProgressState } from "./progress";

/**
 * Portofolio Otomatis (Fitur Opus no 4).
 * Halaman profil publik yang merangkum hasil belajar: pelajaran selesai,
 * tantangan lolos, proyek terpandu selesai, XP, dan streak.
 *
 * Progres, tantangan, dan centang milestone proyek tersimpan di
 * localStorage perangkat, jadi halaman publik tidak bisa membacanya
 * langsung. Pengguna menerbitkan portofolio dari halaman /portofolio:
 * statistik dihitung dari data perangkat saat itu lalu disimpan sebagai
 * satu baris di tabel Supabase `portfolios` (lihat
 * lib/portfolio-sync.ts dan supabase/migrations/20261212_portfolios.sql).
 * Statistik di halaman publik adalah foto saat terakhir diterbitkan,
 * bukan data live; pengguna memperbaruinya dengan menekan Terbitkan lagi.
 * Halaman publik tidak pernah menampilkan email atau nama asli, hanya
 * nama tampilan dan bio yang ditulis pengguna sendiri.
 */

export type PortfolioThemeId = "ungu" | "gelap" | "laut";

export type PortfolioTheme = {
  id: PortfolioThemeId;
  label: string;
  description: string;
  /** Warna dipakai halaman publik lewat inline style. */
  bg: string;
  surface: string;
  ink: string;
  inkSoft: string;
  accent: string;
  accentSoft: string;
  line: string;
};

export const PORTFOLIO_THEMES: PortfolioTheme[] = [
  {
    id: "ungu",
    label: "Ungu Codexa",
    description: "Ungu khas Codexa di latar lavender.",
    bg: "#f6f5fc",
    surface: "#ffffff",
    ink: "#221d33",
    inkSoft: "#5b556e",
    accent: "#6d28d9",
    accentSoft: "#ede9fe",
    line: "#e6e3f2",
  },
  {
    id: "gelap",
    label: "Gelap",
    description: "Latar gelap dengan aksen ungu terang.",
    bg: "#17141f",
    surface: "#221d33",
    ink: "#f6f5fc",
    inkSoft: "#c9c4da",
    accent: "#a78bfa",
    accentSoft: "#2e2a4a",
    line: "#3a3450",
  },
  {
    id: "laut",
    label: "Laut",
    description: "Biru laut yang tenang di latar biru muda.",
    bg: "#f0f9ff",
    surface: "#ffffff",
    ink: "#0c2d3a",
    inkSoft: "#3d5a66",
    accent: "#0e7490",
    accentSoft: "#cffafe",
    line: "#d7e8ef",
  },
];

export function themeById(id: unknown): PortfolioTheme {
  return (
    PORTFOLIO_THEMES.find((t) => t.id === id) ?? PORTFOLIO_THEMES[0]
  );
}

export function normalizePortfolioTheme(raw: unknown): PortfolioThemeId {
  if (typeof raw === "string") {
    const found = PORTFOLIO_THEMES.find((t) => t.id === raw);
    if (found) return found.id;
  }
  return "ungu";
}

export type PortfolioWork = {
  kind: "project" | "challenge";
  id: string;
};

export type PortfolioStats = {
  lessonsDone: number;
  lessonsTotal: number;
  challengesDone: number;
  challengesTotal: number;
  projectsDone: number;
  projectsTotal: number;
  xp: number;
  streak: number;
};

export type PortfolioData = {
  slug: string;
  displayName: string;
  bio: string;
  theme: PortfolioThemeId;
  works: PortfolioWork[];
  stats: PortfolioStats;
  published: boolean;
  updatedAt: string;
};

export const PORTFOLIO_PATH_PREFIX = "/portofolio";

export function portfolioHref(slug: string): string {
  return `${PORTFOLIO_PATH_PREFIX}/${slug}`;
}

export function isPortfolioPath(pathname: string): boolean {
  // Hanya /portofolio/<slug> yang publik. /portofolio sendiri adalah
  // halaman editor di dalam grup (app) dan tetap butuh login.
  return pathname.startsWith(`${PORTFOLIO_PATH_PREFIX}/`);
}

/** Ubah nama tampilan jadi saran slug: huruf kecil, spasi jadi strip. */
export function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]([a-z0-9-]{1,28}[a-z0-9])?$/.test(slug);
}

/** Proyek terpandu yang semua langkahnya sudah dicentang di perangkat ini. */
export function completedProjectIds(): string[] {
  if (typeof window === "undefined") return [];
  const done: string[] = [];
  for (const project of PROJECTS) {
    const detail = PROJECT_DETAILS[project.id];
    if (!detail || detail.steps.length === 0) continue;
    try {
      const raw = window.localStorage.getItem(
        `codexa-project-milestones-${project.id}`,
      );
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) continue;
      const checked = parsed.filter(
        (n): n is number => typeof n === "number",
      );
      if (checked.length >= detail.steps.length) done.push(project.id);
    } catch {
      // Penyimpanan tidak tersedia atau rusak, proyek dianggap belum selesai.
    }
  }
  return done;
}

/** Hitung statistik portofolio dari data perangkat saat ini. */
export function buildPortfolioStats(
  progress: ProgressState,
  passedChallengeIds: string[],
  challengeXp: number,
): PortfolioStats {
  const passed = new Set(
    passedChallengeIds.filter((id) =>
      CHALLENGES.some((c) => c.id === id),
    ),
  );
  return {
    lessonsDone: progress.completed.length,
    lessonsTotal: totalLessons(),
    challengesDone: passed.size,
    challengesTotal: CHALLENGES.length,
    projectsDone: completedProjectIds().length,
    projectsTotal: PROJECTS.length,
    xp: progress.xp + challengeXp,
    streak: computeStreak(progress.activity),
  };
}

export function normalizePortfolioStats(raw: unknown): PortfolioStats {
  const empty: PortfolioStats = {
    lessonsDone: 0,
    lessonsTotal: totalLessons(),
    challengesDone: 0,
    challengesTotal: CHALLENGES.length,
    projectsDone: 0,
    projectsTotal: PROJECTS.length,
    xp: 0,
    streak: 0,
  };
  if (typeof raw !== "object" || raw === null) return empty;
  const obj = raw as Record<string, unknown>;
  const num = (key: string, fallback: number): number => {
    const value = obj[key];
    return typeof value === "number" && Number.isFinite(value) && value >= 0
      ? Math.floor(value)
      : fallback;
  };
  return {
    lessonsDone: num("lessonsDone", 0),
    lessonsTotal: num("lessonsTotal", empty.lessonsTotal),
    challengesDone: num("challengesDone", 0),
    challengesTotal: num("challengesTotal", empty.challengesTotal),
    projectsDone: num("projectsDone", 0),
    projectsTotal: num("projectsTotal", empty.projectsTotal),
    xp: num("xp", 0),
    streak: num("streak", 0),
  };
}

/** Saring karya ke yang masih dikenal, buang duplikat, maks 12 karya. */
export function normalizePortfolioWork(raw: unknown): PortfolioWork[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const works: PortfolioWork[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const entry = item as Record<string, unknown>;
    const kind = entry.kind;
    const id = entry.id;
    if (typeof id !== "string") continue;
    if (kind === "project" && !PROJECTS.some((p) => p.id === id)) continue;
    if (kind === "challenge" && !CHALLENGES.some((c) => c.id === id)) continue;
    if (kind !== "project" && kind !== "challenge") continue;
    const key = `${kind}:${id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    works.push({ kind, id });
    if (works.length >= 12) break;
  }
  return works;
}

export function normalizePortfolioData(raw: unknown): PortfolioData | null {
  if (typeof raw !== "object" || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  const slug = obj.slug;
  const displayName = obj.display_name ?? obj.displayName;
  if (typeof slug !== "string" || !isValidSlug(slug)) return null;
  if (typeof displayName !== "string" || displayName.trim().length < 2) {
    return null;
  }
  const bio = obj.bio;
  return {
    slug,
    displayName: displayName.trim().slice(0, 60),
    bio: typeof bio === "string" ? bio.trim().slice(0, 160) : "",
    theme: normalizePortfolioTheme(obj.theme),
    works: normalizePortfolioWork(obj.works),
    stats: normalizePortfolioStats(obj.stats),
    published: obj.published !== false,
    updatedAt:
      typeof obj.updated_at === "string"
        ? obj.updated_at
        : typeof obj.updatedAt === "string"
          ? obj.updatedAt
          : new Date(0).toISOString(),
  };
}
