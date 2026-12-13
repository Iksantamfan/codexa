"use client";

import { useEffect, useRef } from "react";
import "@xterm/xterm/css/xterm.css";
import { formatFriendlyError } from "@/lib/friendly-errors";
import type { WorkspaceFile } from "@/lib/workspace";

/**
 * Terminal workspace berbasis xterm.js.
 * Ini runtime JavaScript di browser, BUKAN shell OS asli: perintah yang
 * tersedia hanya perintah belajar (help, ls, cat, run, clear, echo).
 * Kode JavaScript dijalankan di Web Worker yang terisolasi, dengan
 * batas waktu 5 detik dan penangkapan error.
 */

const WORKER_CODE = `
self.onmessage = function (e) {
  var code = e.data.code;
  function fmt(v) {
    try { return typeof v === "object" ? JSON.stringify(v) : String(v); }
    catch (err) { return String(v); }
  }
  ["log", "info", "warn", "error"].forEach(function (m) {
    console[m] = function () {
      var args = Array.prototype.slice.call(arguments).map(fmt);
      self.postMessage({ type: m, text: args.join(" ") });
    };
  });
  try {
    var result = new Function(code)();
    if (result !== undefined) {
      self.postMessage({ type: "result", text: "=> " + fmt(result) });
    }
    self.postMessage({ type: "done" });
  } catch (err) {
    self.postMessage({ type: "error", text: "Error: " + err.message });
    self.postMessage({ type: "done" });
  }
};
`;

const PROMPT = "codexa $ ";
const RUN_TIMEOUT_MS = 5000;

