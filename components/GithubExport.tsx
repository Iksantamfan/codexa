"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import {
  GITHUB_API_BASE,
  GITHUB_EXPORT_PREFS_KEY,
  GITHUB_PAGES_NOTE,
  GITHUB_PAGES_STEPS,
  GITHUB_TOKEN_STEPS,
  buildExportFiles,
  commitMessageFor,
  contentsApiUrl,
  encodeContentBase64,
  isEmptyFileContent,
  isValidGithubUsername,
  isValidRepoName,
  looksLikeGithubToken,
  pagesUrl,
  parseGithubError,
  projectNameFromFiles,
  repoApiUrl,
  repoUrl,
} from "@/lib/github-export";
import type { GithubExportPrefs } from "@/lib/github-export";
import type { WorkspaceFile } from "@/lib/workspace";

/**
 * Ekspor ke GitHub: kirim file workspace ke repo GitHub pengguna
 * sendiri lewat GitHub API, langsung dari browser.
 *
 * Token GitHub hanya dipakai di memori browser untuk ekspor ini dan
 * tidak pernah disimpan di mana pun. Yang disimpan di localStorage
 * hanya nama pengguna, nama repo, dan nama proyek.
 */

type ExportDone = {
  owner: string;
  repo: string;
  failed: string[];
  skipped: string[];
  total: number;
};

