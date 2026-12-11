import type { CSSProperties } from "react";

// Blok placeholder abu-abu dengan animasi pulse untuk state loading.
// Bentuknya meniru konten yang akan muncul, bukan satu kotak generik.
// Primitive ini memakai <span> supaya aman dipakai di dalam <p> atau
// <span> lain tanpa merusak struktur HTML.

export function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`block animate-pulse rounded-md bg-surface-soft ${className}`}
    />
  );
}

// Skeleton workspace: meniru tata letak editor yang akan muncul.
// Baris atas meniru tab File/Editor/Preview/Terminal, kolom kiri meniru
// daftar file, area kanan meniru tab editor dan baris-baris kode.
export function WorkspaceSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
        <Skeleton className="h-4 w-10" />
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="ml-auto h-8 w-24 rounded-lg" />
      </div>
      <div className="flex h-96">
        <div className="hidden w-56 shrink-0 flex-col gap-1 border-r border-line p-2 md:flex">
          <div className="flex items-center justify-between px-1 py-1.5">
            <Skeleton className="h-3 w-8" />
            <Skeleton className="h-6 w-16 rounded-md" />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2 px-1 py-1.5">
              <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-sm" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
          <div className="flex gap-2">
            <Skeleton className="h-8 w-28 rounded-t-lg" />
            <Skeleton className="h-8 w-24 rounded-t-lg" />
          </div>
          {[88, 70, 82, 56, 74, 64].map((w, i) => (
            <Skeleton key={i} className="h-3.5" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
