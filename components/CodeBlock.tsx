import { useMemo, type ReactNode } from "react";

/**
 * Tampilan kode read-only di jendela gelap (motif jendela kode Codexa).
 * Highlight ringan dibuat dengan tokenizer satu pass agar tidak ada
 * penggantian berantai yang merusak markup. Warna dibatasi: ungu untuk
 * tag/kata kunci, biru untuk atribut/properti, kuning untuk string,
 * abu lavender untuk komentar, merah muda untuk angka.
 */

const TOKEN_COLORS = {
  comment: "#8a84a3",
  tag: "#c4b5fd",
  attr: "#93c5fd",
  string: "#fbbf24",
  number: "#f0abfc",
  text: "#e9e6f5",
} as const;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function tokenize(
  code: string,
  pattern: RegExp,
  classify: (match: RegExpExecArray) => keyof typeof TOKEN_COLORS,
): ReactNode[] {
  // Salinan lokal per panggilan: pola global di level modul memakai
  // lastIndex yang bisa berubah, jadi jangan pakai objek yang sama.
  const re = new RegExp(pattern.source, pattern.flags);
  const nodes: ReactNode[] = [];
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code)) !== null) {
    if (m.index > last) {
      nodes.push(
        <span key={key++} style={{ color: TOKEN_COLORS.text }}>
          {code.slice(last, m.index)}
        </span>,
      );
    }
    const kind = classify(m);
    nodes.push(
      <span
        key={key++}
        style={{ color: TOKEN_COLORS[kind] }}
        dangerouslySetInnerHTML={{ __html: escapeHtml(m[0]) }}
      />,
    );
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex += 1;
  }
  if (last < code.length) {
    nodes.push(
      <span key={key++} style={{ color: TOKEN_COLORS.text }}>
        {code.slice(last)}
      </span>,
    );
  }
  return nodes;
}

const HTML_PATTERN =
  /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z][\w-]*)|((?:[\w-]+)(?==))|("[^"]*"|'[^']*')/g;

const CSS_PATTERN =
  /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|([\w-]+)(?=\s*:)|(\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw)?\b)/g;

const JS_PATTERN =
  /(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*'|`[^`]*`)|(\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|typeof|await|async|import|export|from|default|try|catch|finally|throw|null|undefined|true|false|this)\b)|(\b\d+(?:\.\d+)?\b)/g;

function highlight(code: string, language: "html" | "css" | "javascript"): ReactNode[] {
  if (language === "css") {
    return tokenize(code, CSS_PATTERN, (m) => {
      if (m[1]) return "comment";
      if (m[2]) return "string";
      if (m[3]) return "attr";
      return "number";
    });
  }
  if (language === "javascript") {
    return tokenize(code, JS_PATTERN, (m) => {
      if (m[1] || m[2]) return "comment";
      if (m[3]) return "string";
      if (m[4]) return "tag";
      return "number";
    });
  }
  return tokenize(code, HTML_PATTERN, (m) => {
    if (m[1]) return "comment";
    if (m[2]) return "tag";
    if (m[3]) return "attr";
    return "string";
  });
}

const LANGUAGE_LABEL: Record<"html" | "css" | "javascript", string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

const LANGUAGE_DOT: Record<string, string> = {
  html: "var(--color-chip-html)",
  css: "var(--color-chip-css)",
  javascript: "var(--color-chip-js)",
};

export default function CodeBlock({
  language,
  code,
  filename,
  activeLine = null,
}: {
  language: "html" | "css" | "javascript";
  code: string;
  filename?: string;
  /** Nomor baris 1-based yang disorot (dipakai narator), null kalau tidak ada. */
  activeLine?: number | null;
}) {
  const lines = useMemo(
    () => code.split("\n").map((line) => highlight(line, language)),
    [code, language],
  );
  return (
    <div className="sheen-dark overflow-hidden rounded-2xl bg-[#211d33]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: LANGUAGE_DOT[language] }}
          aria-hidden="true"
        />
        <span className="font-mono text-xs text-white/70">
          {filename ?? LANGUAGE_LABEL[language]}
        </span>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed">
        <code className="block whitespace-pre">
          {lines.map((nodes, index) => (
            <span
              key={index}
              className={`-mx-2 block rounded px-2 ${
                activeLine === index + 1 ? "bg-accent/40" : ""
              }`}
            >
              {nodes.length > 0 ? nodes : " "}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
