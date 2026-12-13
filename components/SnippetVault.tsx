"use client";

import { useEffect, useRef, useState } from "react";
import { useTimedNotice } from "@/lib/useTimedNotice";
import {
  CATEGORY_LABEL,
  MAX_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  addSnippet,
  deleteSnippet,
  filterSnippets,
  loadSnippets,
  mergeSnippets,
  renameSnippet,
  saveSnippets,
  suggestName,
} from "@/lib/snippets";
import type { Snippet, SnippetCategory } from "@/lib/snippets";
import {
  deleteRemoteSnippet,
  getSnippetUserId,
  loadRemoteSnippets,
  upsertRemoteSnippet,
} from "@/lib/snippet-sync";

/**
 * Brankas Snippet Pribadi: simpan potongan kode (nama + kategori +
 * catatan), cari, dan sisipkan ke posisi kursor dengan satu ketukan.
 * Dipakai di editor latihan (CodeRunner, varian terang) dan editor
 * workspace (CodeMirrorEditor, varian gelap). Penyimpanan utama
 * localStorage, sinkron Supabase kalau sudah masuk.
 */

const FILTERS: { id: SnippetCategory | "semua"; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "javascript", label: "JavaScript" },
];

export default function SnippetVault({
  language,
  getCodeToSave,
  onInsert,
  variant = "light",
}: {
  /** Kategori default saat menyimpan snippet baru. */
  language: SnippetCategory;
  /** Kode yang disimpan: teks yang dipilih kalau ada, kalau tidak seluruh isi editor. */
  getCodeToSave: () => { code: string; language: SnippetCategory };
  /** Sisipkan kode snippet ke posisi kursor editor. */
  onInsert: (code: string) => void;
  /** "light" untuk halaman terang, "dark" untuk area editor workspace. */
  variant?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  // undefined = belum dicek, null = tamu (belum masuk).
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const userIdRef = useRef<string | null>(null);
  const [query, setQuery] = useState("");
  const [filterCat, setFilterCat] = useState<SnippetCategory | "semua">(
    "semua",
  );
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveCode, setSaveCode] = useState("");
  const [saveName, setSaveName] = useState("");
  const [saveCategory, setSaveCategory] = useState<SnippetCategory>(language);
  const [saveNote, setSaveNote] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { notice, showNotice } = useTimedNotice();

  const dark = variant === "dark";
  const s = {
    container: dark
      ? "border-b border-white/10 bg-[#211d33]"
      : "rounded-card border border-line bg-surface",
    headerText: dark ? "text-white" : "text-ink",
    headerHint: dark ? "text-white/60" : "text-muted",
    bodyText: dark ? "text-white/60" : "text-muted",
    input: dark
      ? "border-white/15 bg-white/5 text-white placeholder:text-white/40"
      : "border-line-strong bg-surface text-ink placeholder:text-muted",
    chip: dark
      ? "border-white/15 text-white/75 hover:bg-white/10"
      : "border-line text-ink-soft hover:bg-surface-soft",
    chipActive: "border-accent bg-accent text-white",
    item: dark
      ? "border-white/10 bg-white/5"
      : "border-line bg-surface-soft",
    itemText: dark ? "text-white" : "text-ink",
    itemMuted: dark ? "text-white/60" : "text-muted",
    codeBox: dark
      ? "bg-black/30 text-white/75"
      : "bg-surface text-ink-soft",
    danger: dark ? "text-red-300" : "text-danger",
  };

  // Muat snippet: lokal dulu, lalu gabung dengan remote kalau masuk.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const local = loadSnippets();
    setSnippets(local);
    let cancelled = false;
    void getSnippetUserId().then((uid) => {
      if (cancelled) return;
      userIdRef.current = uid;
      setUserId(uid);
      if (!uid) return;
      void loadRemoteSnippets(uid).then(async (remote) => {
        if (cancelled || remote === null) return;
        const merged = mergeSnippets(local, remote);
        saveSnippets(merged);
        setSnippets(merged);
        // Dorong snippet lokal yang belum ada di remote.
        const remoteIds = new Set(remote.map((r) => r.id));
        let pushFailed = false;
        for (const item of merged) {
          if (!remoteIds.has(item.id)) {
            const ok = await upsertRemoteSnippet(uid, item);
            if (!ok) pushFailed = true;
          }
        }
        if (pushFailed && !cancelled) {
          showNotice(
            "Sebagian snippet belum tersinkron ke akun, tersimpan di perangkat ini dulu.",
          );
        }
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const persistLocal = (next: Snippet[]) => {
    saveSnippets(next);
    setSnippets(next);
  };

  const openSaveForm = () => {
    const src = getCodeToSave();
    if (src.code.trim().length === 0) {
      showNotice("Kode masih kosong, tulis dulu sebelum disimpan.");
      return;
    }
    setSaveCode(src.code);
    setSaveName(suggestName(snippets));
    setSaveCategory(src.language);
    setSaveNote("");
    setSaveError(null);
    setSaveOpen(true);
  };

  const submitSave = () => {
    const res = addSnippet(snippets, {
      name: saveName,
      category: saveCategory,
      code: saveCode,
      note: saveNote,
    });
    if ("error" in res) {
      setSaveError(res.error);
      return;
    }
    persistLocal(res.list);
    const uid = userIdRef.current;
    if (uid) {
      void upsertRemoteSnippet(uid, res.snippet).then((ok) => {
        showNotice(
          ok
            ? `Snippet "${res.snippet.name}" tersimpan.`
            : `Snippet "${res.snippet.name}" tersimpan di perangkat ini saja, sinkron ke akun gagal.`,
        );
      });
    } else {
      showNotice(`Snippet "${res.snippet.name}" tersimpan.`);
    }
    setSaveOpen(false);
  };

  const submitRename = (id: string) => {
    const res = renameSnippet(snippets, id, renameValue);
    if ("error" in res) {
      setRenameError(res.error);
      return;
    }
    persistLocal(res.list);
    const uid = userIdRef.current;
    const changed = res.list.find((x) => x.id === id);
    if (uid && changed) {
      void upsertRemoteSnippet(uid, changed).then((ok) => {
        showNotice(
          ok
            ? "Nama snippet diubah."
            : "Nama diubah di perangkat ini saja, sinkron ke akun gagal.",
        );
      });
    } else {
      showNotice("Nama snippet diubah.");
    }
    setRenamingId(null);
    setRenameError(null);
  };

  const confirmDelete = (id: string) => {
    const target = snippets.find((x) => x.id === id);
    persistLocal(deleteSnippet(snippets, id));
    const uid = userIdRef.current;
    if (uid) void deleteRemoteSnippet(uid, id);
    setDeletingId(null);
    showNotice(
      target ? `Snippet "${target.name}" dihapus.` : "Snippet dihapus.",
    );
  };

  const visible = filterSnippets(snippets, query, filterCat);

  return (
    <div className={s.container}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`flex min-h-11 w-full items-center justify-between px-4 text-left text-sm font-semibold ${s.headerText}`}
      >
        <span>
          Brankas Snippet
          {snippets.length > 0 ? (
            <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent-ink">
              {snippets.length} snippet
            </span>
          ) : null}
        </span>
        <span className={`text-xs font-medium ${s.headerHint}`} aria-hidden="true">
          {open ? "Tutup" : "Simpan dan sisipkan"}
        </span>
      </button>
      {open ? (
        <div className={`border-t px-4 py-3 ${dark ? "border-white/10" : "border-line"}`}>
          <p className={`text-xs leading-relaxed ${s.bodyText}`}>
            Simpan potongan kode yang sering kamu pakai, lalu sisipkan lagi
            ke editor dengan satu ketukan. Kalau ada teks yang dipilih,
            teks itu yang disimpan, kalau tidak, seluruh isi editor.
          </p>
          {userId === null ? (
            <p className={`mt-2 text-xs leading-relaxed ${s.bodyText}`}>
              Kamu belum masuk, snippet tersimpan di perangkat ini saja.
              Masuk untuk menyimpan snippet di semua perangkat.
            </p>
          ) : null}
          {notice ? (
            <p className="mt-3 rounded-lg bg-accent-soft px-3 py-2 text-sm font-medium text-accent-ink">
              {notice}
            </p>
          ) : null}

          {!saveOpen ? (
            <button
              type="button"
              onClick={openSaveForm}
              className="mt-3 min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Simpan kode ini ke brankas
            </button>
          ) : (
            <div className={`mt-3 rounded-lg border p-3 ${dark ? "border-white/15 bg-white/5" : "border-line bg-surface-soft"}`}>
              <p className={`text-xs font-semibold ${s.headerText}`}>
                Simpan snippet baru
              </p>
              <pre
                className={`mt-2 max-h-20 overflow-auto whitespace-pre-wrap break-words rounded-md px-2 py-1.5 font-mono text-xs ${s.codeBox}`}
              >
                {saveCode.length > 300
                  ? `${saveCode.slice(0, 300)}... (${saveCode.length} karakter)`
                  : saveCode}
              </pre>
              <label htmlFor="snippet-nama" className="sr-only">
                Nama snippet
              </label>
              <input
                id="snippet-nama"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                maxLength={MAX_NAME_LENGTH}
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="Nama snippet"
                className={`mt-2 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-accent ${s.input}`}
              />
              <div className="mt-2 flex gap-2">
                <label htmlFor="snippet-kategori" className="sr-only">
                  Kategori snippet
                </label>
                <select
                  id="snippet-kategori"
                  value={saveCategory}
                  onChange={(e) =>
                    setSaveCategory(e.target.value as SnippetCategory)
                  }
                  className={`min-h-11 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-accent ${s.input}`}
                >
                  {(Object.keys(CATEGORY_LABEL) as SnippetCategory[]).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABEL[cat]}
                      </option>
                    ),
                  )}
                </select>
                <label htmlFor="snippet-catatan" className="sr-only">
                  Catatan singkat (opsional)
                </label>
                <input
                  id="snippet-catatan"
                  value={saveNote}
                  onChange={(e) => setSaveNote(e.target.value)}
                  maxLength={MAX_NOTE_LENGTH}
                  placeholder="Catatan (opsional)"
                  className={`min-h-11 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-accent ${s.input}`}
                />
              </div>
              {saveError ? (
                <p className={`mt-2 text-xs font-medium ${s.danger}`}>
                  {saveError}
                </p>
              ) : null}
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={submitSave}
                  className="min-h-11 flex-1 rounded-lg bg-accent px-3 text-xs font-semibold text-white"
                >
                  Simpan snippet
                </button>
                <button
                  type="button"
                  onClick={() => setSaveOpen(false)}
                  className={`min-h-11 rounded-lg border px-3 text-xs font-medium ${s.chip}`}
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          <div className="mt-4">
            <label htmlFor="snippet-cari" className="sr-only">
              Cari snippet
            </label>
            <input
              id="snippet-cari"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Cari nama, catatan, atau isi kode"
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-accent ${s.input}`}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterCat(f.id)}
                  aria-pressed={filterCat === f.id}
                  className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                    filterCat === f.id ? s.chipActive : s.chip
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p
              className={`mt-3 rounded-lg px-3 py-2.5 text-sm ${dark ? "bg-white/5 text-white/60" : "bg-surface-soft text-muted"}`}
            >
              {snippets.length === 0
                ? "Brankas masih kosong. Simpan potongan kode pertamamu dari editor di atas."
                : "Tidak ada snippet yang cocok dengan pencarian."}
            </p>
          ) : (
            <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto">
              {visible.map((item) => (
                <li
                  key={item.id}
                  className={`rounded-lg border px-3 py-2.5 ${s.item}`}
                >
                  {renamingId === item.id ? (
                    <div>
                      <label htmlFor={`rename-${item.id}`} className="sr-only">
                        Nama baru untuk {item.name}
                      </label>
                      <input
                        id={`rename-${item.id}`}
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") submitRename(item.id);
                          if (e.key === "Escape") setRenamingId(null);
                        }}
                        maxLength={MAX_NAME_LENGTH}
                        autoCapitalize="off"
                        autoCorrect="off"
                        spellCheck={false}
                        className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-accent ${s.input}`}
                      />
                      {renameError ? (
                        <p className={`mt-1.5 text-xs font-medium ${s.danger}`}>
                          {renameError}
                        </p>
                      ) : null}
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => submitRename(item.id)}
                          className="min-h-9 flex-1 rounded-lg bg-accent px-3 text-xs font-semibold text-white"
                        >
                          Simpan nama
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingId(null)}
                          className={`min-h-9 rounded-lg border px-3 text-xs font-medium ${s.chip}`}
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={`min-w-0 flex-1 truncate text-sm font-semibold ${s.itemText}`}>
                          {item.name}
                        </p>
                        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent-ink">
                          {CATEGORY_LABEL[item.category]}
                        </span>
                      </div>
                      {item.note ? (
                        <p className={`mt-1 text-xs leading-relaxed ${s.itemMuted}`}>
                          {item.note}
                        </p>
                      ) : null}
                      <pre
                        className={`mt-2 max-h-24 overflow-auto whitespace-pre-wrap break-words rounded-md px-2 py-1.5 font-mono text-xs ${s.codeBox}`}
                      >
                        {item.code}
                      </pre>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onInsert(item.code);
                            showNotice(`Snippet "${item.name}" disisipkan.`);
                          }}
                          className="min-h-11 rounded-lg bg-accent px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
                        >
                          Sisipkan
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(item.id);
                            setRenameValue(item.name);
                            setRenameError(null);
                            setDeletingId(null);
                          }}
                          className={`min-h-11 rounded-lg border px-3 py-1.5 text-xs font-medium ${s.chip}`}
                        >
                          Ubah nama
                        </button>
                        {deletingId === item.id ? (
                          <span className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => confirmDelete(item.id)}
                              className="min-h-11 rounded-lg bg-danger px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              Ya, hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(null)}
                              className={`min-h-11 rounded-lg border px-3 py-1.5 text-xs font-medium ${s.chip}`}
                            >
                              Batal
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setDeletingId(item.id);
                              setRenamingId(null);
                            }}
                            className={`min-h-11 rounded-lg border px-3 py-1.5 text-xs font-medium ${s.chip}`}
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
