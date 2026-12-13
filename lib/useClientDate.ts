"use client";

/**
 * Hook tanggal client: mengembalikan Date saat ini setelah mount,
 * null saat render server/prerender. Menggantikan pola
 * `useState(null)` + `useEffect(setNow)` + eslint-disable
 * set-state-in-effect yang tersebar di Dashboard/Progress.
 *
 * Dipisah dari lib/date.ts karena file itu diimpor juga oleh kode
 * server (proxy/middleware, layout): modul yang memakai hook React
 * tidak boleh diimpor ke Server Component atau middleware.
 */
import { useEffect, useState } from "react";

export function useClientDate(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);
  return now;
}
