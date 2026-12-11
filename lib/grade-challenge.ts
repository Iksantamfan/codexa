import type { ChallengeTest } from "./challenges";

/**
 * Penilaian tantangan otomatis di Web Worker.
 * Kode pengguna tidak pernah dieksekusi di thread utama: test "js"
 * dijalankan di worker terisolasi dengan batas waktu 5 detik, lalu
 * hasilnya dibandingkan dengan nilai yang diharapkan. Test "code"
 * membandingkan potongan kode, test "text" membandingkan teks hasil
 * render yang dihitung di thread utama dan dikirim ke worker.
 * Lolos hanya kalau semua test lolos, tidak ada sukses palsu.
 */

export type GradeResult = {
  label: string;
  passed: boolean;
  actual?: string;
  error?: string;
};

const WORKER_CODE = `
self.onmessage = function (e) {
  var data = e.data;
  var code = data.code || "";
  var renderedText = data.renderedText || "";
  var tests = data.tests || [];
  function fmt(v) {
    try { return typeof v === "object" ? JSON.stringify(v) : String(v); }
    catch (err) { return String(v); }
  }
  function same(a, b) {
    try { return JSON.stringify(a) === JSON.stringify(b); }
    catch (err) { return String(a) === String(b); }
  }
  var results = [];
  var queue = Promise.resolve();
  tests.forEach(function (test) {
    queue = queue.then(function () {
      if (test.kind === "code") {
        results.push({ label: test.label, passed: code.indexOf(test.needle || "") !== -1 });
        return;
      }
      if (test.kind === "text") {
        results.push({ label: test.label, passed: renderedText.indexOf(test.needle || "") !== -1 });
        return;
      }
      // kind "js": jalankan kode pengguna, lalu evaluasi ekspresi test.
      var run;
      try {
        run = new Function("return (async function () { " + code + "\\n; return (" + test.expr + "); })();");
      } catch (err) {
        results.push({ label: test.label, passed: false, error: err.message });
        return Promise.resolve();
      }
      return Promise.resolve()
        .then(function () { return run(); })
        .then(function (actual) {
          results.push({ label: test.label, passed: same(actual, test.expected), actual: fmt(actual) });
        })
        .catch(function (err) {
          results.push({ label: test.label, passed: false, error: err.message || String(err) });
        });
    });
  });
  queue.then(function () {
    self.postMessage({ type: "done", results: results });
  });
};
`;

const GRADE_TIMEOUT_MS = 5000;

/** Teks hasil render untuk tantangan HTML/CSS (dipakai test "text"). */
export function renderedTextForChallenge(
  code: string,
  language: "html" | "css",
): string {
  try {
    const doc =
      language === "css"
        ? `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33} ${code}</style></head><body><h1>Judul contoh</h1><p>Ini paragraf contoh untuk melihat hasil CSS kamu.</p><a href="#">Contoh link</a></body></html>`
        : /<!doctype|<html/i.test(code)
          ? code
          : `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"></head><body>${code}</body></html>`;
    const parsed = new DOMParser().parseFromString(doc, "text/html");
    return parsed.body ? parsed.body.innerText : "";
  } catch {
    return "";
  }
}

export function gradeChallenge(
  code: string,
  renderedText: string,
  tests: ChallengeTest[],
): Promise<GradeResult[]> {
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      const blob = new Blob([WORKER_CODE], { type: "text/javascript" });
      worker = new Worker(URL.createObjectURL(blob));
    } catch {
      resolve(
        tests.map((t) => ({
          label: t.label,
          passed: false,
          error: "Web Worker tidak tersedia di browser ini.",
        })),
      );
      return;
    }
    const timer = window.setTimeout(() => {
      worker.terminate();
      resolve(
        tests.map((t) => ({
          label: t.label,
          passed: false,
          error: "Waktu habis (5 detik), eksekusi dihentikan.",
        })),
      );
    }, GRADE_TIMEOUT_MS);
    worker.onmessage = (e: MessageEvent) => {
      const data = e.data as { type: string; results?: GradeResult[] };
      if (data.type !== "done") return;
      window.clearTimeout(timer);
      worker.terminate();
      resolve(data.results ?? []);
    };
    worker.onerror = () => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(
        tests.map((t) => ({
          label: t.label,
          passed: false,
          error: "Gagal menjalankan kode.",
        })),
      );
    };
    worker.postMessage({ code, renderedText, tests });
  });
}
