"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import { useProgress } from "@/components/ProgressProvider";
import InstallBanner from "@/components/InstallBanner";
import Onboarding from "@/components/Onboarding";
import OneHandBar from "@/components/OneHandBar";
import {
  ONE_HAND_DEFAULT,
  getOneHandSettingsSnapshot,
  subscribeOneHandSettings,
} from "@/lib/one-hand";
import { levelFromXp, xpIntoLevel } from "@/lib/progress";

const NAV_GROUPS = [
  {
    label: "Belajar",
    items: [
      { href: "/", label: "Home", icon: "home" },
      { href: "/learn", label: "Learn", icon: "book" },
      { href: "/tes-penempatan", label: "Tes Penempatan", icon: "compass" },
      { href: "/workspace", label: "Workspace", icon: "code" },
      { href: "/kamus", label: "Kamus", icon: "dictionary" },
    ],
  },
  {
    label: "Latihan",
    items: [
      { href: "/challenges", label: "Challenges", icon: "target" },
      { href: "/duel", label: "Duel Kode", icon: "swords" },
      { href: "/detektif-bug", label: "Detektif Bug", icon: "search" },
      { href: "/projects", label: "Projects", icon: "folder" },
      { href: "/portofolio", label: "Portofolio", icon: "id" },
      { href: "/progress", label: "Progress", icon: "chart" },
    ],
  },
  {
    label: "Pengaturan",
    items: [{ href: "/settings", label: "Settings", icon: "gear" }],
  },
] as const;

const TABS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/learn", label: "Learn", icon: "book" },
  { href: "/workspace", label: "Workspace", icon: "code" },
  { href: "/progress", label: "Progress", icon: "chart" },
  { href: "/settings", label: "Settings", icon: "gear" },
] as const;

function Icon({ name, className }: { name: string; className?: string }) {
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

function isActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

function NavList() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="flex flex-col">
      {NAV_GROUPS.map((group, gi) => (
        <div key={group.label} className={gi === 0 ? "" : "mt-6"}>
          <p className="px-3 pb-1.5 text-xs font-medium text-muted">{group.label}</p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm transition-colors ${
                    active
                      ? "bg-accent-soft font-semibold text-accent-ink"
                      : "font-medium text-ink-soft hover:bg-surface-soft hover:text-ink"
                  }`}
                >
                  {active ? (
                    <span
                      className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                  ) : null}
                  <Icon name={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-mono text-base font-bold text-white">
        {"</>"}
      </span>
      <span className="leading-none">
        <span className="block text-lg font-bold tracking-tight text-ink">Codexa</span>
        <span className="mt-0.5 block text-[11px] font-medium text-muted">
          Learn. Code. Build.
        </span>
      </span>
    </Link>
  );
}

function Avatar({ name, size = "md" }: { name: string; size?: "md" | "sm" }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-ink ${
        size === "sm" ? "h-9 w-9" : "h-10 w-10"
      }`}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function LevelBlock() {
  const { progress } = useProgress();
  const level = levelFromXp(progress.xp);
  const xpInLevel = xpIntoLevel(progress.xp);
  return (
    <div className="rounded-card border border-line bg-surface-soft px-4 py-3.5">
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-semibold text-ink">Level {level}</p>
        <p className="text-xs text-muted">{progress.xp} XP</p>
      </div>
      <div
        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuenow={xpInLevel}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${Math.min(100, Math.max(0, xpInLevel))}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted">
        {xpInLevel}/100 XP ke level {level + 1}
      </p>
      <Link
        href="/progress"
        className="mt-1 inline-block text-xs font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
      >
        Lihat progress
      </Link>
    </div>
  );
}

function UserFooter({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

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
    <div className="border-t border-line pt-4">
      <div className="flex items-center gap-3 px-1">
        <Avatar name={name} size="sm" />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm font-medium text-ink">{name}</span>
          <span className="block truncate text-xs text-muted">{email}</span>
        </span>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={signingOut}
        className="mt-3 w-full rounded-[10px] border border-line bg-surface px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-ink disabled:opacity-60"
      >
        {signingOut ? "Keluar..." : "Keluar"}
      </button>
    </div>
  );
}

function SearchBar() {
  const router = useRouter();
  const [value, setValue] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const q = value.trim();
    router.push(q ? `/learn?q=${encodeURIComponent(q)}` : "/learn");
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="w-full max-w-md">
      <label className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 transition-colors focus-within:border-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 shrink-0 text-muted" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Cari pelajaran..."
          aria-label="Cari pelajaran"
          className="w-full min-w-0 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
        />
      </label>
    </form>
  );
}

export default function AppShell({
  user,
  children,
}: {
  user: { name: string; email: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  // Mode Satu Tangan: kalau aktif, beri ruang bawah ekstra di HP
  // supaya konten tidak tertutup bilah aksi di atas tab bar.
  const oneHand = useSyncExternalStore(
    subscribeOneHandSettings,
    getOneHandSettingsSnapshot,
    () => ONE_HAND_DEFAULT,
  );

  return (
    <div className="min-h-screen">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
        <div className="px-2">
          <Logo />
        </div>
        <div className="mt-8 flex-1">
          <NavList />
        </div>
        <div className="mb-5">
          <LevelBlock />
        </div>
        <UserFooter name={user.name} email={user.email} />
      </aside>

      {/* Header mobile */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/60 bg-paper/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
        <Avatar name={user.name} />
      </header>

      <main
        className={`lg:pb-0 lg:pl-64 ${oneHand.enabled ? "pb-48" : "pb-28"}`}
      >
        {/* Top bar desktop */}
        <div className="sticky top-0 z-30 hidden items-center justify-between gap-4 border-b border-white/60 bg-paper/80 px-8 py-3.5 backdrop-blur-xl lg:flex">
          <SearchBar />
          <Avatar name={user.name} />
        </div>
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Bottom tab bar mobile: satu-satunya permukaan kaca di aplikasi */}
      <nav
        aria-label="Navigasi utama"
        className="tabbar-glass fixed inset-x-4 bottom-4 z-40 flex items-stretch justify-between rounded-[28px] px-2 py-2 lg:hidden"
        style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
      >
        {TABS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-1 rounded-full px-1 py-2 text-[11px] transition-colors ${
                active ? "bg-tab-active font-semibold text-ink" : "font-medium text-muted hover:text-ink"
              }`}
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <OneHandBar />

      <InstallBanner />
      <Onboarding />
    </div>
  );
}
