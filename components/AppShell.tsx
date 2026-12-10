"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";

const NAV = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/learn", label: "Learn", icon: "book" },
  { href: "/workspace", label: "Workspace", icon: "code" },
  { href: "/challenges", label: "Challenges", icon: "target" },
  { href: "/projects", label: "Projects", icon: "folder" },
  { href: "/progress", label: "Progress", icon: "chart" },
  { href: "/settings", label: "Settings", icon: "gear" },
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
    <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-accent-soft text-accent-ink"
                : "text-ink-soft hover:bg-white/60 hover:text-ink"
            }`}
          >
            <Icon name={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent font-mono text-base font-bold text-white shadow-card">
        {"</>"}
      </span>
      <span className="leading-none">
        <span className="block text-lg font-bold tracking-tight text-ink">Codexa</span>
        <span className="mt-0.5 block text-[11px] font-medium tracking-wide text-muted">
          Learn. Code. Build.
        </span>
      </span>
    </Link>
  );
}

function BellButton() {
  return (
    <button
      type="button"
      aria-label="Notifikasi"
      className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/60 text-ink-soft backdrop-blur transition-colors hover:text-ink"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9ZM10 20a2.2 2.2 0 0 0 4 0" />
      </svg>
      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-white" aria-hidden="true" />
    </button>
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
    <div className="border-t border-white/60 pt-4">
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
        className="mt-3 w-full rounded-xl border border-white/70 bg-white/60 px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-ink disabled:opacity-60"
      >
        {signingOut ? "Keluar..." : "Keluar"}
      </button>
    </div>
  );
}

function SearchBar() {
  const router = useRouter();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    router.push("/learn");
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="w-full max-w-md">
      <label className="flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-4 py-2.5 backdrop-blur transition-colors focus-within:border-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 shrink-0 text-muted" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          placeholder="Cari pelajaran, challenge, atau proyek..."
          aria-label="Cari pelajaran, challenge, atau proyek"
          className="w-full min-w-0 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
        />
        <kbd className="hidden shrink-0 rounded-md border border-line bg-white/70 px-1.5 py-0.5 font-mono text-[11px] text-muted sm:block">
          ⌘K
        </kbd>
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

  return (
    <div className="min-h-screen">
      {/* Sidebar desktop */}
      <aside className="glass-strong fixed inset-y-0 left-0 z-30 hidden w-64 flex-col px-4 py-6 lg:flex">
        <div className="px-2">
          <Logo />
        </div>
        <div className="mt-8 flex-1">
          <NavList />
        </div>
        <div className="mb-5 rounded-card border border-white/70 bg-accent-soft/70 p-4 backdrop-blur">
          <p className="text-sm font-semibold leading-snug text-accent-ink">
            Siap bikin sesuatu yang keren?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            Buka coding workspace dan mulai bereksperimen.
          </p>
          <Link
            href="/workspace"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            Buka Workspace
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        <UserFooter name={user.name} email={user.email} />
      </aside>

      {/* Header mobile */}
      <header className="glass-strong sticky top-0 z-30 flex items-center justify-between px-4 py-3 lg:hidden">
        <Logo />
        <div className="flex items-center gap-2.5">
          <BellButton />
          <Avatar name={user.name} />
        </div>
      </header>

      <main className="pb-28 lg:pb-0 lg:pl-64">
        {/* Top bar desktop */}
        <div className="glass-strong sticky top-0 z-30 hidden items-center justify-between gap-4 px-8 py-3.5 lg:flex">
          <SearchBar />
          <div className="flex items-center gap-3">
            <BellButton />
            <Avatar name={user.name} />
          </div>
        </div>
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Bottom tab bar mobile */}
      <nav
        aria-label="Navigasi utama"
        className="glass-strong fixed inset-x-4 bottom-4 z-40 flex items-stretch justify-between rounded-3xl px-2 py-2 lg:hidden"
        style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
      >
        {TABS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-medium transition-colors ${
                active ? "bg-accent-soft text-accent-ink" : "text-muted hover:text-ink"
              }`}
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
