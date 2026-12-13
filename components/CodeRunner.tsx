"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LessonExample, LessonExercise } from "@/lib/curriculum";
import { friendlyErrorRuntimeScript } from "@/lib/friendly-errors";
import {
  highlightListenerScript,
  highlightScript,
  keyToPath,
} from "@/lib/dom-visualizer";
import type { DomNode, InspectorValue } from "@/lib/dom-visualizer";
import {
  COMPARE_DEFAULT_OPACITY,
  CSS_SAMPLE_BODY,
  buildTargetSrcDoc,
  hasCompareTarget,
  moveOffset,
  offsetToStyle,
} from "@/lib/compare-target";
import type { CompareOffset } from "@/lib/compare-target";
import CompareControls from "./CompareControls";
import { detectCssValueAt } from "@/lib/css-values";
import type { CssValueToken } from "@/lib/css-values";
import CssValueSlider from "./CssValueSlider";
import { formatCode } from "@/lib/code-format";
import type { FormatLanguage } from "@/lib/code-format";
import { escapeForScriptTag, escapeForStyleTag } from "@/lib/workspace";
import { findTagPairAt } from "@/lib/tag-pair";
import type { TagPair } from "@/lib/tag-pair";
import TagPairBar from "./TagPairBar";
import DevToolsPanel from "./DevToolsPanel";
import PreviewSizeSelector from "./PreviewSizeSelector";
import ResponsivePreviewFrame from "./ResponsivePreviewFrame";
import { loadPreviewSize, savePreviewSize } from "@/lib/responsive-preview";
import type { PreviewSizeId } from "@/lib/responsive-preview";
import HintSteps from "./HintSteps";
import SlowMotionPanel from "./SlowMotionPanel";
import SnippetVault from "./SnippetVault";
import AssetLibrary from "./AssetLibrary";
import PhotoColorPicker from "./PhotoColorPicker";
import VoiceDictation from "./VoiceDictation";
import type { SnippetCategory } from "@/lib/snippets";
import {
  extractVarNames,
  lineRange,
  multisetDiff,
  planSlowSteps,
  prefixUpTo,
  slowVarReportScript,
} from "@/lib/slow-motion";
import type { SlowPlan, SlowVarValue } from "@/lib/slow-motion";
import SymbolToolbar from "./SymbolToolbar";
import TimeMachine from "./TimeMachine";
import {
  addSnapshot,
  loadSnapshots,
  restoreSnapshot,
  saveSnapshots,
  snapshotKey,
} from "@/lib/time-machine";
import type { CodeSnapshot, SnapshotSource } from "@/lib/time-machine";
import SensorLab from "./SensorLab";
import { SENSOR_BRIDGE_TAG } from "@/lib/sensor-lab";
import {
  analyzeCode,
  classifyErrorMessage,
  recordErrorNow,
  type ErrorPatternId,
} from "@/lib/error-patterns";
import {
  registerOneHandActions,
  unregisterOneHandActions,
} from "@/lib/one-hand";

/**
 * Editor latihan: tulis kode, tekan Jalankan, lihat preview dan hasil cek.
 * Preview dirender di iframe dengan sandbox allow-scripts (tanpa
 * allow-same-origin), jadi kode latihan tidak bisa menyentuh halaman
 * Codexa. Cek teks dibaca lewat DOMParser di dokumen terpisah, bukan
 * lewat iframe, supaya sandbox tetap ketat.
 */

const LANGUAGE_LABEL: Record<string, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

/** Sisipkan skrip sorot sebelum </body>, atau di akhir dokumen. */
function injectHighlight(doc: string, path: number[]): string {
  const script = `<script>${highlightScript(path)}</script>`;
  if (/<\/body>/i.test(doc)) {
    return doc.replace(/<\/body>/i, `${script}</body>`);
  }
  return doc + script;
}

/** Listener sorot di preview: sorotan pindah lewat postMessage. */
const HIGHLIGHT_LISTENER_TAG = `<script>${highlightListenerScript()}</script>`;

function injectHighlightListener(doc: string): string {
  if (/<\/body>/i.test(doc)) {
    return doc.replace(/<\/body>/i, `${HIGHLIGHT_LISTENER_TAG}</body>`);
  }
  return doc + HIGHLIGHT_LISTENER_TAG;
}

type SrcDocOptions = {
  highlightPath?: number[] | null;
  inspectExpr?: string;
  /** Nama variabel yang dilaporkan nilainya setelah kode jalan. */
  slowVars?: string[];
};

