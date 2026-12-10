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

type ProgressContextValue = {
  progress: ProgressState;
  loaded: boolean;
  toggleLesson: (pathId: string, lessonId: string) => void;
  isDone: (pathId: string, lessonId: string) => boolean;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveProgress(progress);
  }, [progress, loaded]);

  const toggleLesson = (pathId: string, lessonId: string) => {
    setProgress((prev) => {
      const key = `${pathId}/${lessonId}`;
      if (prev.completed.includes(key)) {
        return markUncompletedPure(prev, pathId, lessonId);
      }
      return markCompletedPure(prev, pathId, lessonId);
    });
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
