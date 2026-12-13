"use client";

import { useEffect, useMemo, useState } from "react";
import type { TapExercise } from "@/lib/curriculum";
import {
  isOrderCorrect,
  shuffleBlocks,
  splitBlankParts,
  type ShuffledBlock,
} from "@/lib/tap-exercise";
import { Card } from "@/components/ui";

/**
 * Latihan ringan yang dijawab dengan tap, tanpa mengetik panjang.
 * Dua jenis: susun blok (tap blok sesuai urutan yang benar) dan isi
 * rumpang (tap satu opsi untuk mengisi bagian kosong). Penyelesaian
 * dicatat ke localStorage dengan kunci yang sama polanya seperti
 * latihan editor (codexa-exercise-done-...), dan dilaporkan ke
 * LessonContent lewat onTapDone supaya muncul di daftar penyelesaian.
 */
export default function TapExercise({
  exercise,
  lessonKey,
  onTapDone,
}: {
  exercise: TapExercise;
  lessonKey: string;
  onTapDone?: (done: boolean) => void;
}) {
  const doneKey = `codexa-tapexercise-done-${lessonKey}`;
  const [picked, setPicked] = useState<ShuffledBlock[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [done, setDone] = useState(false);

  // Acak deterministik dari lessonKey, supaya render server dan
  // hydrate pertama sama. Blok di data disimpan dalam urutan benar.
  const shuffled = useMemo(
    () =>
      exercise.kind === "order"
        ? shuffleBlocks(exercise.blocks, lessonKey)
        : [],
    [exercise, lessonKey],
  );

  // Reset saat pelajaran berganti dan muat status tersimpan, supaya
  // HTML server dan hasil hydrate pertama tetap sama. Saat mount
  // hanya status tersimpan yang dilaporkan ke parent; status belum
  // selesai tidak dilaporkan supaya tidak menimpa status selesai
  // yang sudah dicatat parent dari sumber lain.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setPicked([]);
    setSelected(null);
    setResult(null);
    let stored = false;
    try {
      stored = window.localStorage.getItem(doneKey) === "1";
    } catch {
      // Abaikan.
    }
    setDone(stored);
    if (stored) onTapDone?.(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonKey]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const markDone = () => {
    setDone(true);
    try {
      window.localStorage.setItem(doneKey, "1");
    } catch {
      // Abaikan.
    }
    onTapDone?.(true);
  };

  const retry = () => {
    setPicked([]);
    setSelected(null);
    setResult(null);
    setDone(false);
    try {
      window.localStorage.removeItem(doneKey);
    } catch {
      // Abaikan.
    }
    onTapDone?.(false);
  };

  const tapBlock = (block: ShuffledBlock) => {
    if (done || result === "correct") return;
    setResult(null);
    setPicked((prev) =>
      prev.some((p) => p.origIndex === block.origIndex)
        ? prev.filter((p) => p.origIndex !== block.origIndex)
        : [...prev, block],
    );
  };

  const checkOrder = () => {
    if (exercise.kind !== "order") return;
    if (picked.length !== exercise.blocks.length) return;
    if (isOrderCorrect(picked, exercise.blocks.length)) {
      setResult("correct");
      markDone();
    } else {
      setResult("wrong");
    }
  };

  const checkBlank = () => {
    if (exercise.kind !== "blank") return;
    if (selected === null) return;
    if (selected === exercise.answer) {
      setResult("correct");
      markDone();
    } else {
      setResult("wrong");
    }
  };

  const remaining =
    exercise.kind === "order"
      ? shuffled.filter(
          (block) =>
            !picked.some((p) => p.origIndex === block.origIndex),
        )
      : [];

  const blankParts = useMemo(
    () => (exercise.kind === "blank" ? splitBlankParts(exercise.code) : []),
    [exercise],
  );

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-base font-semibold text-ink">Latihan tap</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        Jawab dengan tap, tanpa perlu mengetik.
      </p>
      <p className="mt-3 text-sm font-semibold leading-relaxed text-ink sm:text-base">
        {exercise.prompt}
      </p>

      {exercise.kind === "order" ? (
        <div className="mt-4 flex flex-col gap-4">
          <div>
            <p className="text-xs font-semibold text-muted">Jawabanmu</p>
            <div className="mt-2 flex min-h-11 flex-wrap items-center gap-2 rounded-lg border border-dashed border-line-strong bg-surface-soft px-3 py-2">
              {picked.length === 0 ? (
                <span className="text-sm text-muted">
                  Tap blok di bawah untuk menyusun jawaban.
                </span>
              ) : (
                picked.map((block, i) => (
                  <button
                    key={block.origIndex}
                    type="button"
                    disabled={done}
                    onClick={() => tapBlock(block)}
                    className="min-h-11 rounded-lg border border-accent bg-accent-soft px-3 py-2 font-mono text-[13px] font-medium text-accent-ink transition-colors hover:border-accent-strong disabled:cursor-default"
                    aria-label={`Hapus blok ${block.text} dari jawaban`}
                  >
                    {i + 1}. {block.text}
                  </button>
                ))
              )}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted">Blok yang tersedia</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {remaining.map((block) => (
                <button
                  key={block.origIndex}
                  type="button"
                  disabled={done}
                  onClick={() => tapBlock(block)}
                  className="min-h-11 rounded-lg border border-line bg-surface px-3 py-2 font-mono text-[13px] text-ink transition-colors hover:border-line-strong disabled:cursor-default disabled:opacity-50"
                >
                  {block.text}
                </button>
              ))}
            </div>
          </div>
          {result === "wrong" ? (
            <p className="text-sm font-semibold text-danger">
              Urutannya belum tepat, coba lagi.
            </p>
          ) : null}
          {done ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="rounded-lg bg-accent-soft px-3 py-2 text-sm font-medium text-accent-ink">
                Benar, urutannya tepat.
              </p>
              <button
                type="button"
                onClick={retry}
                className="min-h-11 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
              >
                Ulangi latihan
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={checkOrder}
                disabled={picked.length !== exercise.blocks.length}
                className="min-h-11 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
              >
                Periksa jawaban
              </button>
              {result === "wrong" ? (
                <button
                  type="button"
                  onClick={() => {
                    setPicked([]);
                    setResult(null);
                  }}
                  className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-line-strong"
                >
                  Coba lagi
                </button>
              ) : null}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <div className="overflow-x-auto rounded-lg bg-[#211d33] px-4 py-3.5 font-mono text-[13px] leading-relaxed text-white/85">
            <pre className="whitespace-pre-wrap">
              {blankParts.map((part, i) => (
                <span key={i}>
                  {part}
                  {i < blankParts.length - 1 ? (
                    <span
                      className={`rounded px-1.5 py-0.5 ${
                        done
                          ? "bg-accent text-white"
                          : selected !== null
                            ? "bg-accent-soft text-accent-ink"
                            : "bg-white/15 text-white"
                      }`}
                    >
                      {selected !== null ? exercise.options[selected] : "____"}
                    </span>
                  ) : null}
                </span>
              ))}
            </pre>
          </div>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Pilihan jawaban">
            {exercise.options.map((option, oi) => {
              const isChosen = selected === oi;
              const isAnswer = oi === exercise.answer;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={done}
                  onClick={() => {
                    setSelected(oi);
                    setResult(null);
                  }}
                  aria-pressed={isChosen}
                  className={`min-h-11 rounded-lg border px-3.5 py-2.5 font-mono text-left text-[13px] transition-colors disabled:cursor-default ${
                    result === "correct" && isAnswer
                      ? "border-accent bg-accent-soft font-medium text-accent-ink"
                      : result === "wrong" && isChosen
                        ? "border-danger bg-danger-soft text-danger"
                        : isChosen
                          ? "border-accent bg-accent-soft/50 text-ink"
                          : "border-line bg-surface text-ink-soft hover:border-line-strong"
                  }`}
                >
                  {option}
                  {result === "correct" && isAnswer ? (
                    <span className="ml-2 font-sans text-xs font-semibold">
                      Jawaban benar
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          {result === "wrong" ? (
            <p className="text-sm font-semibold text-danger">
              Belum tepat, coba opsi lain.
            </p>
          ) : null}
          {done ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="rounded-lg bg-accent-soft px-3 py-2 text-sm font-medium text-accent-ink">
                Benar, bagus.
              </p>
              <button
                type="button"
                onClick={retry}
                className="min-h-11 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
              >
                Ulangi latihan
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={checkBlank}
              disabled={selected === null}
              className="min-h-11 self-start rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
            >
              Periksa jawaban
            </button>
          )}
        </div>
      )}
    </Card>
  );
}