export default function WorkspaceTerminal({
  files,
  activeFileName,
  onRunSuccess,
}: {
  files: WorkspaceFile[];
  activeFileName: string | null;
  /** Dipanggil saat `run` selesai tanpa error, untuk Mesin Waktu. */
  onRunSuccess?: (fileName: string, code: string) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const filesRef = useRef(files);
  const activeRef = useRef(activeFileName);
  const onRunSuccessRef = useRef(onRunSuccess);
  useEffect(() => {
    filesRef.current = files;
    activeRef.current = activeFileName;
    onRunSuccessRef.current = onRunSuccess;
  });

  useEffect(() => {
    let cancelled = false;
    let term: import("@xterm/xterm").Terminal | null = null;
    let fitAddon: import("@xterm/addon-fit").FitAddon | null = null;
    let observer: ResizeObserver | null = null;
    let currentWorker: Worker | null = null;
    let currentBlobUrl: string | null = null;
    // Dipanggil Ctrl+C untuk menghentikan worker yang sedang jalan.
    let terminateCurrent: (() => void) | null = null;

    const input = { value: "" };
    const history: string[] = [];
    let historyIndex = -1;

    function writeLine(text: string) {
      term?.writeln(text);
    }

    function showPrompt() {
      term?.write(PROMPT);
    }

    function runJs(code: string, label: string) {
      if (currentWorker) {
        writeLine("Masih ada kode yang berjalan, tunggu sebentar.");
        return;
      }
      writeLine(`Menjalankan ${label} di Web Worker...`);
      let worker: Worker;
      let blobUrl: string;
      try {
        const blob = new Blob([WORKER_CODE], { type: "text/javascript" });
        blobUrl = URL.createObjectURL(blob);
        worker = new Worker(blobUrl);
      } catch {
        writeLine("Error: Web Worker tidak tersedia di browser ini.");
        showPrompt();
        return;
      }
      currentWorker = worker;
      currentBlobUrl = blobUrl;
      let hadError = false;
      // Satu worker, satu hasil: setelah selesai (done/error/timeout)
      // pesan susulan diabaikan supaya onRunSuccess tidak terpanggil
      // ganda dan currentWorker tidak menunjuk worker lama.
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        window.clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(blobUrl);
        if (currentBlobUrl === blobUrl) currentBlobUrl = null;
        if (currentWorker === worker) currentWorker = null;
      };
      const timer = window.setTimeout(() => {
        hadError = true;
        finish();
        terminateCurrent = null;
        writeLine("Waktu habis (5 detik), eksekusi dihentikan.");
        showPrompt();
      }, RUN_TIMEOUT_MS);
      terminateCurrent = () => {
        if (finished) return;
        hadError = true;
        finish();
        writeLine("Eksekusi dihentikan (Ctrl+C).");
        showPrompt();
      };
      worker.onmessage = (e: MessageEvent) => {
        if (finished) return;
        const data = e.data as { type: string; text?: string };
        if (data.type === "done") {
          finish();
          terminateCurrent = null;
          if (!hadError) onRunSuccessRef.current?.(label, code);
          showPrompt();
          return;
        }
        if (data.type === "error") hadError = true;
        writeLine(
          data.type === "error"
            ? formatFriendlyError(data.text ?? "")
            : (data.text ?? ""),
        );
      };
      worker.onerror = () => {
        if (finished) return;
        hadError = true;
        finish();
        terminateCurrent = null;
        writeLine("Error: gagal menjalankan kode.");
        showPrompt();
      };
      worker.postMessage({ code });
    }

    function execute(raw: string) {
      const line = raw.trim();
      if (line) {
        history.unshift(line);
        if (history.length > 50) history.pop();
      }
      historyIndex = -1;
      const [cmd, ...rest] = line.split(/\s+/).filter(Boolean);
      const arg = rest.join(" ");
      switch (cmd) {
        case "":
          break;
        case "help":
          writeLine("Perintah yang tersedia:");
          writeLine("  help        - tampilkan daftar perintah ini");
          writeLine("  ls          - lihat daftar file di workspace");
          writeLine("  cat <file>  - tampilkan isi file");
          writeLine("  run [file]  - jalankan file JavaScript (default: file aktif)");
          writeLine("  echo <teks> - tampilkan teks");
          writeLine("  clear       - bersihkan layar terminal");
          writeLine("  about       - tentang terminal ini");
          break;
        case "ls":
          if (filesRef.current.length === 0) {
            writeLine("Belum ada file. Buat file baru dari File Explorer.");
          } else {
            filesRef.current.forEach((f) => {
              const mark = f.name === activeRef.current ? " *" : "";
              writeLine(`  ${f.name}${mark}`);
            });
            writeLine("(* = file aktif di editor)");
          }
          break;
        case "cat": {
          if (!arg) {
            writeLine("Pakai: cat <nama file>, contoh: cat index.html");
            break;
          }
          const file = filesRef.current.find((f) => f.name === arg);
          if (!file) {
            writeLine(`File tidak ditemukan: ${arg}`);
            break;
          }
          writeLine(`--- ${file.name} ---`);
          file.content.split("\n").forEach((l) => writeLine(l));
          writeLine(`--- akhir ${file.name} ---`);
          break;
        }
        case "run": {
          const target =
            arg ||
            (activeRef.current && activeRef.current.endsWith(".js")
              ? activeRef.current
              : "");
          if (!target) {
            writeLine("Pakai: run <file.js>. File aktif bukan JavaScript.");
            break;
          }
          const file = filesRef.current.find((f) => f.name === target);
          if (!file) {
            writeLine(`File tidak ditemukan: ${target}`);
            break;
          }
          if (file.language !== "javascript") {
            writeLine("run hanya bisa menjalankan file JavaScript (.js).");
            break;
          }
          runJs(file.content, file.name);
          return;
        }
        case "echo":
          writeLine(arg);
          break;
        case "clear":
          term?.clear();
          break;
        case "about":
          writeLine("Terminal Codexa: runtime JavaScript di browser.");
          writeLine("Kode berjalan terisolasi di Web Worker, bukan shell OS.");
          writeLine("Perintah file (ls, cat) hanya membaca file workspace.");
          break;
        default:
          writeLine(
            `Perintah tidak dikenal: ${cmd}. Ketik help untuk daftar perintah.`,
          );
      }
      showPrompt();
    }

    async function setup() {
      const [{ Terminal }, { FitAddon }] = await Promise.all([
        import("@xterm/xterm"),
        import("@xterm/addon-fit"),
      ]);
      if (cancelled || !hostRef.current) return;
      term = new Terminal({
        cursorBlink: true,
        fontSize: 13,
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        theme: {
          background: "#211d33",
          foreground: "#e6e3f2",
          cursor: "#a78bfa",
          selectionBackground: "rgba(109, 40, 217, 0.4)",
        },
      });
      fitAddon = new FitAddon();
      term.loadAddon(fitAddon);
      term.open(hostRef.current);
      fitAddon.fit();
      observer = new ResizeObserver(() => {
        try {
          fitAddon?.fit();
        } catch {
          // Abaikan saat terminal belum siap.
        }
      });
      observer.observe(hostRef.current);

      writeLine("Terminal Codexa");
      writeLine("Ini runtime JavaScript di browser, bukan shell OS asli.");
      writeLine("Ketik help untuk daftar perintah. Coba: run script.js");
      showPrompt();

      term.onData((data: string) => {
        if (!term) return;
        // onData bisa datang sebagai satu karakter, urutan escape
        // (panah atas/bawah), atau tempelan multi-karakter (paste).
        // Urutan escape ditangani utuh dulu, sisanya diproses per
        // karakter supaya paste tidak masuk sebagai satu gumpalan.
        if (data === "\x1b[A" || data === "\x1b[B") {
          if (data === "\x1b[A") {
            if (history.length > 0) {
              historyIndex = Math.min(historyIndex + 1, history.length - 1);
              const value = history[historyIndex];
              term.write("\r\x1b[K" + PROMPT + value);
              input.value = value;
            }
          } else {
            if (historyIndex > 0) {
              historyIndex -= 1;
              const value = history[historyIndex];
              term.write("\r\x1b[K" + PROMPT + value);
              input.value = value;
            } else if (historyIndex === 0) {
              historyIndex = -1;
              input.value = "";
              term.write("\r\x1b[K" + PROMPT);
            }
          }
          return;
        }
        let prevCR = false;
        for (const ch of data) {
          // Paste "baris\r\n": \n setelah \r bukan Enter kedua.
          if (ch === "\n" && prevCR) {
            prevCR = false;
            continue;
          }
          prevCR = ch === "\r";
          handleChar(ch);
        }
      });

      function handleChar(data: string) {
        if (!term) return;
        if (data === "\r" || data === "\n") {
          term.write("\r\n");
          const line = input.value;
          input.value = "";
          execute(line);
          return;
        }
        if (data === "\x7f") {
          if (input.value.length > 0) {
            input.value = input.value.slice(0, -1);
            term.write("\b \b");
          }
          return;
        }
        if (data === "\x03") {
          // Ctrl+C: hentikan worker yang sedang jalan (timer ikut
          // dibersihkan lewat flag finished), lalu prompt baru.
          if (terminateCurrent) {
            terminateCurrent();
            terminateCurrent = null;
            input.value = "";
            return;
          }
          input.value = "";
          term.write("^C\r\n");
          showPrompt();
          return;
        }
        if (data === "\x0c") {
          term.clear();
          showPrompt();
          return;
        }
        if (data >= " " && data !== "\x1b") {
          input.value += data;
          term.write(data);
        }
      }
    }

    setup();
    return () => {
      cancelled = true;
      observer?.disconnect();
      currentWorker?.terminate();
      if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
      currentBlobUrl = null;
      currentWorker = null;
      term?.dispose();
      term = null;
    };
  }, []);

  return <div ref={hostRef} className="h-full w-full overflow-hidden bg-[#211d33]" />;
}
