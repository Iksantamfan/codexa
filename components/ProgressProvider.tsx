"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  emptyProgress,
  loadProgress,
  markCompleted as markCompletedPure,
  markUncompleted as markUncompletedPure,
  saveProgress,
  type ProgressState,
} from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";
import {
  loadRemoteProgress,
  saveLessonRemote,
} from "@/lib/supabase/sync";

type ProgressContextValue = {
  progress: ProgressState;
  loaded: boolean;
  toggleLesson: (pathId: string, lessonId: string) => void;
  isDone: (pathId: string, lessonId: string) => boolean;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function mergeProgress(local: ProgressState, remote: { completed: string[]; activity: string[] }): ProgressState {
  const completed = Array.from(new Set([...local.completed, ...remote.completed]));
  const activity = Array.from(new Set([...local.activity, ...remote.activity]));
  return {
    completed,
    activity,
    xp: completed.length * 10,
  };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [loaded, setLoaded] = useState(false);

  // Muat progres lokal setelah mount, bukan saat render awal, supaya
  // HTML server dan hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const local = loadProgress();
    setProgress(local);
    setLoaded(true);
    // Tarik progres dari akun bila sudah masuk, gabung dengan progres lokal.
    loadRemoteProgress().then((remote) => {
      if (!remote) return;
      setProgress((prev) => mergeProgress(prev, remote));
    });
    // Saat masuk atau keluar, tarik ulang progres akun.
    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        loadRemoteProgress().then((remote) => {
          if (!remote) return;
          setProgress((prev) => mergeProgress(prev, remote));
        });
      }
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (loaded) saveProgress(progress);
  }, [progress, loaded]);

  const toggleLesson = (pathId: string, lessonId: string) => {
    const key = `${pathId}/${lessonId}`;
    const done = !progress.completed.includes(key);
    // Simpan ke akun di latar belakang, progres lokal tetap jalan.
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
    <ProgressContext.Provider value={{ progress, loaded, toggleLesson, isDone }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress harus dipakai di dalam ProgressProvider");
  return ctx;
}
