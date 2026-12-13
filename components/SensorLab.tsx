"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  SENSOR_EXAMPLES,
  accelMagnitude,
  detectSensorSupport,
  detectShake,
  supportsVibration,
  tiltFromOrientation,
} from "@/lib/sensor-lab";
import type { SensorStatus } from "@/lib/sensor-lab";

/**
 * Laboratorium Sensor HP: goyang, miring, dan getar.
 * Listener sensor tinggal di halaman Codexa, bukan di iframe preview,
 * karena iOS Safari meminta izin gerak lewat gestur pengguna. Sensor
 * hanya aktif setelah pengguna menekan tombol, dan kejadian sensor
 * diteruskan ke preview lewat postToPreview.
 */

const STATUS_TEXT: Record<SensorStatus, string> = {
  idle: "Sensor belum aktif.",
  active: "Sensor aktif. Goyang HP atau miringkan untuk mencoba.",
  unsupported: "HP atau browser ini tidak mendukung sensor gerak.",
  denied:
    "Izin sensor ditolak. Tekan Aktifkan Sensor lagi, lalu izinkan saat diminta.",
};

export default function SensorLab({
  onInsertExample,
  postToPreview,
  notice,
}: {
  /** Sisipkan contoh kode ke posisi kursor editor. */
  onInsertExample: (code: string) => void;
  /** Teruskan kejadian sensor ke iframe preview. */
  postToPreview: (msg: Record<string, unknown>) => void;
  /** Pesan dari parent, misalnya saat file script.js belum ada. */
  notice?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<SensorStatus>("idle");
  const [supported, setSupported] = useState(true);
  const [canVibrate, setCanVibrate] = useState(true);
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [lastShakeAt, setLastShakeAt] = useState<number | null>(null);

  const postRef = useRef(postToPreview);
  useEffect(() => {
    postRef.current = postToPreview;
  });

  const prevMagRef = useRef<number | null>(null);
  const lastShakeRef = useRef<number | null>(null);
  const lastTiltPostRef = useRef(0);
  const lastTiltUiRef = useRef(0);
  const activeRef = useRef(false);
  const handlersRef = useRef<{
    motion: (e: DeviceMotionEvent) => void;
    orientation: (e: DeviceOrientationEvent) => void;
  } | null>(null);

  // Deteksi dukungan sensor setelah mount, supaya HTML server dan
  // hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const support = detectSensorSupport();
    setSupported(support.motion || support.orientation);
    setCanVibrate(supportsVibration());
    if (!support.motion && !support.orientation) {
      setStatus("unsupported");
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const stopSensors = () => {
    const handlers = handlersRef.current;
    if (handlers) {
      window.removeEventListener("devicemotion", handlers.motion);
      window.removeEventListener("deviceorientation", handlers.orientation);
      handlersRef.current = null;
    }
    activeRef.current = false;
    prevMagRef.current = null;
    setStatus("idle");
  };

  // Lepas listener saat panel dilepas dari halaman.
  useEffect(() => {
    return () => {
      const handlers = handlersRef.current;
      if (handlers) {
        window.removeEventListener("devicemotion", handlers.motion);
        window.removeEventListener("deviceorientation", handlers.orientation);
      }
    };
  }, []);

  const startSensors = async () => {
    const support = detectSensorSupport();
    if (!support.motion && !support.orientation) {
      setStatus("unsupported");
      return;
    }
    // iOS Safari: izin gerak harus diminta dari gestur pengguna.
    // Pemanggilan requestPermission ini masih di dalam handler klik.
    // Izin gerak dan izin orientasi diminta terpisah: kalau salah
    // satu ditolak, sensor yang satunya tetap dipasang.
    let motionGranted = support.motion;
    let orientationGranted = support.orientation;
    try {
      const motion = window.DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<string>;
      };
      if (typeof motion.requestPermission === "function") {
        motionGranted = (await motion.requestPermission()) === "granted";
      }
      const orientation = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<string>;
      };
      if (typeof orientation.requestPermission === "function") {
        orientationGranted =
          (await orientation.requestPermission()) === "granted";
      }
    } catch {
      setStatus("denied");
      return;
    }
    if (!motionGranted && !orientationGranted) {
      setStatus("denied");
      return;
    }

    const motionHandler = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity ?? e.acceleration;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) return;
      const mag = accelMagnitude(acc.x, acc.y, acc.z);
      const now = Date.now();
      if (detectShake(mag, prevMagRef.current, now, lastShakeRef.current)) {
        lastShakeRef.current = now;
        setLastShakeAt(now);
        postRef.current({ type: "shake", at: now });
      }
      prevMagRef.current = mag;
    };
    const orientationHandler = (e: DeviceOrientationEvent) => {
      const t = tiltFromOrientation(e.gamma, e.beta);
      const now = Date.now();
      // Batasi pengiriman ke preview supaya iframe tidak kebanjiran.
      if (now - lastTiltPostRef.current >= 100) {
        lastTiltPostRef.current = now;
        postRef.current({
          type: "tilt",
          x: t.x,
          y: t.y,
          gamma: e.gamma ?? 0,
          beta: e.beta ?? 0,
        });
      }
      if (now - lastTiltUiRef.current >= 150) {
        lastTiltUiRef.current = now;
        setTilt(t);
      }
    };
    handlersRef.current = {
      motion: motionHandler,
      orientation: orientationHandler,
    };
    // Pasang hanya listener yang izinnya ada: gerak diizinkan tapi
    // orientasi ditolak tetap bisa goyang, begitu pula sebaliknya.
    if (motionGranted) {
      window.addEventListener("devicemotion", motionHandler);
    }
    if (orientationGranted) {
      window.addEventListener("deviceorientation", orientationHandler);
    }
    activeRef.current = true;
    setStatus("active");
  };

  const shakeTime =
    lastShakeAt === null
      ? "Belum ada goyangan."
      : `Goyangan terakhir ${new Date(lastShakeAt).toLocaleTimeString(
          "id-ID",
          { hour: "2-digit", minute: "2-digit", second: "2-digit" },
        )}.`;

  return (
    <div className="rounded-card border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center justify-between px-4 text-left text-sm font-semibold text-ink"
      >
        <span>Laboratorium Sensor HP</span>
        <span className="text-xs font-medium text-muted" aria-hidden="true">
          {open ? "Tutup" : "Goyang, miring, getar"}
        </span>
      </button>
      {open ? (
        <div className="border-t border-line px-4 py-3">
          <p className="text-xs leading-relaxed text-muted">
            Tulis kode yang bereaksi saat HP digoyang atau dimiringkan,
            memakai objek codexa: codexa.onShake, codexa.onTilt, dan
            codexa.vibrate. Sensor hanya jalan setelah kamu menekan
            tombol di bawah. Baru belajar event? Buka{" "}
            <Link
              href="/learn/js/event"
              className="font-semibold text-accent underline"
            >
              pelajaran Event
            </Link>
            .
          </p>

          <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-ink">
            <span
              aria-hidden="true"
              className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                status === "active"
                  ? "bg-green-500"
                  : status === "unsupported" || status === "denied"
                    ? "bg-red-500"
                    : "bg-amber-500"
              }`}
            />
            <span>{STATUS_TEXT[status]}</span>
          </p>

          {!canVibrate ? (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Getar tidak didukung di perangkat ini (misalnya iPhone),
              tapi goyang dan miring tetap bisa dicoba.
            </p>
          ) : null}

          {notice ? (
            <p className="mt-3 rounded-lg bg-accent-soft px-3 py-2 text-sm font-medium text-accent-ink">
              {notice}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap gap-2">
            {status === "active" ? (
              <button
                type="button"
                onClick={stopSensors}
                className="min-h-11 rounded-lg border border-line px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-soft"
              >
                Matikan Sensor
              </button>
            ) : (
              <button
                type="button"
                onClick={startSensors}
                disabled={!supported}
                className="min-h-11 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-50"
              >
                Aktifkan Sensor
              </button>
            )}
          </div>

          {status === "active" ? (
            <div className="mt-3 rounded-lg border border-line bg-surface-soft p-3">
              <p className="font-mono text-xs leading-relaxed text-ink">
                Miring x: {tilt.x.toFixed(2)} · y: {tilt.y.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-muted">{shakeTime}</p>
              <p className="mt-1 text-xs text-muted">
                Jalankan contoh di bawah, lalu goyang atau miringkan HP.
              </p>
            </div>
          ) : null}

          <div className="mt-3">
            <p className="text-xs font-semibold text-ink">Contoh siap coba</p>
            <ul className="mt-2 space-y-2">
              {SENSOR_EXAMPLES.map((example) => (
                <li
                  key={example.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-line bg-surface-soft p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      {example.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">
                      {example.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInsertExample(example.code)}
                    className="min-h-11 shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
                  >
                    Sisipkan
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