export default function GithubExport({ files }: { files: WorkspaceFile[] }) {
  const [open, setOpen] = useState(false);
  const [showTokenGuide, setShowTokenGuide] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [projectName, setProjectName] = useState(() =>
    projectNameFromFiles(files),
  );
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [createIfMissing, setCreateIfMissing] = useState(true);
  const [token, setToken] = useState("");
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<ExportDone | null>(null);
  const [copyNote, setCopyNote] = useState<string | null>(null);
  // Dipakai untuk membatalkan fetch dan menahan setState setelah
  // komponen dilepas di tengah ekspor.
  const mountedRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  // Muat preferensi (bukan token) setelah mount supaya HTML server
  // dan hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(GITHUB_EXPORT_PREFS_KEY);
      if (!raw) return;
      const prefs = JSON.parse(raw) as Partial<GithubExportPrefs>;
      if (typeof prefs.owner === "string") setOwner(prefs.owner);
      if (typeof prefs.repo === "string") setRepo(prefs.repo);
      if (typeof prefs.createIfMissing === "boolean") {
        setCreateIfMissing(prefs.createIfMissing);
      }
      if (typeof prefs.projectName === "string" && prefs.projectName.trim()) {
        setProjectName(prefs.projectName);
      }
    } catch {
      // Preferensi rusak, pakai nilai baku saja.
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const plan = useMemo(
    () => buildExportFiles(files, projectName.trim() || "Proyek Codexa"),
    [files, projectName],
  );

  const copyLink = async (text: string) => {
    const ok = await copyText(text);
    setCopyNote(
      ok ? "Tautan disalin." : "Gagal menyalin. Salin manual dari tautan di atas.",
    );
  };

  const runExport = async () => {
    const cleanOwner = owner.trim();
    const cleanRepo = repo.trim();
    const cleanToken = token.trim();
    const cleanProject = projectName.trim() || "Proyek Codexa";
    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;
    // Jangan ubah state setelah komponen dilepas di tengah ekspor.
    const safeError = (msg: string | null) => {
      if (mountedRef.current) setError(msg);
    };
    const safeDone = (d: ExportDone) => {
      if (mountedRef.current) setDone(d);
    };
    const safeProgress = (d: { done: number; total: number }) => {
      if (mountedRef.current) setProgress(d);
    };
    if (!isValidGithubUsername(cleanOwner)) {
      safeError(
        "Nama pengguna GitHub tidak valid. Pakai nama akun GitHub kamu, huruf dan angka, boleh ada strip di tengah.",
      );
      return;
    }
    if (!isValidRepoName(cleanRepo)) {
      safeError(
        "Nama repo tidak valid. Pakai huruf, angka, titik, strip, atau garis bawah, maksimal 100 karakter.",
      );
      return;
    }
    if (!looksLikeGithubToken(cleanToken)) {
      safeError(
        "Token tidak kelihatan seperti token GitHub. Token biasanya diawali ghp_ atau github_pat_. Ikuti panduan cara membuat token di bawah.",
      );
      return;
    }
    if (files.length === 0) {
      safeError("Belum ada file untuk diekspor.");
      return;
    }
    safeError(null);
    setDone(null);
    setCopyNote(null);
    setExporting(true);
    setProgress({ done: 0, total: plan.length });
    try {
      window.localStorage.setItem(
        GITHUB_EXPORT_PREFS_KEY,
        JSON.stringify({
          owner: cleanOwner,
          repo: cleanRepo,
          createIfMissing,
          projectName: cleanProject,
        } satisfies GithubExportPrefs),
      );
    } catch {
      // Preferensi tidak tersimpan, ekspor tetap jalan.
    }
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${cleanToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
    };
    try {
      // 1. Cek repo tujuan, dan buat dulu kalau belum ada.
      let repoRes = await fetch(repoApiUrl(cleanOwner, cleanRepo), {
        headers,
        signal,
      });
      if (repoRes.status === 401) {
        safeError(parseGithubError(401, ""));
        return;
      }
      if (repoRes.ok) {
        try {
          const info = (await repoRes.json()) as {
            permissions?: { push?: boolean };
          };
          if (info.permissions && info.permissions.push === false) {
            safeError(
              "Token ini hanya bisa membaca repo itu, tidak bisa menulis. Pakai token pemilik repo atau minta akses tulis.",
            );
            return;
          }
        } catch {
          // Info repo tidak bisa dibaca, lanjut saja, PUT akan memberi tahu kalau gagal.
        }
      } else if (repoRes.status === 404) {
        if (!createIfMissing) {
          safeError(parseGithubError(404, ""));
          return;
        }
        const createRes = await fetch(`${GITHUB_API_BASE}/user/repos`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({
            name: cleanRepo,
            // Repo baru dibuat privat secara default: repo publik
            // tanpa sadar bisa membocorkan kode dan nama pengguna.
            private: true,
            description: "Dibuat dengan Codexa",
          }),
        });
        if (createRes.status === 422) {
          // Nama sudah dipakai, cek lagi siapa tahu repo-nya bisa diakses.
          repoRes = await fetch(repoApiUrl(cleanOwner, cleanRepo), {
            headers,
            signal,
          });
          if (!repoRes.ok) {
            safeError(
              "Repo dengan nama itu sudah ada tapi tidak bisa diakses. Cek nama pengguna dan izin token.",
            );
            return;
          }
        } else if (!createRes.ok) {
          const body = await createRes.text().catch(() => "");
          safeError(parseGithubError(createRes.status, body));
          return;
        }
      } else {
        const body = await repoRes.text().catch(() => "");
        safeError(parseGithubError(repoRes.status, body));
        return;
      }

      // 2. Kirim tiap file lewat Contents API.
      const failed: string[] = [];
      const skipped: string[] = [];
      for (let i = 0; i < plan.length; i++) {
        const item = plan[i];
        safeProgress({ done: i, total: plan.length });
        if (isEmptyFileContent(item.content)) {
          skipped.push(item.path);
          continue;
        }
        try {
          const url = contentsApiUrl(cleanOwner, cleanRepo, item.path);
          let sha: string | undefined;
          const getRes = await fetch(url, { headers, signal });
          if (getRes.ok) {
            const existing = (await getRes.json()) as { sha?: string };
            if (typeof existing.sha === "string") sha = existing.sha;
          } else if (getRes.status !== 404) {
            const body = await getRes.text().catch(() => "");
            failed.push(
              `${item.path} (${parseGithubError(getRes.status, body)})`,
            );
            continue;
          }
          const putRes = await fetch(url, {
            method: "PUT",
            headers: { ...headers, "Content-Type": "application/json" },
            signal,
            body: JSON.stringify({
              message: commitMessageFor(item.path),
              content: encodeContentBase64(item.content),
              ...(sha ? { sha } : {}),
            }),
          });
          if (!putRes.ok) {
            const body = await putRes.text().catch(() => "");
            failed.push(
              `${item.path} (${parseGithubError(putRes.status, body)})`,
            );
          }
        } catch {
          failed.push(
            `${item.path} (Tidak bisa terhubung ke GitHub saat mengirim file ini.)`,
          );
        }
      }
      safeProgress({ done: plan.length, total: plan.length });
      safeDone({
        owner: cleanOwner,
        repo: cleanRepo,
        failed,
        skipped,
        total: plan.length,
      });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      safeError(
        "Tidak bisa terhubung ke GitHub. Cek koneksi internet, lalu coba lagi.",
      );
    } finally {
      // Token tidak boleh tertinggal di state setelah ekspor selesai
      // maupun gagal, supaya tidak bisa dipakai ulang dari layar.
      setToken("");
      if (mountedRef.current) setExporting(false);
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  const inputClass =
    "min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm outline-none focus:border-accent";

  return (
    <section className="rounded-card border border-line bg-surface">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Ekspor ke GitHub</h2>
          <p className="text-xs leading-relaxed text-muted">
            Kirim file workspace ke repo GitHub kamu sendiri.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="min-h-9 shrink-0 rounded-md px-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
        >
          {open ? "Tutup" : "Buka"}
        </button>
      </div>
      {open ? (
        <div className="border-t border-line px-3 py-3 sm:px-4">
          <p className="text-xs leading-relaxed text-muted">
            Token GitHub hanya dipakai di browser ini untuk ekspor ini. Codexa
            tidak menyimpan token kamu di mana pun. Jangan pernah memakai kata
            sandi GitHub di sini, pakai token.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="github-nama-proyek"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Nama proyek
              </label>
              <input
                id="github-nama-proyek"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Proyek Codexa"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className={inputClass}
              />
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Dipakai untuk judul README.md.
              </p>
            </div>
            <div>
              <label
                htmlFor="github-nama-pengguna"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Nama pengguna GitHub
              </label>
              <input
                id="github-nama-pengguna"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="contoh: iksanmaulana"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="github-nama-repo"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Nama repo tujuan
              </label>
              <input
                id="github-nama-repo"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                placeholder="contoh: proyek-pertama"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="github-token"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Token GitHub
              </label>
              <div className="flex gap-2">
                <input
                  id="github-token"
                  type={showToken ? "text" : "password"}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="ghp_..."
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  autoComplete="off"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => setShowToken((v) => !v)}
                  className="min-h-11 shrink-0 rounded-lg border border-line px-3 text-xs font-medium text-ink-soft"
                >
                  {showToken ? "Sembunyi" : "Lihat"}
                </button>
              </div>
            </div>
          </div>

          <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-2 text-xs leading-relaxed text-ink">
            <input
              type="checkbox"
              checked={createIfMissing}
              onChange={(e) => setCreateIfMissing(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#0091ff]"
            />
            <span>
              Buat repo baru kalau belum ada. Repo dibuat privat atas nama akun
              pemilik token.
            </span>
          </label>

          <div className="mt-2">
            <button
              type="button"
              onClick={() => setShowTokenGuide((v) => !v)}
              aria-expanded={showTokenGuide}
              className="min-h-9 rounded-md px-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
            >
              {showTokenGuide
                ? "Sembunyikan cara membuat token"
                : "Cara membuat token"}
            </button>
            {showTokenGuide ? (
              <ol className="mt-2 list-decimal space-y-1 rounded-lg bg-surface-soft px-5 py-3 text-xs leading-relaxed text-ink-soft">
                {GITHUB_TOKEN_STEPS.map((step) => (
                  <li key={step}>{step}</li>
                ))}
                <li>
                  Token classic butuh izin repo. Token fine-grained butuh izin
                  Contents baca dan tulis untuk repo ini.
                </li>
              </ol>
            ) : null}
          </div>

          <div className="mt-3 rounded-lg bg-surface-soft px-3 py-2">
            <p className="text-xs font-semibold text-ink">
              File yang akan dikirim ({plan.length}):
            </p>
            <p className="mt-1 font-mono text-xs leading-relaxed text-ink-soft">
              {plan
                .map((f) => (f.isReadme ? `${f.path} (dibuat otomatis)` : f.path))
                .join(", ")}
            </p>
          </div>

          <button
            type="button"
            onClick={runExport}
            disabled={exporting || files.length === 0}
            className="mt-3 min-h-11 w-full rounded-lg bg-accent px-4 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto"
          >
            {exporting ? "Mengirim ke GitHub..." : "Ekspor ke GitHub"}
          </button>
          {progress && exporting ? (
            <p className="mt-2 text-xs text-muted" role="status">
              Mengirim file {progress.done + 1} dari {progress.total}...
            </p>
          ) : null}

          {error ? (
            <p className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-xs leading-relaxed font-medium text-danger">
              {error}
            </p>
          ) : null}

          {done ? (
            <div className="mt-3 rounded-lg border border-line bg-surface-soft px-3 py-3">
              {done.failed.length >= done.total ? (
                <p className="text-sm font-semibold text-danger">
                  Ekspor belum berhasil. Semua file gagal dikirim.
                </p>
              ) : (
                <p className="text-sm font-semibold text-ink">
                  Berhasil diekspor ke GitHub.
                </p>
              )}
              {done.failed.length < done.total ? (
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                  Repo kamu:{" "}
                  <a
                    href={repoUrl(done.owner, done.repo)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-accent underline"
                  >
                    github.com/{done.owner}/{done.repo}
                  </a>
                </p>
              ) : null}
              {done.failed.length > 0 ? (
                <div className="mt-2">
                  <p className="text-xs font-semibold text-danger">
                    File yang gagal dikirim:
                  </p>
                  <ul className="mt-1 list-disc space-y-1 px-4 text-xs leading-relaxed text-danger">
                    {done.failed.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {done.skipped.length > 0 ? (
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  File kosong tidak ikut dikirim: {done.skipped.join(", ")}.
                  GitHub menolak file tanpa isi.
                </p>
              ) : null}
              {done.failed.length < done.total ? (
                <div className="mt-3 border-t border-line pt-3">
                  <p className="text-xs font-semibold text-ink">
                    Supaya proyekmu bisa dibuka lewat GitHub Pages:
                  </p>
                  <ol className="mt-2 list-decimal space-y-1 px-4 text-xs leading-relaxed text-ink-soft">
                    {GITHUB_PAGES_STEPS.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {GITHUB_PAGES_NOTE}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <a
                      href={pagesUrl(done.owner, done.repo)}
                      target="_blank"
                      rel="noreferrer"
                      className="break-all font-mono text-xs font-semibold text-accent underline"
                    >
                      {pagesUrl(done.owner, done.repo)}
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        void copyLink(pagesUrl(done.owner, done.repo))
                      }
                      className="min-h-9 shrink-0 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink-soft"
                    >
                      Salin tautan
                    </button>
                  </div>
                  {copyNote ? (
                    <p className="mt-1 text-xs text-muted">{copyNote}</p>
                  ) : null}
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setDone(null);
                  setProgress(null);
                }}
                className="mt-3 min-h-9 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink-soft"
              >
                Ekspor lagi
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
