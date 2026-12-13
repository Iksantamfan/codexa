"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CodeMirrorEditor from "./CodeMirrorEditor";
import DevToolsPanel from "./DevToolsPanel";
import FriendlyErrorText from "./FriendlyErrorText";
import { Skeleton, WorkspaceSkeleton } from "./Skeleton";
import TimeMachine from "./TimeMachine";
import WorkspaceTerminal from "./WorkspaceTerminal";
import {
  addSnapshot,
  loadSnapshots,
  restoreSnapshot,
  saveSnapshots,
  snapshotKey,
} from "@/lib/time-machine";
import type { CodeSnapshot, SnapshotSource } from "@/lib/time-machine";
import { keyToPath } from "@/lib/dom-visualizer";
import type { DomNode, InspectorValue } from "@/lib/dom-visualizer";
import {
  buildPreviewDoc,
  isValidFileName,
  languageFromName,
  loadLocalFiles,
  newFileId,
  saveLocalFiles,
  starterFiles,
} from "@/lib/workspace";
import type { ConsoleLine, WorkspaceFile } from "@/lib/workspace";
import {
  deleteRemoteFile,
  getWorkspaceUserId,
  loadRemoteFiles,
  upsertRemoteFile,
} from "@/lib/workspace-sync";
import {
  registerOneHandActions,
  setOneHandGroupActive,
  unregisterOneHandActions,
} from "@/lib/one-hand";
import PreviewSizeSelector from "./PreviewSizeSelector";
import ResponsivePreviewFrame from "./ResponsivePreviewFrame";
import { loadPreviewSize, savePreviewSize } from "@/lib/responsive-preview";
import type { PreviewSizeId } from "@/lib/responsive-preview";
import SensorLab from "./SensorLab";
import GithubExport from "./GithubExport";

type MobileView = "file" | "editor" | "preview" | "terminal" | "visual";
type BottomTab = "terminal" | "console" | "visual";
type SaveState = "memuat" | "tersimpan" | "menyimpan" | "lokal";

