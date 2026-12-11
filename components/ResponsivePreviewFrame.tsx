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
    const update = () => {
      const next = { width: el.clientWidth, height: el.clientHeight };
      setBox((prev) =>
        prev.width === next.width && prev.height === next.height
          ? prev
          : next,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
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
          width: preset.width === null ? "100%" : preset.width,
          height: innerHeight,
          transform: scale < 1 ? `scale(${scale})` : undefined,
          transformOrigin: "top center",
        }}
      >
        {children}
      </div>
    </div>
  );
}
