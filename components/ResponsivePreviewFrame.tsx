"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  previewFrameHeight,
  previewPreset,
  previewScale,
} from "@/lib/responsive-preview";
import type { PreviewSizeId } from "@/lib/responsive-preview";

/**
 * Bingkai preview yang diskalakan ke lebar perangkat yang dipilih.
 * Mengukur ukuran wadahnya sendiri, lalu merender anak di dalam frame
 * selebar perangkat dan memperkecilnya dengan transform scale supaya
 * tetap terlihat utuh. Mengganti ukuran tidak memuat ulang iframe,
 * karena hanya gaya CSS yang berubah, srcDoc tetap sama.
 */
export default function ResponsivePreviewFrame({
  size,
  className = "",
  children,
}: {
  size: PreviewSizeId;
  className?: string;
  children: ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    // Ukur content-box (clientWidth termasuk padding), dan throttle
    // lewat requestAnimationFrame supaya resize beruntun tidak
    // memicu setState tiap frame.
    let raf = 0;
    const update = () => {
      raf = 0;
      const style = window.getComputedStyle(el);
      const padX =
        parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const padY =
        parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const next = {
        width: Math.max(0, el.clientWidth - padX),
        height: Math.max(0, el.clientHeight - padY),
      };
      setBox((prev) =>
        prev.width === next.width && prev.height === next.height
          ? prev
          : next,
      );
    };
    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };
    update();
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const preset = previewPreset(size);
  const scale = previewScale(box.width, preset.width);
  const innerHeight =
    box.height > 0 ? previewFrameHeight(box.height, scale) : undefined;

  return (
    <div
      ref={boxRef}
      className={`flex justify-center overflow-hidden ${className}`}
    >
      <div
        className="relative shrink-0"
        style={{
          // preset.width number (px) atau null (lebar penuh): selalu
          // dinormalisasi ke string supaya tidak tercampur.
          width: preset.width === null ? "100%" : `${preset.width}px`,
          height: innerHeight,
          transform: scale < 1 ? `scale(${scale})` : undefined,
          // "top center" sengaja dipertahankan: origin tengah
          // menjaga konten tetap di tengah wadah saat diperkecil,
          // sementara "top" menjaga posisi vertikalnya.
          transformOrigin: "top center",
        }}
      >
        {children}
      </div>
    </div>
  );
}
