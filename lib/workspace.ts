/**
 * Model file workspace Codexa (Fase 3).
 * File disimpan dulu di localStorage, lalu disinkronkan ke tabel
 * Supabase `user_files` kalau pengguna sudah masuk.
 */

import { friendlyErrorRuntimeScript } from "./friendly-errors";
import { highlightScript } from "./dom-visualizer";
import { SENSOR_BRIDGE_TAG } from "./sensor-lab";

export type WorkspaceLanguage = "html" | "css" | "javascript";

export type WorkspaceFile = {
  id: string;
  name: string;
  language: WorkspaceLanguage;
  content: string;
  updatedAt: number;
};

export const WORKSPACE_STORAGE_KEY = "codexa-workspace-files-v1";

export const LANGUAGE_LABEL: Record<WorkspaceLanguage, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

export function languageFromName(name: string): WorkspaceLanguage | null {
  const lower = name.toLowerCase();
  if (lower.endsWith(".html")) return "html";
  if (lower.endsWith(".css")) return "css";
  if (lower.endsWith(".js")) return "javascript";
  return null;
}

export function isValidFileName(name: string): boolean {
  return (
    /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name) && languageFromName(name) !== null
  );
}

export function newFileId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `file-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  }
}

export function starterFiles(): WorkspaceFile[] {
  const now = Date.now();
  return [
    {
      id: newFileId(),
      name: "index.html",
      language: "html",
      content: `<h1>Halo, Codexa!</h1>
<p>Ubah teks ini, lalu lihat preview di sebelah kanan berubah.</p>
<button id="tombol">Klik aku</button>
`,
      updatedAt: now,
    },
    {
      id: newFileId(),
      name: "style.css",
      language: "css",
      content: `body {
  font-family: system-ui, sans-serif;
  padding: 16px;
  color: #221d33;
}

h1 {
  color: #6d28d9;
}

