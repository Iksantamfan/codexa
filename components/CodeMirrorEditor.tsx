"use client";

import { useEffect, useRef } from "react";
import type { WorkspaceLanguage } from "@/lib/workspace";

/**
 * Editor CodeMirror 6 untuk workspace.
 * Modul dimuat dinamis di client agar build SSR tetap aman.
 * Dokumen diganti hanya saat file aktif berganti (fileId berubah),
 * perubahan ketikan mengalir keluar lewat onChange tanpa memantul balik.
 */

const LANGUAGE_LABEL: Record<WorkspaceLanguage, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

export default function CodeMirrorEditor({
  fileId,
  fileName,
  language,
  initialContent,
  onChange,
}: {
  fileId: string;
  fileName: string;
  language: WorkspaceLanguage;
  initialContent: string;
  onChange: (content: string) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<import("@codemirror/view").EditorView | null>(null);
  const langCompartmentRef =
    useRef<import("@codemirror/state").Compartment | null>(null);
  const onChangeRef = useRef(onChange);
  const readyRef = useRef(false);
  const contentRef = useRef(initialContent);
  useEffect(() => {
    onChangeRef.current = onChange;
    contentRef.current = initialContent;
  });

  useEffect(() => {
    let cancelled = false;
    let view: import("@codemirror/view").EditorView | null = null;

    async function setup() {
      const [
        { EditorState, Compartment },
        { EditorView, keymap, lineNumbers, highlightActiveLineGutter, highlightSpecialChars, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightActiveLine },
        { defaultKeymap, history, historyKeymap, indentWithTab },
        { bracketMatching, foldGutter, indentOnInput, syntaxHighlighting, defaultHighlightStyle },
        { closeBrackets, autocompletion },
        { highlightSelectionMatches },
        { html },
        { css },
        { javascript },
        { oneDark },
      ] = await Promise.all([
        import("@codemirror/state"),
        import("@codemirror/view"),
        import("@codemirror/commands"),
        import("@codemirror/language"),
        import("@codemirror/autocomplete"),
        import("@codemirror/search"),
        import("@codemirror/lang-html"),
        import("@codemirror/lang-css"),
        import("@codemirror/lang-javascript"),
        import("@codemirror/theme-one-dark"),
      ]);
      if (cancelled || !hostRef.current) return;

      const langCompartment = new Compartment();
      langCompartmentRef.current = langCompartment;
      const langExt =
        language === "html" ? html() : language === "css" ? css() : javascript();

      const updateListener = EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          onChangeRef.current(update.state.doc.toString());
        }
      });

      const state = EditorState.create({
        doc: contentRef.current,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightSpecialChars(),
          history(),
          foldGutter(),
          drawSelection(),
          dropCursor(),
          EditorState.allowMultipleSelections.of(true),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          autocompletion(),
          rectangularSelection(),
          crosshairCursor(),
          highlightActiveLine(),
          highlightSelectionMatches(),
          keymap.of([...defaultKeymap, indentWithTab, ...historyKeymap]),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          langCompartment.of(langExt),
          oneDark,
          updateListener,
          EditorView.lineWrapping,
          EditorView.theme({
            "&": { fontSize: "13px", height: "100%" },
            ".cm-scroller": { fontFamily: "var(--font-mono)", overflow: "auto" },
            ".cm-content": { padding: "12px 0" },
            ".cm-gutters": { backgroundColor: "transparent", borderRight: "1px solid rgb(255 255 255 / 0.08)" },
          }),
        ],
      });

      view = new EditorView({ state, parent: hostRef.current });
      viewRef.current = view;
      readyRef.current = true;
    }

    setup();
    return () => {
      cancelled = true;
      readyRef.current = false;
      view?.destroy();
      viewRef.current = null;
    };
    // Sengaja sekali saat mount: ganti dokumen diatur efek terpisah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ganti dokumen saat file aktif berganti.
  useEffect(() => {
    const view = viewRef.current;
    if (!view || !readyRef.current) return;
    const current = view.state.doc.toString();
    if (current !== initialContent) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: initialContent },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileId]);

  // Ganti bahasa saat file aktif berganti bahasa.
  useEffect(() => {
    const view = viewRef.current;
    const compartment = langCompartmentRef.current;
    if (!view || !compartment || !readyRef.current) return;
    void import("@codemirror/lang-html").then(async ({ html }) => {
      const { css } = await import("@codemirror/lang-css");
      const { javascript } = await import("@codemirror/lang-javascript");
      if (!viewRef.current) return;
      const ext =
        language === "html" ? html() : language === "css" ? css() : javascript();
      viewRef.current.dispatch({ effects: compartment.reconfigure(ext) });
    });
  }, [language, fileId]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#211d33]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2">
        <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
        <span className="truncate font-mono text-xs text-white/70">
          {fileName} · {LANGUAGE_LABEL[language]}
        </span>
      </div>
      <div ref={hostRef} className="min-h-0 flex-1 overflow-hidden" />
    </div>
  );
}
