"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import CodeBlock from "@/components/CodeBlock";
import { Badge, Card, EmptyState } from "@/components/ui";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  DICTIONARY_ENTRIES,
  categoryCounts,
  filterEntries,
  type DictionaryCategory,
} from "@/lib/dictionary";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      return true;
    } catch {
      return false;
    }
  }
}

type CategoryFilter = DictionaryCategory | "semua";

export default function DictionaryContent() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("semua");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openPreview, setOpenPreview] = useState<Record<string, boolean>>({});

  const counts = useMemo(() => categoryCounts(), []);
  const results = useMemo(
    () => filterEntries(query, category),
    [query, category],
  );

  const onCopy = async (id: string, text: string) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Kamus Sintaks
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Semua sintaks HTML, CSS, dan JavaScript yang dipakai di 31 pelajaran
          Codexa, dijelaskan dengan Bahasa Indonesia yang sederhana. Ketuk
          contoh untuk menyalin, atau lihat langsung hasilnya.
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <label htmlFor="kamus-cari" className="sr-only">
          Cari sintaks
        </label>
        <input
          id="kamus-cari"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari sintaks, contoh: flexbox, array, warna"
          className="min-h-11 w-full rounded-[10px] border border-line-strong bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
          <button
            type="button"
            onClick={() => setCategory("semua")}
            aria-pressed={category === "semua"}
            className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-colors ${
              category === "semua"
                ? "bg-accent text-white"
                : "border border-line-strong bg-surface text-ink-soft hover:bg-surface-soft"
            }`}
          >
            Semua ({DICTIONARY_ENTRIES.length})
          </button>
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-colors ${
                category === cat
                  ? "bg-accent text-white"
                  : "border border-line-strong bg-surface text-ink-soft hover:bg-surface-soft"
              }`}
            >
              {CATEGORY_LABELS[cat]} ({counts[cat]})
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted" aria-live="polite">
        {results.length} entri
        {query ? ` cocok dengan "${query.trim()}"` : ""}
        {category !== "semua" ? ` di ${CATEGORY_LABELS[category]}` : ""}.
      </p>

      {results.length === 0 ? (
        <EmptyState
          title="Tidak ada entri yang cocok"
          description={`Tidak ada sintaks yang mengandung "${query.trim()}". Coba kata lain, misalnya "flexbox" atau "array".`}
        >
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("semua");
            }}
            className="min-h-11 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            Lihat semua entri
          </button>
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-4">
          {results.map((entry) => (
            <li key={entry.id}>
              <Card className="overflow-hidden">
                <div className="flex flex-col gap-4 px-5 py-5 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="font-mono text-base font-bold text-ink sm:text-lg">
                      {entry.term}
                    </h2>
                    <Badge tone="accent">{CATEGORY_LABELS[entry.category]}</Badge>
                  </div>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    {entry.explanation}
                  </p>
                  <CodeBlock
                    language={entry.exampleLanguage}
                    code={entry.example}
                    filename={entry.term}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onCopy(entry.id, entry.example)}
                      className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
                    >
                      {copiedId === entry.id ? "Disalin" : "Salin contoh"}
                    </button>
                    {entry.previewHtml ? (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenPreview((current) => ({
                            ...current,
                            [entry.id]: !current[entry.id],
                          }))
                        }
                        aria-expanded={Boolean(openPreview[entry.id])}
                        className="inline-flex min-h-11 items-center rounded-[10px] border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft"
                      >
                        {openPreview[entry.id]
                          ? "Sembunyikan hasil"
                          : "Lihat hasil"}
                      </button>
                    ) : null}
                    <Link
                      href={`/learn/${entry.lessonPath}/${entry.lessonId}`}
                      className="inline-flex min-h-11 items-center rounded-[10px] px-3 py-2 text-sm font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
                    >
                      Pelajari di: {entry.lessonTitle}
                    </Link>
                  </div>
                  {entry.previewHtml && openPreview[entry.id] ? (
                    <iframe
                      title={`Hasil contoh ${entry.term}`}
                      sandbox=""
                      srcDoc={entry.previewHtml}
                      className="h-44 w-full rounded-xl border border-line bg-white"
                    />
                  ) : null}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
