"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Pesan sementara (notice) yang hilang sendiri setelah beberapa detik.
 * Dipakai bersama SnippetVault, AssetLibrary, dan PhotoColorPicker
 * yang sebelumnya masing-masing menduplikasi pola timer yang sama.
 * Timer lama selalu dibersihkan sebelum pesan baru tampil, supaya
 * pesan baru tidak tertimpa timer pesan sebelumnya, dan timer
 * dibersihkan saat komponen dilepas.
 */
export function useTimedNotice(timeoutMs = 3000): {
  notice: string | null;
  showNotice: (text: string) => void;
} {
  const [notice, setNotice] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const showNotice = useCallback(
    (text: string) => {
      setNotice(text);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(
        () => setNotice(null),
        timeoutMs,
      );
    },
    [timeoutMs],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { notice, showNotice };
}