const LANG_DOT: Record<string, string> = {
  html: "bg-chip-html",
  css: "bg-chip-css",
  javascript: "bg-chip-js",
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

let consoleId = 0;

export default function Workspace() {
  const [files, setFiles] = useState<WorkspaceFile[] | null>(null);
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("memuat");
  const [saveTime, setSaveTime] = useState<string>("");
  const [syncNote, setSyncNote] = useState<string>("");
  const [consoleLines, setConsoleLines] = useState<ConsoleLine[]>([]);
  const [consoleValues, setConsoleValues] = useState<InspectorValue[]>([]);
  const [inspectResult, setInspectResult] = useState<InspectorValue | null>(
    null,
  );
  const [inspectExpr, setInspectExpr] = useState("");
  const [inspectNonce, setInspectNonce] = useState(0);
  const [highlightPath, setHighlightPath] = useState<number[] | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<MobileView>("editor");
  const [bottomTab, setBottomTab] = useState<BottomTab>("terminal");

  // Mode Satu Tangan: daftarkan pengalih Editor/Preview ke bilah bawah.
  // Tab mobile di atas tetap ada; bilah bawah hanya memberi jalan
  // pintas yang gampang dijangkau jempol. Pendaftaran cukup sekali;
  // penanda aktif diperbarui lewat setOneHandGroupActive supaya tidak
  // daftar ulang tiap mobileView berubah.
  useEffect(() => {
    registerOneHandActions("workspace-view", [
      {
        id: "view-editor",
        label: "Editor",
        kind: "view",
        active: false,
        onClick: () => setMobileView("editor"),
      },
      {
        id: "view-preview",
        label: "Preview",
        kind: "view",
        primary: true,
        active: false,
        onClick: () => setMobileView("preview"),
      },
    ]);
    return () => unregisterOneHandActions("workspace-view");
  }, []);
  useEffect(() => {
    setOneHandGroupActive(
      "workspace-view",
      mobileView === "editor"
        ? "view-editor"
        : mobileView === "preview"
          ? "view-preview"
          : null,
    );
  }, [mobileView]);
  const [explorerWidth, setExplorerWidth] = useState(220);
  const [previewWidth, setPreviewWidth] = useState(380);
  const [terminalHeight, setTerminalHeight] = useState(220);
  const [previewDoc, setPreviewDoc] = useState("");
  const [previewNote, setPreviewNote] = useState<string | null>(null);
  const [previewNonce, setPreviewNonce] = useState(0);
  // Pratinjau multi-layar: ukuran perangkat yang dipilih, dimuat dari
  // localStorage saat file dimuat supaya hydrate pertama tetap sama.
  const [previewSize, setPreviewSize] = useState<PreviewSizeId>("desktop");
  const changePreviewSize = (id: PreviewSizeId) => {
    setPreviewSize(id);
    savePreviewSize(id);
  };

  const [newName, setNewName] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);
  const [nameError, setNameError] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const userIdRef = useRef<string | null>(null);
  const loadedRef = useRef(false);
  // Edit lokal selama init: kalau pengguna mengetik sebelum file
  // remote selesai dimuat, file remote tidak boleh menimpa edit itu.
  const hasLocalEditsRef = useRef(false);
  // Setelah init, autosave pertama hanya tulis localStorage, jangan
  // upsert massal semua file ke server.
  const justLoadedRef = useRef(false);
  // Pemicu inspeksi: true hanya setelah tombol "Lihat nilai" ditekan.
  const inspectArmedRef = useRef(false);
  const [isDesktop, setIsDesktop] = useState(false);
  // Laboratorium Sensor HP: ref iframe preview untuk meneruskan
  // kejadian sensor (goyang, miring) ke kode siswa di preview.
  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [sensorNotice, setSensorNotice] = useState<string | null>(null);
  const sensorNoticeTimerRef = useRef<number | null>(null);
  // Mesin Waktu: titik simpan per file aktif, cermin di ref supaya
  // pencatatan dari terminal tidak tertinggal state yang lama.
  const [snapshots, setSnapshots] = useState<CodeSnapshot[]>([]);
  const snapshotsRef = useRef<CodeSnapshot[]>([]);
  const [restoreNonce, setRestoreNonce] = useState(0);
  const filesRef = useRef<WorkspaceFile[] | null>(null);
  const timeKeyFor = (fileId: string) =>
    snapshotKey("workspace", fileId);
  const recordSnapshotForFile = (
    fileId: string,
    codeToSave: string,
    source: SnapshotSource,
  ) => {
    const key = timeKeyFor(fileId);
    const next = addSnapshot(loadSnapshots(key), codeToSave, source);
    saveSnapshots(key, next);
    if (fileId === activeId) {
      snapshotsRef.current = next;
      setSnapshots(next);
    }
  };
  const handleRunSuccess = (fileName: string, code: string) => {
    const f = filesRef.current?.find((x) => x.name === fileName);
    if (!f) return;
    recordSnapshotForFile(f.id, code, "run");
  };

  // Satu layout saja yang terpasang: editor dan terminal membuat
  // instance eksternal (CodeMirror, xterm) yang tidak boleh ganda.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const explorerWidthRef = useRef(explorerWidth);
  const previewWidthRef = useRef(previewWidth);
  const terminalHeightRef = useRef(terminalHeight);
  useEffect(() => {
    explorerWidthRef.current = explorerWidth;
    previewWidthRef.current = previewWidth;
    terminalHeightRef.current = terminalHeight;
    filesRef.current = files;
  });

  // Mesin Waktu: muat titik simpan file aktif saat file berganti.
  // Sinkronisasi state dari localStorage, seperti efek muat file.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!activeId) {
      snapshotsRef.current = [];
      setSnapshots([]);
      return;
    }
    const list = loadSnapshots(timeKeyFor(activeId));
    snapshotsRef.current = list;
    setSnapshots(list);
  }, [activeId]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const activeFile = useMemo(
    () => files?.find((f) => f.id === activeId) ?? null,
    [files, activeId],
  );

  // Muat file: lokal dulu, lalu sinkronkan dengan Supabase kalau masuk.
  useEffect(() => {
    // Pilihan ukuran preview dimuat setelah mount supaya HTML server
    // dan hasil hydrate pertama tetap sama.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreviewSize(loadPreviewSize());
    let cancelled = false;
    async function init() {
      const local = loadLocalFiles() ?? starterFiles();
      const uid = await getWorkspaceUserId();
      if (cancelled) return;
      userIdRef.current = uid;
      if (!uid) {
        setFiles(local);
        setOpenIds(local.map((f) => f.id));
        setActiveId(local[0]?.id ?? null);
        setSyncNote("Masuk untuk menyimpan file di semua perangkat.");
        setSaveState("lokal");
        loadedRef.current = true;
        return;
      }
      const remote = await loadRemoteFiles(uid);
      if (cancelled) return;
      if (remote === null) {
        setFiles(local);
        setSyncNote("Sinkronisasi gagal, file hanya tersimpan di perangkat ini.");
      } else if (remote.length === 0) {
        setFiles(local);
        await Promise.all(local.map((f) => upsertRemoteFile(uid, f)));
        setSyncNote("Tersimpan di akun kamu, bisa dibuka di perangkat lain.");
      } else if (hasLocalEditsRef.current) {
        // Pengguna sudah mengetik selama init: pakai file lokal
        // supaya editnya tidak tertimpa file remote.
        setFiles(local);
        saveLocalFiles(local);
        setSyncNote("Ada perubahan lokal yang belum tersinkron.");
      } else {
        setFiles(remote);
        saveLocalFiles(remote);
        setSyncNote("Dimuat dari akun kamu.");
      }
      const list =
        remote && remote.length > 0 && !hasLocalEditsRef.current
          ? remote
          : local;
      setOpenIds(list.map((f) => f.id));
      setActiveId(list[0]?.id ?? null);
      setSaveState("tersimpan");
      loadedRef.current = true;
      justLoadedRef.current = true;
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  // Autosave: localStorage selalu, Supabase kalau masuk (debounce 700ms).
  useEffect(() => {
    if (!loadedRef.current || files === null) return;
    setSaveState("menyimpan");
    const timer = window.setTimeout(async () => {
      saveLocalFiles(files);
      const uid = userIdRef.current;
      // Tepat setelah init, jangan upsert massal: file yang baru
      // dimuat dari server tidak perlu diunggah ulang.
      if (justLoadedRef.current) {
        justLoadedRef.current = false;
      } else if (uid) {
        await Promise.all(files.map((f) => upsertRemoteFile(uid, f)));
      }
      setSaveTime(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
      setSaveState(uid ? "tersimpan" : "lokal");
    }, 700);
    return () => window.clearTimeout(timer);
  }, [files]);

  // Preview: bangun ulang 600ms setelah perubahan berhenti.
  // inspectExpr sengaja bukan dep: mengetik ekspresi tidak boleh
  // membangun ulang preview. Ekspresi hanya dieksekusi kalau
  // inspectArmedRef true, yaitu setelah tombol "Lihat nilai"
  // ditekan; rebuild karena highlightPath atau edit file tidak
  // ikut mengeksekusi ekspresi.
  useEffect(() => {
    if (files === null) return;
    const timer = window.setTimeout(() => {
      const includeInspect = inspectArmedRef.current;
      inspectArmedRef.current = false;
      const { srcDoc, note } = buildPreviewDoc(files, activeFile, {
        highlightPath,
        inspectExpr:
          includeInspect && inspectExpr.trim() ? inspectExpr : undefined,
      });
      setPreviewDoc(srcDoc);
      setPreviewNote(note);
    }, 600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, activeFile, previewNonce, inspectNonce]);

  // Sorotan berubah: kirim jalur ke preview lewat postMessage, jangan
  // bangun ulang iframe (dulu tiap klik simpul DOM memuat ulang
  // preview). highlightPath sengaja bukan dep efek preview di atas.
  const highlightPathRef = useRef<number[] | null>(null);
  useEffect(() => {
    highlightPathRef.current = highlightPath;
  });
  const postHighlight = useCallback(() => {
    try {
      previewIframeRef.current?.contentWindow?.postMessage(
        { source: "codexa-highlight", path: highlightPathRef.current ?? [] },
        "*",
      );
    } catch {
      // Iframe belum siap, sorotan diterapkan saat load berikutnya.
    }
  }, []);
  useEffect(() => {
    if (!previewDoc) return;
    postHighlight();
  }, [highlightPath, previewDoc, postHighlight]);

  // Tangkap console.log / error dari iframe preview. Pesan HANYA
  // diterima dari iframe preview ini: origin iframe srcDoc adalah
  // "null" dan event.source harus contentWindow iframe.
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.origin !== "null") return;
      if (event.source !== previewIframeRef.current?.contentWindow) return;
      const data = event.data as
        | {
            source?: string;
            type?: string;
            args?: string[];
            values?: InspectorValue[];
            ms?: unknown;
          }
        | null;
      // Laboratorium Sensor HP: kode siswa di preview meminta getar.
      // Getar dijalankan di halaman utama karena iframe yang di-sandbox
      // tidak selalu boleh memakai navigator.vibrate.
      if (data?.source === "codexa-sensor" && data.type === "vibrate") {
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
      if (!data || data.source !== "codexa-preview") return;
      const values = Array.isArray(data.values) ? data.values : [];
      if (data.type === "inspect") {
        setInspectResult(values[0] ?? null);
        return;
      }
      const kind: ConsoleLine["kind"] =
        data.type === "error"
          ? "error"
          : data.type === "warn"
            ? "warn"
            : data.type === "info"
              ? "info"
              : "log";
      const text = (data.args ?? []).join(" ");
      setConsoleLines((prev) => {
        const next = [
          ...prev,
          { id: ++consoleId, kind, text },
        ];
        return next.slice(-100);
      });
      if (values.length > 0) {
        setConsoleValues((prev) => [...prev, ...values].slice(-20));
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const updateContent = useCallback((id: string, content: string) => {
    hasLocalEditsRef.current = true;
    setFiles((prev) =>
      prev === null
        ? prev
        : prev.map((f) =>
            f.id === id ? { ...f, content, updatedAt: Date.now() } : f,
          ),
    );
  }, []);

  // Laboratorium Sensor HP: teruskan kejadian sensor ke iframe preview.
  const postToPreview = useCallback((msg: Record<string, unknown>) => {
    try {
      previewIframeRef.current?.contentWindow?.postMessage(
        { source: "codexa-sensor", ...msg },
        "*",
      );
    } catch {
      // Iframe belum siap, kejadian sensor diabaikan.
    }
  }, []);

  // Laboratorium Sensor HP: sisipkan contoh kode ke akhir script.js
  // lalu buka file itu di editor.
  const insertSensorExample = (code: string) => {
    const jsFile =
      files?.find((f) => f.name.toLowerCase() === "script.js") ?? null;
    if (!jsFile) {
      setSensorNotice(
        "Buat file script.js dulu, contoh akan disisipkan ke sana.",
      );
      if (sensorNoticeTimerRef.current !== null) {
        window.clearTimeout(sensorNoticeTimerRef.current);
      }
      sensorNoticeTimerRef.current = window.setTimeout(
        () => setSensorNotice(null),
        4000,
      );
      return;
    }
    const trimmed = jsFile.content.replace(/\s+$/, "");
    updateContent(
      jsFile.id,
      `${trimmed}\n\n// Contoh Sensor Lab\n${code}\n`,
    );
    setActiveId(jsFile.id);
    setMobileView("editor");
    setSensorNotice(
      "Contoh disisipkan ke script.js. Muat ulang preview, lalu aktifkan sensor.",
    );
    if (sensorNoticeTimerRef.current !== null) {
      window.clearTimeout(sensorNoticeTimerRef.current);
    }
    sensorNoticeTimerRef.current = window.setTimeout(
      () => setSensorNotice(null),
      4000,
    );
  };

  useEffect(() => {
    return () => {
      if (sensorNoticeTimerRef.current !== null) {
        window.clearTimeout(sensorNoticeTimerRef.current);
      }
    };
  }, []);

  // Mesin Waktu: kembali ke titik simpan. Versi yang sedang berjalan
  // ikut disimpan dulu, lalu isi editor diganti lewat restoreNonce.
  const restoreToSnapshot = (id: string) => {
    const file = activeFile;
    if (!file) return;
    const res = restoreSnapshot(snapshotsRef.current, id, file.content);
    if (!res) return;
    snapshotsRef.current = res.list;
    saveSnapshots(timeKeyFor(file.id), res.list);
    setSnapshots(res.list);
    updateContent(file.id, res.code);
    setRestoreNonce((n) => n + 1);
  };

  const saveCurrentVersion = () => {
    if (!activeFile) return;
    recordSnapshotForFile(activeFile.id, activeFile.content, "manual");
  };

  const openFile = useCallback((id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveId(id);
    setMobileView("editor");
  }, []);

  const closeTab = useCallback(
    (id: string) => {
      const next = openIds.filter((x) => x !== id);
      setOpenIds(next);
      if (activeId === id) {
        setActiveId(next[next.length - 1] ?? null);
      }
    },
    [activeId, openIds],
  );

  const createFile = useCallback(() => {
    const name = newName.trim();
    if (!isValidFileName(name)) {
      setNameError("Nama harus diakhiri .html, .css, atau .js.");
      return;
    }
    if (files?.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      setNameError("File dengan nama itu sudah ada.");
      return;
    }
    const language = languageFromName(name);
    if (!language || !files) return;
    const file: WorkspaceFile = {
      id: newFileId(),
      name,
      language,
      content: "",
      updatedAt: Date.now(),
    };
    setFiles([...files, file]);
    setOpenIds((prev) => [...prev, file.id]);
    setActiveId(file.id);
    setNewName("");
    setNameError("");
    setShowNewForm(false);
    setMobileView("editor");
  }, [newName, files]);

  const applyRename = useCallback(() => {
    if (!renamingId) return;
    const name = renameValue.trim();
    if (!isValidFileName(name)) {
      setNameError("Nama harus diakhiri .html, .css, atau .js.");
      return;
    }
    if (
      files?.some(
        (f) =>
          f.id !== renamingId && f.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setNameError("File dengan nama itu sudah ada.");
      return;
    }
    const language = languageFromName(name);
    if (!language) return;
    setFiles((prev) =>
      prev === null
        ? prev
        : prev.map((f) =>
            f.id === renamingId
              ? { ...f, name, language, updatedAt: Date.now() }
              : f,
          ),
    );
    setRenamingId(null);
    setNameError("");
  }, [renamingId, renameValue, files]);

  const deleteFile = useCallback(
    (id: string) => {
      const uid = userIdRef.current;
      if (uid) void deleteRemoteFile(uid, id);
      setFiles((prev) => (prev === null ? prev : prev.filter((f) => f.id !== id)));
      const next = openIds.filter((x) => x !== id);
      setOpenIds(next);
      if (activeId === id) {
        setActiveId(next[next.length - 1] ?? null);
      }
      setDeleteId(null);
    },
    [activeId, openIds],
  );

  const resetWorkspace = useCallback(() => {
    const uid = userIdRef.current;
    const starters = starterFiles();
    if (uid && files) {
      void Promise.all(files.map((f) => deleteRemoteFile(uid, f.id)));
      void Promise.all(starters.map((f) => upsertRemoteFile(uid, f)));
    }
    setFiles(starters);
    setOpenIds(starters.map((f) => f.id));
    setActiveId(starters[0]?.id ?? null);
    setConsoleLines([]);
    consoleId = 0;
    setConsoleValues([]);
    setInspectResult(null);
    setHighlightPath(null);
    setSelectedKey(null);
    setConfirmReset(false);
  }, [files]);

  // Bersihkan listener drag kalau komponen dilepas saat drag berjalan.
  const dragCleanupRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const onDragStart = useCallback(
    (
      e: React.PointerEvent<HTMLDivElement>,
      onDelta: (dx: number, dy: number) => void,
    ) => {
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const move = (ev: PointerEvent) =>
        onDelta(ev.clientX - startX, ev.clientY - startY);
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        dragCleanupRef.current = null;
      };
      dragCleanupRef.current = up;
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    [],
  );

  if (files === null) {
    return (
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Workspace
          </h1>
          <Skeleton className="mt-1.5 h-5 w-56 max-w-full" />
        </header>
        <WorkspaceSkeleton />
      </div>
    );
  }

  const saveLabel =
    saveState === "menyimpan"
      ? "Menyimpan..."
      : saveState === "tersimpan"
        ? `Tersimpan${saveTime ? ` ${saveTime}` : ""}`
        : saveState === "lokal"
          ? "Tersimpan di perangkat ini"
          : "Memuat...";

  const explorer = (
    <div className="flex h-full flex-col overflow-hidden bg-surface">
      <div className="flex items-center justify-between border-b border-line px-3 py-2.5">
        <span className="text-xs font-semibold text-ink">File</span>
        <button
          type="button"
          onClick={() => {
            setShowNewForm((v) => !v);
            setNameError("");
          }}
          className="min-h-9 rounded-md px-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
        >
          + File baru
        </button>
      </div>
      {showNewForm ? (
        <div className="border-b border-line p-3">
          <label htmlFor="nama-file-baru" className="sr-only">
            Nama file baru
          </label>
          <input
            id="nama-file-baru"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") createFile();
            }}
            placeholder="contoh: latihan.html"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <p className="mt-1.5 text-xs text-muted">
            Nama harus diakhiri .html, .css, atau .js.
          </p>
          {nameError ? (
            <p className="mt-1 text-xs font-medium text-danger">{nameError}</p>
          ) : null}
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={createFile}
              className="min-h-9 flex-1 rounded-lg bg-accent px-3 text-xs font-semibold text-white"
            >
              Buat file
            </button>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="min-h-9 rounded-lg border border-line px-3 text-xs font-medium text-ink-soft"
            >
              Batal
            </button>
          </div>
        </div>
      ) : null}
      <ul className="min-h-0 flex-1 overflow-y-auto p-2">
        {files.map((f) => (
          <li key={f.id}>
            {renamingId === f.id ? (
              <div className="rounded-lg bg-surface-soft p-2">
                <label htmlFor={`rename-${f.id}`} className="sr-only">
                  Nama baru untuk {f.name}
                </label>
                <input
                  id={`rename-${f.id}`}
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") applyRename();
                    if (e.key === "Escape") setRenamingId(null);
                  }}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full rounded-md border border-line-strong bg-surface px-2 py-1.5 text-sm outline-none focus:border-accent"
                />
                {nameError ? (
                  <p className="mt-1 text-xs font-medium text-danger">
                    {nameError}
                  </p>
                ) : null}
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={applyRename}
                    className="min-h-8 flex-1 rounded-md bg-accent px-2 text-xs font-semibold text-white"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setRenamingId(null)}
                    className="min-h-8 rounded-md border border-line px-2 text-xs font-medium text-ink-soft"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`group flex items-center gap-2 rounded-lg px-2 py-2 ${
                  activeId === f.id ? "bg-accent-soft" : "hover:bg-surface-soft"
                }`}
              >
                <button
                  type="button"
                  onClick={() => openFile(f.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${LANG_DOT[f.language]}`}
                    aria-hidden="true"
                  />
                  <span className="truncate font-mono text-[13px] text-ink">
                    {f.name}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Ganti nama ${f.name}`}
                  onClick={() => {
                    setRenamingId(f.id);
                    setRenameValue(f.name);
                    setNameError("");
                  }}
                  className="flex min-h-8 min-w-8 items-center justify-center rounded-md text-xs text-muted hover:bg-surface hover:text-ink lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 lg:focus-visible:opacity-100"
                >
                  Ubah
                </button>
                {deleteId === f.id ? (
                  <span className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => deleteFile(f.id)}
                      className="min-h-8 rounded-md bg-danger px-2 text-xs font-semibold text-white"
                    >
                      Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(null)}
                      className="min-h-8 rounded-md border border-line px-2 text-xs font-medium text-ink-soft"
                    >
                      Batal
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    aria-label={`Hapus ${f.name}`}
                    onClick={() => setDeleteId(f.id)}
                    className="flex min-h-8 min-w-8 items-center justify-center rounded-md text-xs text-muted hover:bg-danger-soft hover:text-danger lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 lg:focus-visible:opacity-100"
                  >
                    Hapus
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      <p className="border-t border-line px-3 py-2 text-[11px] leading-relaxed text-muted">
        {syncNote || "Perubahan tersimpan otomatis."}
      </p>
    </div>
  );

  const tabs = (
    <div className="flex items-center gap-1 overflow-x-auto border-b border-line bg-surface px-2 py-1">
      {openIds.map((id) => {
        const f = files.find((x) => x.id === id);
        if (!f) return null;
        const active = id === activeId;
        return (
          <div
            key={id}
            className={`flex shrink-0 items-center gap-1 rounded-t-lg border-b-2 px-2 py-1.5 ${
              active
                ? "border-accent bg-accent-soft"
                : "border-transparent hover:bg-surface-soft"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setActiveId(id);
                setMobileView("editor");
              }}
              className="flex items-center gap-1.5 text-xs font-medium text-ink"
            >
              <span
                className={`h-2 w-2 rounded-full ${LANG_DOT[f.language]}`}
                aria-hidden="true"
              />
              {f.name}
            </button>
            <button
              type="button"
              aria-label={`Tutup tab ${f.name}`}
              onClick={() => closeTab(id)}
              className="flex min-h-6 min-w-6 items-center justify-center rounded text-xs text-muted hover:bg-surface hover:text-ink"
            >
              x
            </button>
          </div>
        );
      })}
      {openIds.length === 0 ? (
        <p className="px-2 py-1.5 text-xs text-muted">
          Tidak ada file terbuka. Pilih file dari File Explorer.
        </p>
      ) : null}
    </div>
  );

  const editorPane = (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {tabs}
      <div className="min-h-0 flex-1">
        {activeFile ? (
          <CodeMirrorEditor
            key={activeFile.id}
            fileId={activeFile.id}
            fileName={activeFile.name}
            language={activeFile.language}
            initialContent={activeFile.content}
            onChange={(content) => updateContent(activeFile.id, content)}
            restoreNonce={restoreNonce}
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-center">
            <p className="max-w-xs text-sm text-muted">
              Pilih file dari File Explorer untuk mulai menulis kode.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const previewPane = (
    <div className="flex h-full flex-col overflow-hidden bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5">
        <span className="text-xs font-semibold text-ink">Preview</span>
        <button
          type="button"
          onClick={() => setPreviewNonce((n) => n + 1)}
          className="min-h-9 rounded-md px-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
        >
          Muat ulang
        </button>
      </div>
      <div className="border-b border-line px-3 py-2">
        <PreviewSizeSelector
          value={previewSize}
          onChange={changePreviewSize}
        />
      </div>
      {previewNote ? (
        <p className="border-b border-line bg-surface-soft px-3 py-2 text-xs leading-relaxed text-muted">
          {previewNote}
        </p>
      ) : null}
      {previewDoc ? (
        <ResponsivePreviewFrame size={previewSize} className="min-h-0 flex-1">
          <iframe
            ref={previewIframeRef}
            title="Preview hasil kode workspace"
            sandbox="allow-scripts"
            srcDoc={previewDoc}
            onLoad={postHighlight}
            className="h-full w-full bg-white"
          />
        </ResponsivePreviewFrame>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center p-6 text-center">
          <p className="max-w-xs text-sm text-muted">
            Buat file index.html untuk melihat preview halaman di sini.
          </p>
        </div>
      )}
    </div>
  );

  const consolePane = (
    <div className="flex h-full flex-col overflow-hidden bg-[#211d33] text-white/85">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
        <span className="text-xs font-semibold text-white/70">
          Console preview ({consoleLines.length})
        </span>
        <button
          type="button"
          onClick={() => {
            setConsoleLines([]);
            consoleId = 0;
          }}
          className="min-h-8 rounded-md px-2 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white"
        >
          Bersihkan
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2 font-mono text-[13px] leading-relaxed">
        {consoleLines.length === 0 ? (
          <p className="text-white/50">
            Console kosong. console.log dari preview dan script.js tampil di
            sini.
          </p>
        ) : (
          consoleLines.map((line) => (
            <p
              key={line.id}
              className={
                line.kind === "error"
                  ? "text-red-300"
                  : line.kind === "warn"
                    ? "text-yellow-200"
                    : "text-white/85"
              }
            >
              {line.kind === "error" ? (
                <FriendlyErrorText raw={line.text} />
              ) : (
                line.text
              )}
            </p>
          ))
        )}
      </div>
    </div>
  );

  const htmlFile =
    files?.find((f) => f.name.toLowerCase() === "index.html") ??
    files?.find((f) => f.language === "html") ??
    null;

  // Pohon DOM untuk DevToolsPanel: versi debounce 500ms dari isi
  // index.html, supaya tiap ketikan tidak memicu parse ulang pohon.
  const [devTreeHtml, setDevTreeHtml] = useState<string | null>(null);
  useEffect(() => {
    const content = htmlFile?.content ?? null;
    const timer = window.setTimeout(() => setDevTreeHtml(content), 500);
    return () => window.clearTimeout(timer);
  }, [htmlFile?.content]);

  const devToolsPanel = (
    <DevToolsPanel
      treeHtml={devTreeHtml}
      treeNote="Buat file index.html untuk melihat pohon DOM di sini."
      selectedKey={selectedKey}
      onSelectNode={(node: DomNode) => {
        setSelectedKey(node.key);
        setHighlightPath(keyToPath(node.key));
      }}
      onClearHighlight={() => {
        setSelectedKey(null);
        setHighlightPath(null);
      }}
      values={consoleValues}
      inspectResult={inspectResult}
      inspectExpr={inspectExpr}
      onInspectExprChange={setInspectExpr}
      onInspectRun={() => {
        if (inspectExpr.trim()) {
          inspectArmedRef.current = true;
          setInspectNonce((n) => n + 1);
        }
      }}
      inspectSupported
    />
  );

  const bottomPane = (
    <div className="flex h-full flex-col overflow-hidden border-t border-line bg-[#211d33]">
      <div className="flex items-center gap-1 border-b border-white/10 px-2 py-1">
        <button
          type="button"
          onClick={() => setBottomTab("terminal")}
          className={`min-h-9 rounded-md px-3 text-xs font-semibold ${
            bottomTab === "terminal"
              ? "bg-white/10 text-white"
              : "text-white/60 hover:text-white"
          }`}
        >
          Terminal
        </button>
        <button
          type="button"
          onClick={() => setBottomTab("console")}
          className={`min-h-9 rounded-md px-3 text-xs font-semibold ${
            bottomTab === "console"
              ? "bg-white/10 text-white"
              : "text-white/60 hover:text-white"
          }`}
        >
          Console ({consoleLines.length})
        </button>
        <button
          type="button"
          onClick={() => setBottomTab("visual")}
          className={`min-h-9 rounded-md px-3 text-xs font-semibold ${
            bottomTab === "visual"
              ? "bg-white/10 text-white"
              : "text-white/60 hover:text-white"
          }`}
        >
          Visual
        </button>
        <span className="ml-auto hidden px-2 text-[11px] text-white/50 sm:block">
          Terminal ini runtime JS browser, bukan shell OS.
        </span>
      </div>
      <div className="min-h-0 flex-1">
        {bottomTab === "terminal" ? (
          <WorkspaceTerminal
            files={files}
            activeFileName={activeFile?.name ?? null}
            onRunSuccess={handleRunSuccess}
          />
        ) : bottomTab === "console" ? (
          consolePane
        ) : (
          <div className="h-full overflow-y-auto bg-surface p-3">
            {devToolsPanel}
          </div>
        )}
      </div>
    </div>
  );

  const mobileTabs: { id: MobileView; label: string }[] = [
    { id: "file", label: "File" },
    { id: "editor", label: "Editor" },
    { id: "preview", label: "Preview" },
    { id: "terminal", label: "Terminal" },
    { id: "visual", label: "Visual" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <header className="order-1 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Workspace
          </h1>
          <p className="mt-1.5 hidden max-w-2xl text-sm leading-relaxed text-ink-soft sm:block sm:text-base">
            Ruang kerja coding kamu. Editor, file, preview, dan terminal dalam
            satu tempat. Perubahan tersimpan otomatis.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {saveState === "memuat" ? (
            <Skeleton className="h-8 w-24 rounded-lg" />
          ) : (
            <span
              className="rounded-md bg-surface-soft px-2.5 py-1.5 text-xs font-medium text-ink-soft"
              role="status"
            >
              {saveLabel}
            </span>
          )}
          {confirmReset ? (
            <span className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetWorkspace}
                className="min-h-9 rounded-lg bg-danger px-3 text-xs font-semibold text-white"
              >
                Ya, reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-9 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink-soft"
              >
                Batal
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-9 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink-soft"
            >
              Reset file awal
            </button>
          )}
        </div>
      </header>

      <div className="order-3 lg:order-2">
        <TimeMachine
          snapshots={snapshots}
          onRestore={restoreToSnapshot}
          onSaveCurrent={saveCurrentVersion}
          scopeLabel="file berhasil dijalankan dari terminal (perintah run)"
        />
      </div>

      <div className="order-4 lg:order-3">
        <SensorLab
          onInsertExample={insertSensorExample}
          postToPreview={postToPreview}
          notice={sensorNotice}
        />
      </div>

      <div className="order-5 lg:order-4">
        <GithubExport files={files} />
      </div>

      {isDesktop ? (
        <div className="order-5 flex h-[calc(100dvh-215px)] min-h-[560px] flex-col overflow-hidden rounded-card border border-line bg-surface">
          <div className="flex min-h-0 flex-1">
            <div
              className="h-full shrink-0 overflow-hidden border-r border-line"
              style={{ width: explorerWidth }}
            >
              {explorer}
            </div>
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Atur lebar file explorer"
              onPointerDown={(e) =>
                onDragStart(e, (dx) =>
                  setExplorerWidth(
                    clamp(explorerWidthRef.current + dx, 160, 320),
                  ),
                )
              }
              className="w-1.5 shrink-0 cursor-col-resize touch-none bg-line hover:bg-accent"
            />
            <div className="flex min-w-0 flex-1 flex-col">{editorPane}</div>
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Atur lebar preview"
              onPointerDown={(e) =>
                onDragStart(e, (dx) =>
                  setPreviewWidth(clamp(previewWidthRef.current - dx, 240, 640)),
                )
              }
              className="w-1.5 shrink-0 cursor-col-resize touch-none bg-line hover:bg-accent"
            />
            <div
              className="h-full shrink-0 overflow-hidden border-l border-line"
              style={{ width: previewWidth }}
            >
              {previewPane}
            </div>
          </div>
          <div
            role="separator"
            aria-orientation="horizontal"
            aria-label="Atur tinggi terminal"
            onPointerDown={(e) =>
              onDragStart(e, (_dx, dy) =>
                setTerminalHeight(
                  clamp(terminalHeightRef.current - dy, 140, 420),
                ),
              )
            }
            className="h-1.5 shrink-0 cursor-row-resize touch-none bg-line hover:bg-accent"
          />
          <div
            className="shrink-0 overflow-hidden"
            style={{ height: terminalHeight }}
          >
            {bottomPane}
          </div>
        </div>
      ) : (
        <div className="order-2">
          <div
            className="mb-3 flex gap-1 rounded-xl border border-line bg-surface p-1"
            role="tablist"
            aria-label="Panel workspace"
          >
            {mobileTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={mobileView === t.id}
                onClick={() => setMobileView(t.id)}
                className={`min-h-11 flex-1 rounded-lg text-xs font-semibold ${
                  mobileView === t.id
                    ? "bg-accent text-white"
                    : "text-ink-soft hover:bg-surface-soft"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="overflow-hidden rounded-card border border-line bg-surface">
            {mobileView === "file" ? (
              <div className="h-[60dvh]">{explorer}</div>
            ) : mobileView === "editor" ? (
              <div className="flex h-[60dvh] flex-col">{editorPane}</div>
            ) : mobileView === "preview" ? (
              <div className="h-[60dvh]">{previewPane}</div>
            ) : mobileView === "terminal" ? (
              <div className="h-[45dvh]">{bottomPane}</div>
            ) : (
              <div className="h-[60dvh] overflow-y-auto p-3">
                {devToolsPanel}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
