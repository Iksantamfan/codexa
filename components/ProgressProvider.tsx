"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  emptyProgress,
  loadGuestProgress,
  loadProgress,
  markCompleted as markCompletedPure,
  markUncompleted as markUncompletedPure,
  mergeProgressStates,
  saveGuestProgress,
  saveProgress,
  type ProgressState,
} from "@/lib/progress";
import { migrateGuestProgress } from "@/lib/guest";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import {
  loadRemoteProgress,
  saveLessonRemote,
} from "@/lib/supabase/sync";

type ProgressContextValue = {
  progress: ProgressState;
  loaded: boolean;
  /** True bila pengunjung belum masuk dan Supabase aktif. Di mode lokal
   * (Supabase belum dikonfigurasi) nilainya false. */
  isGuest: boolean;
  toggleLesson: (pathId: string, lessonId: string) => void;
  isDone: (pathId: string, lessonId: string) => boolean;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [loaded, setLoaded] = useState(false);
  // Tamu memakai kunci progres sendiri supaya progresnya tidak tercampur
  // dengan progres akun di perangkat yang sama. Mode lokal selalu
  // memakai kunci utama.
  const [store, setStore] = useState<"main" | "guest">("main");

  // Muat progres lokal setelah mount, bukan saat render awal, supaya
  // HTML server dan hasil hydrate pertama tetap sama. `loaded` baru
  // dinyalakan setelah kunci progres ditentukan (utama atau tamu),
  // supaya aksi pertama tamu tidak sempat tersimpan ke kunci yang salah.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const local = loadProgress();
    setProgress(local);
    const supabase = createClient();
    let cancelled = false;

    // Tarik progres dari akun bila sudah masuk, gabung dengan progres lokal.
    const syncFromRemote = () => {
      loadRemoteProgress().then((remote) => {
        if (!remote || cancelled) return;
        setProgress((prev) => mergeProgressStates(prev, remote));
      });
    };
    // Pindahkan progres tamu ke akun, lalu gabung ke state.
    const migrateGuest = () => {
      migrateGuestProgress().then((migrated) => {
        if (!migrated || cancelled) return;
        setProgress((prev) => mergeProgressStates(prev, migrated));
      });
    };

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (cancelled) return;
        // Mode lokal: tidak ada akun, tetap di kunci utama.
        if (!SUPABASE_CONFIGURED) return;
        if (data.user) {
          migrateGuest();
          syncFromRemote();
        } else {
          setStore("guest");
          setProgress(loadGuestProgress());
        }
      })
      .catch(() => {
        // Sesi tidak bisa dibaca, lanjut dengan progres lokal.
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });

    // Saat masuk atau keluar, tarik ulang progres akun.
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        // Gabung dulu progres akun yang tersimpan di perangkat ini dengan
        // progres tamu, supaya tidak ada yang tertimpa saat ganti kunci.
        setProgress((prev) => mergeProgressStates(loadProgress(), prev));
        setStore("main");
        migrateGuest();
        syncFromRemote();
      }
      if (event === "SIGNED_OUT") {
        setStore("guest");
        setProgress(loadGuestProgress());
      }
    });
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Simpan ke kunci yang sedang aktif (utama atau tamu).
  useEffect(() => {
    if (!loaded) return;
    if (store === "guest") saveGuestProgress(progress);
    else saveProgress(progress);
  }, [progress, loaded, store]);

  const toggleLesson = (pathId: string, lessonId: string) => {
    const key = `${pathId}/${lessonId}`;
    const done = !progress.completed.includes(key);
    // Simpan ke akun di latar belakang, progres lokal tetap jalan.
    // Saat tamu, panggilan ini tidak melakukan apa-apa.
    saveLessonRemote(pathId, lessonId, done);
    setProgress((prev) =>
      done
        ? markCompletedPure(prev, pathId, lessonId)
        : markUncompletedPure(prev, pathId, lessonId),
    );
  };

  const isDone = (pathId: string, lessonId: string) =>
    progress.completed.includes(`${pathId}/${lessonId}`);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        loaded,
        isGuest: SUPABASE_CONFIGURED && store === "guest",
        toggleLesson,
        isDone,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress harus dipakai di dalam ProgressProvider");
  return ctx;
}
