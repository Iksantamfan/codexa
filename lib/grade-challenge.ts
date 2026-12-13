import type { ChallengeTest } from "./challenges";

/**
 * Penilaian tantangan otomatis di Web Worker.
 * Kode pengguna tidak pernah dieksekusi di thread utama: test "js"
 * dijalankan di worker terisolasi dengan batas waktu 5 detik, lalu
 * hasilnya dibandingkan dengan nilai yang diharapkan. Test "code"
 * membandingkan potongan kode, test "text" membandingkan teks hasil
 * render yang dihitung di thread utama dan dikirim ke worker.
 * Lolos hanya kalau semua test lolos, tidak ada sukses palsu.
 *
 * Anti-curang: tiap penilaian memakai nonce acak yang dikirim ke
 * worker dan harus dikembalikan di pesan "done"; pesan tanpa nonce
 * yang cocok diabaikan, jadi kode pengguna di worker tidak bisa
 * memalsukan hasil dengan postMessage sendiri.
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
  var nonce = data.nonce || "";
  function fmt(v) {
    try { return typeof v === "object" ? JSON.stringify(v) : String(v); }
    catch (err) { return String(v); }
  }
  // Bandingkan dua nilai secara mendalam: urutan kunci objek tidak
  // penting, NaN sama dengan NaN. JSON.stringify mentah gagal untuk
  // keduanya (urutan kunci dan NaN jadi null).
  function same(a, b) {
    if (a === b) return true;
    if (typeof a === "number" && typeof b === "number" && isNaN(a) && isNaN(b)) return true;
    if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
    var aIsArray = Array.isArray(a);
    if (aIsArray !== Array.isArray(b)) return false;
    if (aIsArray) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) {
        if (!same(a[i], b[i])) return false;
      }
      return true;
    }
    var aKeys = Object.keys(a);
    var bKeys = Object.keys(b);
    if (aKeys.length !== bKeys.length) return false;
    for (var j = 0; j < aKeys.length; j++) {
      var key = aKeys[j];
      if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
      if (!same(a[key], b[key])) return false;
    }
    return true;
  }
  // Normalisasi sebelum membandingkan: huruf besar/kecil dan spasi
  // berlebih tidak boleh menggagalkan jawaban yang benar.
  function norm(s) {
    return String(s).toLowerCase().replace(/\\s+/g, " ").trim();
  }
  var results = [];
  var queue = Promise.resolve();
  tests.forEach(function (test) {
    queue = queue.then(function () {
      if (test.kind === "code") {
        results.push({ label: test.label, passed: norm(code).indexOf(norm(test.needle || "")) !== -1 });
        return;
      }
      if (test.kind === "text") {
        results.push({ label: test.label, passed: norm(renderedText).indexOf(norm(test.needle || "")) !== -1 });
        return;
      }
      if (test.kind === "regex") {
        var haystack = test.source === "text" ? renderedText : code;
        var passed = false;
        try {
          passed = new RegExp(test.pattern || "", "i").test(haystack);
        } catch (err) {
          results.push({ label: test.label, passed: false, error: "Pola test tidak valid." });
          return;
        }
        results.push({ label: test.label, passed: passed });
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
    self.postMessage({ type: "done", nonce: nonce, results: results });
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

function failAll(tests: ChallengeTest[], error: string): GradeResult[] {
  return tests.map((t) => ({ label: t.label, passed: false, error }));
}

export function gradeChallenge(
  code: string,
  renderedText: string,
  tests: ChallengeTest[],
): Promise<GradeResult[]> {
  return new Promise((resolve) => {
    let worker: Worker;
    let blobUrl: string | null = null;
    try {
      const blob = new Blob([WORKER_CODE], { type: "text/javascript" });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
    } catch {
      resolve(failAll(tests, "Web Worker tidak tersedia di browser ini."));
      return;
    }
    // Nonce acak per penilaian; hanya pesan "done" yang membawa nonce
    // ini yang diterima, sisanya diabaikan.
    let nonce = "";
    try {
      nonce = crypto.randomUUID();
    } catch {
      nonce = `grade-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
    }
    let settled = false;
    const finish = (results: GradeResult[]) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.terminate();
      if (blobUrl !== null) URL.revokeObjectURL(blobUrl);
      resolve(results);
    };
    const timer = window.setTimeout(() => {
      finish(failAll(tests, "Waktu habis (5 detik), eksekusi dihentikan."));
    }, GRADE_TIMEOUT_MS);
    worker.onmessage = (e: MessageEvent) => {
      const data = e.data as {
        type?: unknown;
        nonce?: unknown;
        results?: unknown;
      } | null;
      if (!data || typeof data !== "object") return;
      // Tolak pesan apa pun yang bukan "done" dari penilaian ini.
      if (data.type !== "done" || data.nonce !== nonce) return;
      if (!Array.isArray(data.results)) {
        finish(failAll(tests, "Hasil penilaian tidak valid."));
        return;
      }
      const rawResults: unknown[] = data.results;
      const results: GradeResult[] = tests.map((t, i) => {
        const raw = rawResults[i] as
          | { label?: unknown; passed?: unknown; actual?: unknown; error?: unknown }
          | undefined;
        return {
          label: typeof raw?.label === "string" ? raw.label : t.label,
          passed: raw?.passed === true,
          actual: typeof raw?.actual === "string" ? raw.actual : undefined,
          error: typeof raw?.error === "string" ? raw.error : undefined,
        };
      });
      finish(results);
    };
    worker.onerror = () => {
      finish(failAll(tests, "Gagal menjalankan kode."));
    };
    worker.postMessage({ code, renderedText, tests, nonce });
  });
}
