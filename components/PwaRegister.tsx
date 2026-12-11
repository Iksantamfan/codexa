"use client";

import { useEffect } from "react";
import { initPwaListeners, registerServiceWorker } from "@/lib/pwa";

// Ditaruh di root layout supaya service worker terdaftar di semua halaman,
// termasuk /login, dan event beforeinstallprompt ditangkap sedini mungkin.
export default function PwaRegister() {
  useEffect(() => {
    initPwaListeners();
    registerServiceWorker();
  }, []);
  return null;
}