function buildSrcDoc(
  code: string,
  language: string,
  opts: SrcDocOptions = {},
): string {
  const withHighlight = (doc: string) =>
    opts.highlightPath && opts.highlightPath.length > 0
      ? injectHighlight(doc, opts.highlightPath)
      : doc;
  const expr = opts.inspectExpr?.trim() ?? "";
  if (language === "css") {
    return withHighlight(injectHighlightListener(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33} ${escapeForStyleTag(code)}</style></head><body>${CSS_SAMPLE_BODY}</body></html>`));
  }
  if (language === "javascript") {
    const safe = code.replace(/<\/script/gi, "<\\/script");
    const inspectEval = expr
      ? `\ntry { var __codexaVal = eval(${escapeForScriptTag(JSON.stringify(expr))}); window.parent.postMessage({ source: 'codexa-runner', type: 'inspect', values: [{ kind: __kindOf(__codexaVal), text: __previewOf(__codexaVal) }] }, '*'); } catch (__codexaErr) { window.parent.postMessage({ source: 'codexa-runner', type: 'inspect', values: [{ kind: 'error', text: __codexaErr.message }] }, '*'); }`
      : "";
    const slowEval =
      (opts.slowVars ?? []).length > 0
        ? `\n${slowVarReportScript(opts.slowVars ?? [])}`
        : "";
    return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:ui-monospace,monospace;padding:16px;color:#221d33;background:#fff}pre{white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.6}</style></head><body><pre id="out"></pre>${SENSOR_BRIDGE_TAG}${HIGHLIGHT_LISTENER_TAG}<script>
${friendlyErrorRuntimeScript()}
const out = document.getElementById('out');
function showErr(raw){ var f = window.__codexaFriendlyError ? window.__codexaFriendlyError(raw) : null; out.textContent += (f || ('Error: ' + raw)) + '\\n'; try { window.parent.postMessage({ source: 'codexa-runner', type: 'error', values: [{ kind: 'error', text: String(raw) }] }, '*'); } catch(e){} }
function __kindOf(v){ if(v===null) return 'null'; if(Array.isArray(v)) return 'array'; return typeof v; }
function __previewOf(v){ try { if(typeof v==='string') return v; if(typeof v==='object') return JSON.stringify(v); return String(v); } catch(e){ return String(v); } }
function __postValues(list){ try { window.parent.postMessage({ source: 'codexa-runner', type: 'value', values: list }, '*'); } catch(e){} }
['log','error','warn'].forEach(function(m){ const orig = console[m]; console[m] = function(){ const raw = Array.prototype.slice.call(arguments); const args = raw.map(function(a){ try { return typeof a === 'object' ? JSON.stringify(a) : String(a); } catch(e){ return String(a); } }); out.textContent += args.join(' ') + '\\n'; __postValues(raw.map(function(v){ return { kind: __kindOf(v), text: __previewOf(v) }; })); if (orig) orig.apply(console, arguments); }; });
window.onerror = function(msg){ showErr(msg); };
try {
${safe}${inspectEval}${slowEval}
} catch (e) { showErr(e.message); }
</script></body></html>`;
  }
  if (/<!doctype|<html/i.test(code)) return withHighlight(injectHighlightListener(code));
  return withHighlight(injectHighlightListener(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33}</style></head><body>${code}</body></html>`));
}

function renderedText(code: string, language: string): string {
  try {
    const doc = new DOMParser().parseFromString(
      buildSrcDoc(code, language),
      "text/html",
    );
    return doc.body ? doc.body.innerText : "";
  } catch {
    return "";
  }
}

type CheckResult = { label: string; passed: boolean };

export default function CodeRunner({
  exercise,
  lessonKey,
  onExerciseDone,
  onRunResult,
  example,
}: {
  exercise: LessonExercise;
  lessonKey: string;
  onExerciseDone?: (allPassed: boolean) => void;
  /** Hasil tiap kali Jalankan ditekan. Tidak dipanggil saat reset. */
  onRunResult?: (allPassed: boolean) => void;
  example?: LessonExample;
}) {
  const draftKey = `codexa-draft-${lessonKey}`;
  const doneKey = `codexa-exercise-done-${lessonKey}`;
  const [code, setCode] = useState(exercise.starterCode);
  const [srcDoc, setSrcDoc] = useState<string | null>(null);
  const [checks, setChecks] = useState<CheckResult[] | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [restored, setRestored] = useState(false);
  const [devOpen, setDevOpen] = useState(false);
  const [devValues, setDevValues] = useState<InspectorValue[]>([]);
  // Mode Jalan Lambat: langkah aktif -1 berarti belum mulai.
  const [slowActive, setSlowActive] = useState(false);
  const [slowPlan, setSlowPlan] = useState<SlowPlan | null>(null);
  const [slowStepIdx, setSlowStepIdx] = useState(-1);
  const [slowVars, setSlowVars] = useState<SlowVarValue[]>([]);
  const [slowPrevValues, setSlowPrevValues] = useState<InspectorValue[]>([]);
  const [inspectResult, setInspectResult] = useState<InspectorValue | null>(
    null,
  );
  const [inspectExpr, setInspectExpr] = useState("");
  const [highlightPath, setHighlightPath] = useState<number[] | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [cssValue, setCssValue] = useState<CssValueToken | null>(null);
  const cssValueRef = useRef<CssValueToken | null>(null);
  const dismissedRangeRef = useRef<{ from: number; to: number } | null>(null);
  const [tagPair, setTagPair] = useState<TagPair | null>(null);
  const [cursorPos, setCursorPos] = useState(0);
  const [formatNote, setFormatNote] = useState<string | null>(null);
  const [compareOn, setCompareOn] = useState(false);
  const [opacity, setOpacity] = useState(COMPARE_DEFAULT_OPACITY);
  const [offset, setOffset] = useState<CompareOffset>({ x: 0, y: 0 });
  // Pratinjau multi-layar: ukuran perangkat yang dipilih, dimuat dari
  // localStorage setelah mount supaya hydrate pertama tetap sama.
  const [previewSize, setPreviewSize] = useState<PreviewSizeId>("desktop");
  const changePreviewSize = (id: PreviewSizeId) => {
    setPreviewSize(id);
    savePreviewSize(id);
  };
  const doneRef = useRef(false);
  // Laporan Pola Kesalahan: satu kejadian per tekan Jalankan, supaya
  // satu run yang sama tidak tercatat berkali-kali (misalnya pesan
  // error runtime muncul dua kali lewat onerror dan try/catch).
  const runSeqRef = useRef(0);
  const recordedRunRef = useRef(-1);
  const lessonKeyRef = useRef(lessonKey);
  useEffect(() => {
    lessonKeyRef.current = lessonKey;
  });
  // Callback parent disimpan di ref supaya `run` bisa dibungkus
  // useCallback tanpa menutup callback lama.
  const onExerciseDoneRef = useRef(onExerciseDone);
  const onRunResultRef = useRef(onRunResult);
  useEffect(() => {
    onExerciseDoneRef.current = onExerciseDone;
    onRunResultRef.current = onRunResult;
  });
  const recordPatternOnce = (
    pattern: ErrorPatternId,
    source: "error" | "static",
  ) => {
    const seq = runSeqRef.current;
    if (recordedRunRef.current === seq) return;
    recordedRunRef.current = seq;
    recordErrorNow(pattern, lessonKeyRef.current, source);
  };
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  // Laboratorium Sensor HP: ref iframe preview untuk meneruskan
  // kejadian sensor (goyang, miring) ke kode latihan.
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const postToPreview = useCallback((msg: Record<string, unknown>) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { source: "codexa-sensor", ...msg },
        "*",
      );
    } catch {
      // Iframe belum siap, kejadian sensor diabaikan.
    }
  }, []);
  const pendingSelectionRef = useRef<number | null>(null);
  // Mesin Waktu: titik simpan per latihan, cermin di ref supaya
  // pencatatan dari handler tidak tertinggal state yang lama.
  const timeKey = snapshotKey("lesson", lessonKey);
  const [snapshots, setSnapshots] = useState<CodeSnapshot[]>([]);
  const snapshotsRef = useRef<CodeSnapshot[]>([]);
  const recordSnapshot = (codeToSave: string, source: SnapshotSource) => {
    const next = addSnapshot(snapshotsRef.current, codeToSave, source);
    if (next === snapshotsRef.current) return;
    snapshotsRef.current = next;
    saveSnapshots(timeKey, next);
    setSnapshots(next);
  };

  // Muat draft tersimpan setelah mount, bukan saat render awal, supaya
  // HTML server dan hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(draftKey);
      if (saved !== null) setCode(saved);
      if (window.localStorage.getItem(doneKey) === "1") {
        doneRef.current = true;
        onExerciseDone?.(true);
      }
      const history = loadSnapshots(timeKey);
      snapshotsRef.current = history;
      setSnapshots(history);
      setPreviewSize(loadPreviewSize());
    } catch {
      // Penyimpanan tidak tersedia, pakai starter code.
    }
    setRestored(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!restored) return;
    try {
      window.localStorage.setItem(draftKey, code);
    } catch {
      // Abaikan, draft sesi ini tetap tampil.
    }
  }, [code, draftKey, restored]);

  // Aktifkan lagi penyimpanan draft setelah reset (restored sempat
  // dimatikan supaya starter code tidak langsung tersimpan ulang).
  useEffect(() => {
    if (restored) return;
    const timer = window.setTimeout(() => setRestored(true), 0);
    return () => window.clearTimeout(timer);
  }, [restored]);

  // Terapkan posisi kursor yang diminta toolbar setelah React merender
  // nilai baru (berlaku untuk jalur execCommand dan jalur manual).
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta && pendingSelectionRef.current !== null) {
      ta.setSelectionRange(
        pendingSelectionRef.current,
        pendingSelectionRef.current,
      );
      pendingSelectionRef.current = null;
    }
  }, [code]);

  // Tangkap nilai console dari iframe latihan (postMessage tetap bisa
  // keluar dari iframe yang di-sandbox, hanya akses DOM yang diblokir).
  // Pesan HANYA diterima dari iframe preview ini: origin iframe srcDoc
  // adalah "null" dan event.source harus contentWindow iframe. Tanpa
  // cek ini, halaman lain / kode user bisa memalsukan pesan
  // `source: "codexa-runner"`.
  useEffect(() => {
    const isInspectorValue = (v: unknown): v is InspectorValue =>
      typeof v === "object" &&
      v !== null &&
      typeof (v as InspectorValue).kind === "string" &&
      typeof (v as InspectorValue).text === "string";
    const handler = (event: MessageEvent) => {
      if (event.origin !== "null") return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as {
        source?: string;
        type?: string;
        values?: unknown;
        ms?: unknown;
      } | null;
      // Laboratorium Sensor HP: kode latihan meminta getar.
      if (data && data.source === "codexa-sensor" && data.type === "vibrate") {
        try {
          if (typeof navigator !== "undefined" && "vibrate" in navigator) {
            const ms = data.ms;
            navigator.vibrate(
              typeof ms === "number"
                ? ms
                : Array.isArray(ms) && ms.every((n) => typeof n === "number")
                  ? (ms as number[])
                  : 200,
            );
          }
        } catch {
          // Perangkat tidak bisa bergetar, abaikan diam-diam.
        }
        return;
      }
      if (!data || data.source !== "codexa-runner") return;
      const values = Array.isArray(data.values)
        ? data.values.filter(isInspectorValue)
        : [];
      // Laporan Pola Kesalahan: pesan error runtime dari iframe.
      if (data.type === "error") {
        const text = values[0]?.text;
        if (typeof text === "string" && text.trim()) {
          recordPatternOnce(classifyErrorMessage(text), "error");
        }
        return;
      }
      if (data.type === "slowvar") {
        const vars = values as unknown as SlowVarValue[];
        if (vars.length > 0) {
          setSlowVars((prev) => {
            const next = [...prev];
            for (const v of vars) {
              if (
                typeof v.name !== "string" ||
                typeof v.kind !== "string" ||
                typeof v.text !== "string"
              )
                continue;
              const i = next.findIndex((x) => x.name === v.name);
              if (i >= 0) next[i] = v;
              else next.push(v);
            }
            return next;
          });
        }
        return;
      }
      if (data.type === "inspect") {
        setInspectResult(values[0] ?? null);
        return;
      }
      if (data.type === "value" && values.length > 0) {
        setDevValues((prev) => [...prev, ...values].slice(-20));
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  // Sorotan berubah: kirim jalur ke preview lewat postMessage, jangan
  // bangun ulang iframe (dulu tiap klik simpul DOM memuat ulang
  // preview dan menghapus nilai console). inspectExpr juga sengaja
  // tidak ikut: ekspresi hanya dieksekusi saat "Lihat nilai" ditekan.
  const highlightPathRef = useRef<number[] | null>(null);
  useEffect(() => {
    highlightPathRef.current = highlightPath;
  });
  const postHighlight = useCallback(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { source: "codexa-highlight", path: highlightPathRef.current ?? [] },
        "*",
      );
    } catch {
      // Iframe belum siap, sorotan diterapkan saat load berikutnya.
    }
  }, []);
  useEffect(() => {
    if (srcDoc === null) return;
    postHighlight();
  }, [highlightPath, srcDoc, postHighlight]);

  // Toolbar simbol: sisip di posisi kursor textarea. setRangeText
  // adalah API modern pengganti document.execCommand("insertText");
  // execCommand hanya dipakai sebagai fallback kalau setRangeText
  // tidak tersedia. State disinkronkan dari ta.value yang baru,
  // bukan dari nilai basi.
  const insertSymbol = (text: string, cursorOffset?: number) => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.focus();
    const offset = cursorOffset ?? text.length;
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    try {
      ta.setRangeText(text, start, end, "end");
    } catch {
      if (
        typeof document.execCommand === "function" &&
        document.execCommand("insertText", false, text)
      ) {
        pendingSelectionRef.current =
          (ta.selectionStart ?? 0) - (text.length - offset);
        setCode(ta.value);
        return;
      }
      setCode(ta.value.slice(0, start) + text + ta.value.slice(end));
      pendingSelectionRef.current = start + offset;
      return;
    }
    pendingSelectionRef.current = start + offset;
    setCode(ta.value);
  };

  const insertPair = (open: string, close: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart ?? 0;
    const end = ta.selectionEnd ?? 0;
    // Kalau ada teks yang dipilih, bungkus dengan pasangan.
    if (start !== end) {
      const selected = ta.value.slice(start, end);
      ta.focus();
      try {
        ta.setRangeText(open + selected + close, start, end, "end");
        pendingSelectionRef.current = ta.selectionStart ?? 0;
        setCode(ta.value);
        return;
      } catch {
        if (
          typeof document.execCommand === "function" &&
          document.execCommand("insertText", false, open + selected + close)
        ) {
          pendingSelectionRef.current = ta.selectionStart ?? 0;
          setCode(ta.value);
          return;
        }
        pendingSelectionRef.current =
          start + open.length + selected.length + close.length;
        setCode(
          ta.value.slice(0, start) +
            open +
            selected +
            close +
            ta.value.slice(end),
        );
        return;
      }
    }
    insertSymbol(open + close, open.length);
  };

  const handleUndo = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.focus();
    if (typeof document.execCommand === "function") {
      document.execCommand("undo");
    }
  };

  const handleRedo = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.focus();
    if (typeof document.execCommand === "function") {
      document.execCommand("redo");
    }
  };

  // Mode Jalan Lambat (hanya JavaScript): jalankan awalan kode sampai
  // batas langkah di iframe yang sama seperti Jalankan biasa, lalu
  // laporkan nilai variabel tingkat atas di langkah itu.
  const exitSlow = useCallback(() => {
    setSlowActive(false);
    setSlowPlan(null);
    setSlowStepIdx(-1);
    setSlowVars([]);
    setSlowPrevValues([]);
  }, []);

  const startSlow = () => {
    const current = textareaRef.current?.value ?? code;
    setSlowPlan(planSlowSteps(current));
    setSlowActive(true);
    setSlowStepIdx(-1);
    setSlowVars([]);
    setDevValues([]);
    setSlowPrevValues([]);
  };

  const stepSlow = () => {
    if (!slowPlan || exercise.language !== "javascript") return;
    const nextIdx = slowStepIdx + 1;
    if (nextIdx >= slowPlan.steps.length) {
      setSlowStepIdx(slowPlan.steps.length);
      return;
    }
    const step = slowPlan.steps[nextIdx];
    const current = textareaRef.current?.value ?? code;
    const prefix = prefixUpTo(current, step.endLine);
    const names = extractVarNames(prefix);
    setSlowPrevValues(devValues);
    setDevValues([]);
    setSlowVars([]);
    setSlowStepIdx(nextIdx);
    setSrcDoc(
      buildSrcDoc(prefix, exercise.language, {
        highlightPath,
        inspectExpr: "",
        slowVars: names,
      }),
    );
    setLoaded(false);
  };

  const runAllSlow = () => {
    exitSlow();
    run();
  };

  const restartSlow = () => {
    setSlowStepIdx(-1);
    setSlowVars([]);
    setDevValues([]);
    setSlowPrevValues([]);
    setSrcDoc(null);
    setLoaded(false);
  };

  // Keluaran console.log yang baru muncul di langkah ini (selisih
  // dengan keluaran langkah sebelumnya, dihitung per kemunculan).
  const slowNewValues = useMemo(
    () => (slowActive ? multisetDiff(slowPrevValues, devValues) : []),
    [slowActive, slowPrevValues, devValues],
  );

  // Sorot baris aktif di editor: pilih baris itu di textarea supaya
  // terlihat, dan gulir supaya barisnya kelihatan. Tanpa focus,
  // supaya keyboard HP tidak tiba-tiba muncul.
  useEffect(() => {
    if (!slowActive || !slowPlan) return;
    if (slowStepIdx < 0 || slowStepIdx >= slowPlan.steps.length) return;
    const ta = textareaRef.current;
    if (!ta) return;
    const step = slowPlan.steps[slowStepIdx];
    const range = lineRange(code, step.lineNo);
    try {
      ta.setSelectionRange(range.start, range.end);
      ta.scrollTop = Math.max(0, (step.lineNo - 2) * 21);
    } catch {
      // Abaikan, panel tetap menampilkan baris aktif.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slowActive, slowStepIdx, slowPlan]);

  // Dibungkus useCallback supaya identitasnya stabil: handler
  // one-hand dan pesan iframe tidak menutup state lama, dan error
  // asinkron iframe setelah run tetap dicatat lewat ref.
  const run = useCallback(
    (codeArg?: string) => {
      if (slowActive) exitSlow();
      runSeqRef.current += 1;
      const current = codeArg ?? code;
      const text = renderedText(current, exercise.language);
      const results: CheckResult[] = exercise.checks.map((check) => ({
        label: check.label,
        passed:
          check.kind === "code"
            ? current.includes(check.needle)
            : text.includes(check.needle),
      }));
      setChecks(results);
      setSrcDoc(
        buildSrcDoc(current, exercise.language, { highlightPath, inspectExpr }),
      );
      setLoaded(false);
      setDevValues([]);
      setInspectResult(null);
      const allPassed = results.length > 0 && results.every((r) => r.passed);
      doneRef.current = allPassed;
      if (allPassed) recordSnapshot(current, "run");
      // Laporan Pola Kesalahan: Jalankan gagal dan kodenya punya bukti
      // konkret (tag tidak ditutup, properti CSS asing, kurung atau kutip
      // tidak berpasangan), catat polanya. Kode yang bersih tapi ceknya
      // gagal karena isi belum lengkap tidak dicatat.
      if (!allPassed) {
        const found = analyzeCode(current, exercise.language);
        if (found) recordPatternOnce(found, "static");
      }
      try {
        if (allPassed) {
          window.localStorage.setItem(doneKey, "1");
        } else {
          window.localStorage.removeItem(doneKey);
        }
      } catch {
        // Abaikan.
      }
      onExerciseDoneRef.current?.(allPassed);
      onRunResultRef.current?.(allPassed);
    },
    [code, exercise, highlightPath, inspectExpr, slowActive, exitSlow],
  );

  // Mode Satu Tangan: daftarkan tombol Jalankan ke bilah bawah.
  // runRef selalu menunjuk ke run terbaru, jadi pendaftaran cukup
  // sekali dan tidak perlu diulang tiap render.
  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  });
  useEffect(() => {
    registerOneHandActions("lesson-run", [
      {
        id: "run",
        label: "Jalankan",
        kind: "run",
        primary: true,
        onClick: () => {
          runRef.current();
          window.setTimeout(() => {
            document
              .getElementById("codexa-preview")
              ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }, 120);
        },
      },
    ]);
    return () => unregisterOneHandActions("lesson-run");
  }, []);

  // Mesin Waktu: kembali ke titik simpan, lalu jalankan lagi supaya
  // preview dan hasil cek langsung mengikuti versi yang dipulihkan.
  const restoreToSnapshot = (id: string) => {
    const res = restoreSnapshot(snapshotsRef.current, id, code);
    if (!res) return;
    snapshotsRef.current = res.list;
    saveSnapshots(timeKey, res.list);
    setSnapshots(res.list);
    setCode(res.code);
    run(res.code);
  };

  const saveCurrentVersion = () => {
    const current = textareaRef.current?.value ?? code;
    recordSnapshot(current, "manual");
  };

  // Garis pasangan tag (hanya latihan HTML): cari pasangan tag di
  // posisi kursor. Dipanggil bersama deteksi slider nilai CSS.
  const detectTagPair = () => {
    const ta = textareaRef.current;
    if (!ta || exercise.language !== "html") {
      setTagPair(null);
      return;
    }
    const pos = ta.selectionStart ?? 0;
    const pair = findTagPairAt(ta.value, pos);
    setTagPair(pair);
    setCursorPos(pos);
  };

  // Garis pasangan tag: pindah kursor ke ujung pasangan yang satunya.
  // Sengaja tanpa focus supaya keyboard HP tidak tiba-tiba muncul.
  const jumpToTag = (pos: number) => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.setSelectionRange(pos, pos);
    const line = (ta.value.slice(0, pos).match(/\n/g) ?? []).length + 1;
    ta.scrollTop = Math.max(0, (line - 3) * 21);
  };

  // Rapikan: ganti seluruh isi editor dengan versi yang sudah rapi.
  // execCommand menjaga riwayat undo bawaan browser; kalau tidak
  // tersedia, ganti lewat state.
  const formatLessonCode = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const current = ta.value;
    const formatted = formatCode(
      current,
      exercise.language as FormatLanguage,
    );
    if (formatted === current) {
      setFormatNote("Sudah rapi");
      window.setTimeout(() => setFormatNote(null), 1500);
      return;
    }
    ta.focus();
    ta.setSelectionRange(0, current.length);
    let ok = false;
    try {
      ta.setRangeText(formatted, 0, current.length, "end");
      ok = true;
      setCode(ta.value);
    } catch {
      ok = false;
    }
    if (!ok) {
      if (
        typeof document.execCommand === "function" &&
        document.execCommand("insertText", false, formatted)
      ) {
        setCode(ta.value);
      } else {
        setCode(formatted);
      }
    }
    setFormatNote("Kode dirapikan");
    window.setTimeout(() => setFormatNote(null), 1500);
    window.setTimeout(() => detectTagPair(), 0);
  };

  // Slider nilai CSS: deteksi dari nilai textarea yang sedang tampil
  // (bukan state, supaya tidak ketinggalan setelah execCommand).
  const detectAtCursor = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    detectTagPair();
    if (exercise.language !== "css" && exercise.language !== "html") {
      cssValueRef.current = null;
      setCssValue(null);
      return;
    }
    const pos = ta.selectionStart ?? 0;
    const token = detectCssValueAt(
      ta.value,
      pos,
      exercise.language as "css" | "html",
    );
    const dismissed = dismissedRangeRef.current;
    if (
      token &&
      dismissed &&
      token.from === dismissed.from &&
      token.to === dismissed.to
    ) {
      cssValueRef.current = null;
      setCssValue(null);
      return;
    }
    if (token) dismissedRangeRef.current = null;
    cssValueRef.current = token;
    setCssValue(token);
  };

  // Slider nilai CSS: ganti teks token lewat execCommand supaya riwayat
  // undo bawaan browser tetap jalan, seperti toolbar simbol. Kalau
  // preview sudah terbuka, bangun ulang supaya perubahan terlihat live.
  const applyCssValue = (text: string) => {
    const ta = textareaRef.current;
    const token = cssValueRef.current;
    if (!ta || !token) return;
    const current = ta.value;
    const newCode =
      current.slice(0, token.from) + text + current.slice(token.to);
    ta.focus();
    ta.setSelectionRange(token.from, token.to);
    let ok = false;
    try {
      ta.setRangeText(text, token.from, token.to, "end");
      ok = true;
      setCode(ta.value);
    } catch {
      ok = false;
    }
    if (!ok) {
      if (
        typeof document.execCommand === "function" &&
        document.execCommand("insertText", false, text)
      ) {
        setCode(ta.value);
      } else {
        setCode(newCode);
      }
    }
    if (srcDoc !== null) {
      // Rebuild tanpa inspectExpr: perubahan slider bukan pemicu
      // inspeksi, ekspresi hanya jalan saat "Lihat nilai" ditekan.
      setSrcDoc(
        buildSrcDoc(newCode, exercise.language, {
          highlightPath,
        }),
      );
      setLoaded(false);
    }
    window.setTimeout(() => detectAtCursor(), 0);
  };

  const closeCssValue = () => {
    const token = cssValueRef.current;
    if (token) {
      dismissedRangeRef.current = { from: token.from, to: token.to };
    }
    cssValueRef.current = null;
    setCssValue(null);
  };

  const reset = () => {
    setCode(exercise.starterCode);
    setSrcDoc(null);
    setChecks(null);
    setDevValues([]);
    setInspectResult(null);
    setHighlightPath(null);
    setSelectedKey(null);
    cssValueRef.current = null;
    dismissedRangeRef.current = null;
    setCssValue(null);
    setTagPair(null);
    setFormatNote(null);
    setCompareOn(false);
    setOpacity(COMPARE_DEFAULT_OPACITY);
    setOffset({ x: 0, y: 0 });
    setSlowActive(false);
    setSlowPlan(null);
    setSlowStepIdx(-1);
    setSlowVars([]);
    setSlowPrevValues([]);
    doneRef.current = false;
    // Reset supaya autosave tidak langsung menulis ulang starter
    // code sebagai draft sebelum efek muat selesai; efek di bawah
    // mengaktifkan kembali penyimpanan setelah reset.
    setRestored(false);
    try {
      window.localStorage.removeItem(draftKey);
      window.localStorage.removeItem(doneKey);
    } catch {
      // Abaikan.
    }
    onExerciseDone?.(false);
  };

  const allPassed = checks !== null && checks.length > 0 && checks.every((c) => c.passed);

  // Overlay Bandingkan Target: tampilan contoh dari pelajaran yang sama,
  // hanya untuk latihan visual (HTML/CSS) yang punya contoh sejenis.
  const targetAvailable = hasCompareTarget(exercise.language, example);
  const targetSrcDoc =
    targetAvailable && example
      ? buildTargetSrcDoc(
          example.code,
          exercise.language as "html" | "css",
          CSS_SAMPLE_BODY,
        )
      : null;

  const treeHtml =
    exercise.language === "html"
      ? code
      : exercise.language === "css"
        ? CSS_SAMPLE_BODY
        : null;

  const selectNode = (node: DomNode) => {
    setSelectedKey(node.key);
    setHighlightPath(keyToPath(node.key));
  };

  const clearHighlight = () => {
    setSelectedKey(null);
    setHighlightPath(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="sheen-dark overflow-hidden rounded-2xl bg-[#211d33]">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span
            className="h-2 w-2 rounded-full bg-accent"
            aria-hidden="true"
          />
          <span className="font-mono text-xs text-white/70">
            Editor, {LANGUAGE_LABEL[exercise.language] ?? exercise.language}
          </span>
          <span className="flex-1" />
          {exercise.language === "javascript" && !slowActive ? (
            <button
              type="button"
              onClick={startSlow}
              className="min-h-11 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10"
            >
              Jalan Lambat
            </button>
          ) : null}
          {formatNote ? (
            <span className="text-xs text-white/60">{formatNote}</span>
          ) : null}
          <button
            type="button"
            onClick={formatLessonCode}
            className="min-h-11 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10"
          >
            Rapikan
          </button>
          <button
            type="button"
            onClick={reset}
            className="min-h-11 rounded-md px-2 py-1 text-xs font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            Reset kode
          </button>
          <button
            type="button"
            onClick={() => run()}
            aria-label="Jalankan kode"
            className="min-h-11 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Jalankan
          </button>
        </div>
        <label htmlFor={`editor-${lessonKey}`} className="sr-only">
          Editor kode latihan
        </label>
        <SymbolToolbar
          onInsert={(text) => insertSymbol(text)}
          onInsertPair={insertPair}
          onUndo={handleUndo}
          onRedo={handleRedo}
        />
        {cssValue !== null ? (
          <CssValueSlider
            token={cssValue}
            onApply={applyCssValue}
            onClose={closeCssValue}
          />
        ) : null}
        {tagPair !== null ? (
          <TagPairBar
            pair={tagPair}
            cursorPos={cursorPos}
            onJump={jumpToTag}
          />
        ) : null}
        <textarea
          id={`editor-${lessonKey}`}
          ref={textareaRef}
          value={code}
          onChange={(e) => {
            if (slowActive) exitSlow();
            setCode(e.target.value);
          }}
          onSelect={detectAtCursor}
          onClick={detectAtCursor}
          onKeyUp={detectAtCursor}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="block min-h-56 w-full resize-y bg-transparent px-4 py-3.5 font-mono text-[13px] leading-relaxed text-white/85 outline-none placeholder:text-white/40"
          placeholder="Tulis kodemu di sini"
        />
      </div>

      {slowActive && exercise.language === "javascript" ? (
        <SlowMotionPanel
          stepIndex={slowStepIdx}
          totalSteps={slowPlan?.steps.length ?? 0}
          capped={slowPlan?.capped ?? false}
          currentStep={
            slowPlan &&
            slowStepIdx >= 0 &&
            slowStepIdx < slowPlan.steps.length
              ? slowPlan.steps[slowStepIdx]
              : null
          }
          finished={!!slowPlan && slowStepIdx >= slowPlan.steps.length}
          vars={slowVars}
          newValues={slowNewValues}
          hasSteps={(slowPlan?.steps.length ?? 0) > 0}
          onStep={stepSlow}
          onRunAll={runAllSlow}
          onRestart={restartSlow}
          onClose={exitSlow}
        />
      ) : null}

      <TimeMachine
        snapshots={snapshots}
        onRestore={restoreToSnapshot}
        onSaveCurrent={saveCurrentVersion}
        scopeLabel="latihan berhasil dijalankan (semua cek lolos)"
      />

      <SnippetVault
        language={exercise.language as SnippetCategory}
        getCodeToSave={() => {
          const ta = textareaRef.current;
          const full = ta?.value ?? code;
          const lang = exercise.language as SnippetCategory;
          if (!ta) return { code: full, language: lang };
          const start = ta.selectionStart ?? 0;
          const end = ta.selectionEnd ?? 0;
          return {
            code: start !== end ? full.slice(start, end) : full,
            language: lang,
          };
        }}
        onInsert={(text) => insertSymbol(text)}
      />

      {exercise.language === "html" || exercise.language === "css" ? (
        <AssetLibrary
          language={exercise.language}
          onInsert={(text) => insertSymbol(text)}
        />
      ) : null}

      {exercise.language === "html" || exercise.language === "css" ? (
        <PhotoColorPicker onInsert={(text) => insertSymbol(text)} />
      ) : null}

      {exercise.language === "javascript" ? (
        <SensorLab
          onInsertExample={(text) => insertSymbol(text)}
          postToPreview={postToPreview}
        />
      ) : null}

      <VoiceDictation
        language={exercise.language as "html" | "css" | "javascript"}
        onInsert={(text, cursorOffset) => insertSymbol(text, cursorOffset)}
        onUndo={handleUndo}
      />

      <HintSteps hints={exercise.hints} />

      <div id="codexa-preview">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold text-muted">Preview</p>
          <PreviewSizeSelector
            value={previewSize}
            onChange={changePreviewSize}
          />
          <span className="flex-1" />
          {targetAvailable && srcDoc !== null ? (
            <button
              type="button"
              onClick={() => setCompareOn((v) => !v)}
              aria-expanded={compareOn}
              className="min-h-11 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
            >
              {compareOn ? "Tutup banding" : "Bandingkan"}
            </button>
          ) : null}
        </div>
        {srcDoc === null ? (
          <p className="mt-2 rounded-card border border-dashed border-line-strong bg-surface px-4 py-6 text-center text-sm text-muted">
            Tekan Jalankan untuk melihat hasil kodemu di sini.
          </p>
        ) : (
          <ResponsivePreviewFrame size={previewSize} className="relative mt-2 h-56">
            <iframe
              ref={iframeRef}
              title="Preview hasil kode"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              onLoad={() => {
                setLoaded(true);
                postHighlight();
              }}
              className="h-full w-full rounded-card border border-line bg-white"
            />
            {compareOn && targetSrcDoc ? (
              <>
                <iframe
                  title="Tampilan contoh dari pelajaran"
                  aria-hidden="true"
                  tabIndex={-1}
                  sandbox="allow-scripts"
                  srcDoc={targetSrcDoc}
                  className="pointer-events-none absolute inset-0 h-full w-full rounded-card border-0 bg-white"
                  style={{
                    opacity: opacity / 100,
                    ...offsetToStyle(offset),
                    boxShadow: "inset 0 0 0 2px #0091ff",
                  }}
                />
                <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-white">
                  Contoh pelajaran
                </span>
              </>
            ) : null}
          </ResponsivePreviewFrame>
        )}
        {compareOn && targetSrcDoc ? (
          <CompareControls
            opacity={opacity}
            offset={offset}
            onOpacityChange={setOpacity}
            onMove={(dx, dy) => setOffset((prev) => moveOffset(prev, dx, dy))}
            onReset={() => setOffset({ x: 0, y: 0 })}
            onClose={() => setCompareOn(false)}
          />
        ) : null}
        {srcDoc !== null && !loaded ? (
          <p className="mt-2 text-xs text-muted">Memuat preview, sebentar.</p>
        ) : null}
      </div>

      <div>
        <button
          type="button"
          onClick={() => setDevOpen((v) => !v)}
          aria-expanded={devOpen}
          className="flex min-h-11 w-full items-center justify-between rounded-card border border-line bg-surface px-4 text-left text-sm font-semibold text-ink"
        >
          <span>DevTools Mini</span>
          <span className="text-xs font-medium text-muted" aria-hidden="true">
            {devOpen ? "Tutup" : "Visual dan Nilai"}
          </span>
        </button>
        {devOpen ? (
          <div className="mt-2">
            <DevToolsPanel
              treeHtml={treeHtml}
              treeNote={
                exercise.language === "javascript"
                  ? "Visualizer DOM hanya untuk latihan HTML dan CSS. Untuk JavaScript, pakai tab Nilai."
                  : undefined
              }
              selectedKey={selectedKey}
              onSelectNode={selectNode}
              onClearHighlight={clearHighlight}
              values={devValues}
              inspectResult={inspectResult}
              inspectExpr={inspectExpr}
              onInspectExprChange={setInspectExpr}
              onInspectRun={() => {
                if (exercise.language === "javascript") run();
              }}
              inspectSupported={exercise.language === "javascript"}
            />
          </div>
        ) : null}
      </div>

      {checks !== null ? (
        <div aria-live="polite">
          <p className="text-xs font-semibold text-muted">Hasil cek</p>
          {allPassed ? (
            <p className="mt-2 rounded-lg bg-accent-soft px-3 py-2 text-sm font-medium text-accent-ink">
              Semua cek lolos, bagus. Lanjutkan ke kuis di bawah.
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted">
              {exercise.expectedOutput}
            </p>
          )}
          <ul className="mt-2 space-y-2">
            {checks.map((check) => (
              <li key={check.label} className="flex items-start gap-2.5 text-sm leading-relaxed">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    check.passed
                      ? "bg-accent-soft text-accent-ink"
                      : "bg-danger-soft text-danger"
                  }`}
                  aria-hidden="true"
                >
                  {check.passed ? "✓" : "✕"}
                </span>
                <span className={check.passed ? "text-ink" : "text-ink-soft"}>
                  {check.label}
                  <span className="sr-only">
                    {check.passed ? " (lolos)" : " (belum lolos)"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-muted">{exercise.expectedOutput}</p>
      )}
    </div>
  );
}
