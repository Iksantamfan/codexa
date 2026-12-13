// Bantuan PWA: simpan event beforeinstallprompt supaya tombol install di
// banner dan di Settings memakai prompt yang sama. Modul ini hanya menyentuh
// window/navigator dari dalam fungsi, jadi aman diimpor komponen client.
export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallState = {
  available: boolean;
  installed: boolean;
};

const DISMISS_KEY = "codexa-install-dismissed-v1";

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedFlag = false;
let listenersReady = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

export function isPwaInstalled(): boolean {
  if (typeof window === "undefined") return false;
  return (
    installedFlag ||
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
      true
  );
}

export function getInstallState(): InstallState {
  return { available: deferredPrompt !== null, installed: isPwaInstalled() };
}

// Snapshot stabil untuk useSyncExternalStore: string primitif, bukan objek
// baru di setiap panggilan. Nilai server selalu "unavailable".
export type InstallSnapshot = "installed" | "available" | "unavailable";

export function getInstallSnapshot(): InstallSnapshot {
  if (typeof window === "undefined") return "unavailable";
  if (isPwaInstalled()) return "installed";
  if (deferredPrompt !== null) return "available";
  return "unavailable";
}

export function subscribeInstall(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function isInstallBannerDismissed(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return true;
  }
}

export function dismissInstallBanner(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // localStorage tidak tersedia, banner cukup disembunyikan sesi ini
  }
  notify();
}

// Snapshot stabil untuk useSyncExternalStore: true di server (banner
// tersembunyi saat render awal), nilai localStorage di client.
export function getBannerDismissedSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  return isInstallBannerDismissed();
}

export function initPwaListeners(): void {
  if (typeof window === "undefined" || listenersReady) return;
  listenersReady = true;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installedFlag = true;
    notify();
  });
  // Perubahan di tab lain (misal banner ditutup di tab lain) harus
  // memperbarui snapshot di tab ini juga.
  window.addEventListener("storage", (event) => {
    if (event.key === DISMISS_KEY) notify();
  });
}

export async function promptInstall(): Promise<
  "accepted" | "dismissed" | "unavailable"
> {
  if (!deferredPrompt) return "unavailable";
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  notify();
  await promptEvent.prompt();
  const choice = await promptEvent.userChoice;
  return choice.outcome;
}

export function registerServiceWorker(): void {
  if (typeof window === "undefined") return;
  if (!("serviceWorker" in navigator)) return;
  if (process.env.NODE_ENV !== "production") return;
  const register = () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Gagal daftar tidak boleh mengganggu aplikasi
    });
  };
  // Event load bisa sudah lewat saat fungsi ini dipanggil (hidrasi
  // lambat atau navigasi client-side); daftar langsung kalau begitu.
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register);
}
