import type { ReactNode } from "react";
import { MAX_DAILY_GOAL, MIN_DAILY_GOAL } from "@/lib/daily-goal";

/** Router minimal yang dipakai signOutAndRedirect (push + refresh). */
export type SignOutRouter = {
  push: (href: string) => void;
  refresh: () => void;
};

export function ProgressRing({
  percent,
  size = 88,
  stroke = 8,
  label,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;
  const text = label ?? `${percent}%`;
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Progres ${text}`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-sm font-semibold text-ink">
        {label ?? `${percent}%`}
      </span>
    </div>
  );
}

export function ProgressBar({ percent }: { percent: number }) {
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-line"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-accent transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}

export type BadgeTone = "neutral" | "accent" | "soft";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: BadgeTone;
}) {
  const tones: Record<BadgeTone, string> = {
    neutral: "bg-surface-soft text-ink-soft",
    accent: "bg-accent-soft text-accent-ink",
    soft: "bg-surface text-muted border border-line",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function SectionTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-ink">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-sm text-muted">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="sheen rounded-card border border-dashed border-line-strong px-6 py-10 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      {children ? <div className="mt-5 flex justify-center">{children}</div> : null}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`sheen rounded-card ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Ikon navigasi bersama, dipindah dari AppShell supaya tidak diduplikasi
 * di DashboardContent (book/code/folder) dan AppShell. Nama ikon sama
 * dengan yang dipakai NAV_GROUPS/TABS di AppShell.
 */
export function Icon({ name, className }: { name: string; className?: string }) {
  const cls = className ?? "h-5 w-5";
  switch (name) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5 12 3l9 7.5V21h-6v-6h-6v6H3z" />
        </svg>
      );
    case "book":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 20.5V5.5M20 18v3H6.5" />
        </svg>
      );
    case "dictionary":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 20.5V5.5M20 18v3H6.5" />
          <path strokeLinecap="round" d="M9 8h6M9 11.5h6" />
        </svg>
      );
    case "compass":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path strokeLinecap="round" strokeLinejoin="round" d="m15.5 8.5-2 5-5 2 2-5z" />
        </svg>
      );
    case "code":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="m8 8-4 4 4 4M16 8l4 4-4 4M13 5l-2 14" />
        </svg>
      );
    case "target":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "swords":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 3l12 12M19 3 7 15M14.5 17.5 17 20l1.5-2.5M9.5 17.5 7 20l-1.5-2.5" />
        </svg>
      );
    case "search":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="m16.5 16.5 4.5 4.5" />
        </svg>
      );
    case "folder":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </svg>
      );
    case "chart":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
        </svg>
      );
    case "id":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <circle cx="8.5" cy="11" r="2" />
          <path strokeLinecap="round" d="M5.8 16.5c.5-1.6 1.5-2.4 2.7-2.4s2.2.8 2.7 2.4M14 9.5h4.5M14 13h4.5" />
        </svg>
      );
    case "gear":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="3.2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 12a7 7 0 0 0-.15-1.4l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2.4-1.4L13.8 2h-3.6l-.35 2.6a7 7 0 0 0-2.4 1.4l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2.8l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2.4 1.4l.35 2.6h3.6l.35-2.6a7 7 0 0 0 2.4-1.4l2.3 1 2-3.4-2-1.5c.1-.45.15-.92.15-1.4Z" />
        </svg>
      );
    default:
      return null;
  }
}

/** Pilihan target harian (1-3), dipakai DashboardContent dan
 * SettingsContent supaya daftar tombolnya tidak hardcoded di dua tempat. */
export const DAILY_GOAL_OPTIONS = [MIN_DAILY_GOAL, 2, MAX_DAILY_GOAL] as const;

export function DailyGoalButtons({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (goal: number) => void;
  disabled?: boolean;
}) {
  return (
    <>
      <span className="text-sm text-muted">Target harian:</span>
      {DAILY_GOAL_OPTIONS.map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          disabled={disabled}
          aria-pressed={!disabled && value === n}
          className={`min-h-10 rounded-full px-3.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
            !disabled && value === n
              ? "bg-accent text-white"
              : "border border-line bg-surface text-ink hover:border-line-strong"
          }`}
        >
          {n}
        </button>
      ))}
      <span className="text-xs text-muted">pelajaran per hari</span>
    </>
  );
}

/**
 * Keluar dari akun lalu ke halaman login. Satu-satunya tempat logika
 * ini berada (dipakai AppShell UserFooter dan SettingsContent),
 * supaya tidak ada dua handleLogout yang bisa berbeda perilaku.
 * Melempar kalau signOut gagal, supaya pemanggil bisa mengembalikan
 * state tombolnya.
 */
export async function signOutAndRedirect(router: SignOutRouter): Promise<void> {
  const { createClient, SUPABASE_CONFIGURED } = await import(
    "@/lib/supabase/client"
  );
  if (SUPABASE_CONFIGURED) {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
  // Bersihkan cache halaman privat di service worker, supaya perangkat
  // bersama tidak bisa membuka HTML user sebelumnya saat offline.
  // Service worker juga auto-bersih saat navigasi ke /login, ini lapis
  // tambahannya. Kegagalan di sini tidak boleh menggagalkan logout.
  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      reg?.active?.postMessage({ type: "CLEAR_PRIVATE_CACHES" });
    }
  } catch {
    // Abaikan, logout tetap lanjut.
  }
  router.push("/login");
  router.refresh();
}