button {
  background: #6d28d9;
  color: #fff;
  border: 0;
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 14px;
  cursor: pointer;
}
`,
      updatedAt: now,
    },
    {
      id: newFileId(),
      name: "script.js",
      language: "javascript",
      content: `document.getElementById("tombol").addEventListener("click", function () {
  console.log("Tombol diklik!");
});
`,
      updatedAt: now,
    },
  ];
}

export function loadLocalFiles(): WorkspaceFile[] | null {
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const files = parsed.filter(
      (f): f is WorkspaceFile =>
        typeof f === "object" &&
        f !== null &&
        typeof (f as WorkspaceFile).id === "string" &&
        typeof (f as WorkspaceFile).name === "string" &&
        typeof (f as WorkspaceFile).content === "string" &&
        languageFromName((f as WorkspaceFile).name) !== null,
    );
    return files.length > 0 ? files : null;
  } catch {
    return null;
  }
}

export function saveLocalFiles(files: WorkspaceFile[]): void {
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(files));
  } catch {
    // Penyimpanan penuh atau tidak tersedia, file tetap ada di memori.
  }
}

/** Skrip jembatan console: kirim console.log/error preview ke parent. */
const CONSOLE_BRIDGE = `<script>
(function () {
  function send(type, args, values) {
    try {
      window.parent.postMessage({ source: "codexa-preview", type: type, args: args, values: values }, "*");
    } catch (e) {}
  }
  function kindOf(v) {
    if (v === null) return "null";
    if (Array.isArray(v)) return "array";
    return typeof v;
  }
  function previewOf(v) {
    try {
      if (typeof v === "string") return v;
      if (typeof v === "object") return JSON.stringify(v);
      return String(v);
    } catch (e) {
      return String(v);
    }
  }
  window.__codexaKindOf = kindOf;
  window.__codexaPreviewOf = previewOf;
  function fmt(v) {
    try {
      return typeof v === "object" ? JSON.stringify(v) : String(v);
    } catch (e) {
      return String(v);
    }
  }
  ["log", "info", "warn", "error"].forEach(function (m) {
    var orig = console[m];
    console[m] = function () {
      var raw = Array.prototype.slice.call(arguments);
      var args = raw.map(fmt);
      var values = raw.map(function (v) { return { kind: kindOf(v), text: previewOf(v) }; });
      send(m, args, values);
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener("error", function (e) {
    send("error", ["Error: " + e.message]);
  });
})();
</script>`;

/**
 * Opsi preview untuk DevTools Mini.
 * - highlightPath: jalur elemen yang disorot di preview (indeks anak
 *   dari body), null kalau tidak ada sorotan.
 * - inspectExpr: ekspresi JS yang nilainya ditampilkan di inspektor.
 *   Dievaluasi di dalam scope yang sama dengan kode pengguna, jadi
 *   bisa membaca variabel let/const yang dibuat di script.js.
 */
export type PreviewOptions = {
  highlightPath?: number[] | null;
  inspectExpr?: string;
};

/** Cuplikan eval ekspresi inspektor, disisipkan di dalam blok script. */
function inspectSnippet(expr: string): string {
  const safe = JSON.stringify(expr);
  return `\ntry { var __codexaVal = eval(${safe}); window.parent.postMessage({ source: "codexa-preview", type: "inspect", values: [{ kind: window.__codexaKindOf(__codexaVal), text: window.__codexaPreviewOf(__codexaVal) }] }, "*"); } catch (__codexaErr) { window.parent.postMessage({ source: "codexa-preview", type: "inspect", values: [{ kind: "error", text: __codexaErr.message }] }, "*"); }`;
}

/** Sisipkan skrip sorot sebelum </body>, atau di akhir dokumen. */
function injectHighlight(doc: string, path: number[]): string {
  const script = `<script>${highlightScript(path)}</script>`;
  if (/<\/body>/i.test(doc)) {
    return doc.replace(/<\/body>/i, `${script}</body>`);
  }
  return doc + script;
}

export type ConsoleLine = {
  id: number;
  kind: "log" | "info" | "warn" | "error" | "run" | "system";
  text: string;
};

/**
 * Bangun dokumen preview dari file workspace.
 * index.html jadi kerangka, style.css disisipkan sebagai <style>,
 * script.js disisipkan sebagai <script>. File JS yang dijalankan lewat
 * tombol Jalankan di terminal tetap dieksekusi di Web Worker, bukan di sini.
 */
export function buildPreviewDoc(
  files: WorkspaceFile[],
  activeFile: WorkspaceFile | null,
  opts: PreviewOptions = {},
): { srcDoc: string; note: string | null } {
  const byName = (name: string) =>
    files.find((f) => f.name.toLowerCase() === name);
  const htmlFile = byName("index.html") ?? files.find((f) => f.language === "html");
  const cssFile = byName("style.css");
  const jsFile = byName("script.js");
  const withHighlight = (doc: string) =>
    opts.highlightPath && opts.highlightPath.length > 0
      ? injectHighlight(doc, opts.highlightPath)
      : doc;
  const expr = opts.inspectExpr?.trim() ?? "";

  if (!htmlFile && activeFile?.language === "css") {
    return {
      srcDoc: withHighlight(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33} ${activeFile.content}</style></head><body><h1>Judul contoh</h1><p>Ini paragraf contoh untuk melihat hasil CSS kamu.</p><a href="#">Contoh link</a></body></html>`),
      note: "Preview memakai halaman contoh karena belum ada index.html.",
    };
  }

  if (!htmlFile && activeFile?.language === "javascript") {
    const safe = activeFile.content.replace(/<\/script/gi, "<\\/script");
    return {
      srcDoc: withHighlight(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:ui-monospace,monospace;padding:16px;color:#221d33;background:#fff}pre{white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.6}</style></head><body><pre id="out">Jalankan file ini dari terminal (perintah run) untuk melihat output di sini.</pre>${CONSOLE_BRIDGE}${SENSOR_BRIDGE_TAG}<script>
${friendlyErrorRuntimeScript()}
</script><script>
try {
${safe}${expr ? inspectSnippet(expr) : ""}
} catch (e) { var f = window.__codexaFriendlyError ? window.__codexaFriendlyError(e.message) : null; document.getElementById("out").textContent = f || ("Error: " + e.message); }
</script></body></html>`),
      note: "Preview menjalankan file JavaScript aktif. Output console tampil di bawah.",
    };
  }

  if (!htmlFile) {
    return {
      srcDoc: "",
      note: "Buat file index.html untuk melihat preview halaman.",
    };
  }

  let doc = htmlFile.content;
  const css = cssFile ? cssFile.content : "";
  const js = jsFile ? jsFile.content.replace(/<\/script/gi, "<\\/script") : "";
  const head = `<style>${css}</style>`;
  if (/<\/head>/i.test(doc)) {
    doc = doc.replace(/<\/head>/i, `${head}</head>`);
  } else if (/<html[^>]*>/i.test(doc)) {
    doc = doc.replace(/<html[^>]*>/i, `$&<head>${head}</head>`);
  } else {
    doc = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">${head}</head><body>${doc}</body></html>`;
  }
  const script = `<script>
try {
${js}${expr ? inspectSnippet(expr) : ""}
} catch (e) { console.error(e.message); }
</script>`;
  if (/<\/body>/i.test(doc)) {
    doc = doc.replace(/<\/body>/i, `${CONSOLE_BRIDGE}${SENSOR_BRIDGE_TAG}${script}</body>`);
  } else {
    doc = `${doc}${CONSOLE_BRIDGE}${SENSOR_BRIDGE_TAG}${script}`;
  }
  if (!/^<!doctype/i.test(doc.trim())) {
    doc = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"></head><body>${doc}</body></html>`;
  }
  return { srcDoc: withHighlight(doc), note: null };
}
