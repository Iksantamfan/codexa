/**
 * Laboratorium Sensor HP (round-4 no 7).
 * API sensor sederhana untuk kode siswa: goyang (shake), miring
 * (tilt), dan getar (vibrate). Listener sensor tinggal di halaman
 * Codexa (parent), bukan di iframe preview, karena iOS Safari
 * meminta izin gerak lewat gestur pengguna dan izin itu paling
 * aman diminta dari halaman utama. Parent meneruskan kejadian
 * sensor ke iframe lewat postMessage, dan kode siswa memakai
 * objek window.codexa yang disuntikkan ke preview.
 */

export type SensorStatus = "idle" | "active" | "unsupported" | "denied";

export type SensorSupport = {
  motion: boolean;
  orientation: boolean;
  needsPermission: boolean;
};

export function detectSensorSupport(): SensorSupport {
  if (typeof window === "undefined") {
    return { motion: false, orientation: false, needsPermission: false };
  }
  const motion = "DeviceMotionEvent" in window;
  const orientation = "DeviceOrientationEvent" in window;
  // Izin gerak di iOS bisa ada di salah satu event saja; cek keduanya.
  const hasRequestPermission = (key: "DeviceMotionEvent" | "DeviceOrientationEvent") =>
    typeof (
      window[key] as unknown as {
        requestPermission?: unknown;
      }
    ).requestPermission === "function";
  const needsPermission =
    (motion && hasRequestPermission("DeviceMotionEvent")) ||
    (orientation && hasRequestPermission("DeviceOrientationEvent"));
  return { motion, orientation, needsPermission };
}

/** Apakah perangkat ini bisa bergetar lewat navigator.vibrate. */
export function supportsVibration(): boolean {
  if (typeof navigator === "undefined") return false;
  return "vibrate" in navigator;
}

/** Besar percepatan total dari komponen x, y, z (m/s2). */
export function accelMagnitude(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z);
}

/** Selisih percepatan yang dianggap goyangan (m/s2). */
export const SHAKE_DELTA = 12;
/** Jeda minimal antar goyangan yang dihitung (ms). */
export const SHAKE_COOLDOWN_MS = 800;

/**
 * Apakah sampel percepatan ini sebuah goyangan. prevMag null berarti
 * sampel pertama, belum bisa dibandingkan.
 */
export function detectShake(
  mag: number,
  prevMag: number | null,
  nowMs: number,
  lastShakeAtMs: number | null,
): boolean {
  if (prevMag === null) return false;
  if (Math.abs(mag - prevMag) < SHAKE_DELTA) return false;
  if (lastShakeAtMs !== null && nowMs - lastShakeAtMs < SHAKE_COOLDOWN_MS) {
    return false;
  }
  return true;
}

/** Normalisasi nilai kemiringan ke rentang -1 sampai 1. */
export function clampTilt(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

/**
 * Ubah gamma (kiri-kanan, derajat) dan beta (depan-belakang, derajat)
 * dari DeviceOrientationEvent jadi kemiringan x dan y yang
 * gampang dipakai: 0 berarti datar, 1 berarti miring penuh.
 */
export function tiltFromOrientation(
  gamma: number | null,
  beta: number | null,
): { x: number; y: number } {
  return {
    x: clampTilt((gamma ?? 0) / 45),
    y: clampTilt((beta ?? 0) / 45),
  };
}

/**
 * Skrip jembatan yang disuntikkan ke preview: objek window.codexa.
 * Sengaja tidak mengandung literal </script> supaya aman disisipkan
 * ke dalam dokumen HTML preview.
 */
export const SENSOR_BRIDGE_SCRIPT = `(function () {
  var shakeHandlers = [];
  var tiltHandlers = [];
  window.codexa = {
    onShake: function (fn) {
      if (typeof fn !== "function") return function () {};
      shakeHandlers.push(fn);
      return function () {
        var i = shakeHandlers.indexOf(fn);
        if (i >= 0) shakeHandlers.splice(i, 1);
      };
    },
    onTilt: function (fn) {
      if (typeof fn !== "function") return function () {};
      tiltHandlers.push(fn);
      return function () {
        var i = tiltHandlers.indexOf(fn);
        if (i >= 0) tiltHandlers.splice(i, 1);
      };
    },
    vibrate: function (ms) {
      try {
        window.parent.postMessage({ source: "codexa-sensor", type: "vibrate", ms: ms }, "*");
      } catch (e) {}
    }
  };
  window.addEventListener("message", function (event) {
    var data = event.data;
    if (!data || data.source !== "codexa-sensor") return;
    if (data.type === "shake") {
      shakeHandlers.slice().forEach(function (fn) {
        try { fn({ at: data.at }); } catch (e) { console.error(e.message); }
      });
    } else if (data.type === "tilt") {
      var payload = { x: data.x, y: data.y, gamma: data.gamma, beta: data.beta };
      tiltHandlers.slice().forEach(function (fn) {
        try { fn(payload); } catch (e) { console.error(e.message); }
      });
    }
  });
})();`;

export const SENSOR_BRIDGE_TAG = `<script>${SENSOR_BRIDGE_SCRIPT}</script>`;

export type SensorExample = {
  id: string;
  title: string;
  description: string;
  code: string;
};

/** Contoh kode kecil yang langsung bisa dicoba di editor. */
export const SENSOR_EXAMPLES: SensorExample[] = [
  {
    id: "shake-color",
    title: "Goyang ubah warna",
    description: "Goyang HP, warna latar halaman berubah acak.",
    code: `codexa.onShake(function () {
  var warna = ["#6d28d9", "#dc2626", "#059669", "#d97706", "#2563eb"];
  var acak = warna[Math.floor(Math.random() * warna.length)];
  document.body.style.background = acak;
  console.log("HP digoyang, warna jadi " + acak);
});`,
  },
  {
    id: "tilt-box",
    title: "Miring gerakkan kotak",
    description: "Miringkan HP, kotak ungu mengikuti arah miring.",
    code: `var kotak = document.createElement("div");
kotak.textContent = "Miringkan HP";
kotak.style.cssText = "position: fixed; left: 50%; top: 40%; width: 140px; padding: 16px; text-align: center; background: #6d28d9; color: #fff; border-radius: 12px; transform: translate(-50%, -50%)";
document.body.appendChild(kotak);
codexa.onTilt(function (data) {
  var x = 50 + data.x * 40;
  var y = 40 + data.y * 30;
  kotak.style.left = x + "%";
  kotak.style.top = y + "%";
});`,
  },
  {
    id: "shake-vibrate",
    title: "Goyang lalu getar",
    description:
      "Goyang HP, HP bergetar sebentar. Getar hanya jalan di Android, iPhone tidak mendukung getar.",
    code: `codexa.onShake(function () {
  codexa.vibrate(200);
  console.log("HP digoyang, getar 200 ms");
});`,
  },
];
