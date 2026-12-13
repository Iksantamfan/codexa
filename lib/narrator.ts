import type { LessonExample } from "@/lib/curriculum";
import { DICTIONARY_ENTRIES } from "@/lib/dictionary";

/**
 * Narator Baris Kode (Mode Dengar, fitur round-4 no 3).
 * Semua logika di sini murni dan bisa diuji Node: pemetaan baris kode
 * ke penjelasan kamus yang sudah dirangkum dari kurikulum, plus
 * penyusunan teks yang dibacakan. Tidak ada penjelasan baru yang
 * dikarang; penjelasan selalu berasal dari entri kamus atau dari
 * isi baris kode itu sendiri (nama tag, properti, teks).
 */

export type NarrationStep = {
  /** Nomor baris 1-based di contoh, dipakai untuk sorotan di CodeBlock. */
  lineNo: number;
  lineText: string;
  /** Teks yang dibacakan untuk baris ini. */
  speech: string;
  entryId: string | null;
  entryTerm: string | null;
  /** Penjelasan lengkap dari kamus, untuk ditampilkan di panel. */
  explanation: string | null;
};

export type Narration = {
  /** Dibacakan dulu sebelum baris kode, dari catatan contoh atau deskripsi pelajaran. */
  intro: string;
  steps: NarrationStep[];
};

const ENTRIES_BY_ID = new Map(DICTIONARY_ENTRIES.map((e) => [e.id, e]));

/** Ambil kalimat pertama saja supaya narasi per baris tetap singkat. */
export function firstSentence(text: string): string {
  const trimmed = text.trim();
  const match = trimmed.match(/^[^.!?]+[.!?]/);
  return match ? match[0].trim() : trimmed;
}

function truncate(text: string, max = 60): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trim();
}

function entryExplanation(entryId: string): {
  entryId: string;
  entryTerm: string;
  explanation: string;
} | null {
  const entry = ENTRIES_BY_ID.get(entryId);
  if (!entry) return null;
  return {
    entryId: entry.id,
    entryTerm: entry.term,
    explanation: entry.explanation,
  };
}

/* ---------------- HTML ---------------- */

const HTML_TAG_ENTRY: Record<string, string> = {
  h1: "heading",
  h2: "heading",
  h3: "heading",
  h4: "heading",
  h5: "heading",
  h6: "heading",
  p: "p",
  a: "a",
  img: "img",
  ul: "list",
  ol: "list",
  li: "list",
  table: "table",
  tr: "table",
  th: "table",
  td: "table",
  caption: "table",
  thead: "table",
  tbody: "table",
  tfoot: "table",
  form: "form",
  label: "form",
  input: "form",
  button: "form",
  select: "form",
  textarea: "form",
  div: "div-span",
  span: "div-span",
  header: "semantic",
  main: "semantic",
  footer: "semantic",
  nav: "semantic",
  section: "semantic",
  article: "semantic",
  aside: "semantic",
  html: "html-tag",
  head: "head",
  title: "title",
  body: "body",
};

function stripTags(line: string): string {
  return line.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function describeHtmlLine(line: string): Omit<NarrationStep, "lineNo" | "lineText" | "speech"> & {
  spoken: string;
} {
  const trimmed = line.trim();
  if (/^<!doctype/i.test(trimmed)) {
    const found = entryExplanation("doctype");
    return {
      spoken: found
        ? `Baris deklarasi dokumen. ${firstSentence(found.explanation)}`
        : "Baris deklarasi dokumen.",
      entryId: found?.entryId ?? null,
      entryTerm: found?.entryTerm ?? null,
      explanation: found?.explanation ?? null,
    };
  }
  const comment = trimmed.match(/^<!--\s*(.*?)\s*-->$/);
  if (comment) {
    return {
      spoken: `Catatan: ${truncate(comment[1])}.`,
      entryId: null,
      entryTerm: null,
      explanation: null,
    };
  }
  const tagMatch = trimmed.match(/<\/?([a-zA-Z][\w-]*)/);
  if (!tagMatch) {
    const text = stripTags(trimmed);
    return {
      spoken: text ? `Teks: ${truncate(text)}.` : trimmed,
      entryId: null,
      entryTerm: null,
      explanation: null,
    };
  }
  const tag = tagMatch[1].toLowerCase();
  const isClosing = trimmed.startsWith("</");
  const found = entryExplanation(HTML_TAG_ENTRY[tag] ?? "");
  const tail = found ? ` ${firstSentence(found.explanation)}` : "";
  const innerText = stripTags(trimmed);
  if (isClosing) {
    return {
      spoken: `Tag penutup ${tag}.${tail}`,
      entryId: found?.entryId ?? null,
      entryTerm: found?.entryTerm ?? null,
      explanation: found?.explanation ?? null,
    };
  }
  if (innerText) {
    return {
      spoken: `Tag ${tag} berisi ${truncate(innerText)}.${tail}`,
      entryId: found?.entryId ?? null,
      entryTerm: found?.entryTerm ?? null,
      explanation: found?.explanation ?? null,
    };
  }
  return {
    spoken: `Tag pembuka ${tag}.${tail}`,
    entryId: found?.entryId ?? null,
    entryTerm: found?.entryTerm ?? null,
    explanation: found?.explanation ?? null,
  };
}

/* ---------------- CSS ---------------- */

function cssPropertyEntry(
  property: string,
  value: string,
): string | null {
  const prop = property.toLowerCase();
  const val = value.toLowerCase();
  if (prop === "display") {
    if (val.includes("flex")) return "flexbox";
    if (val.includes("grid")) return "grid";
    return "display";
  }
  if (prop === "color" || prop === "background" || prop === "background-color")
    return "color-bg";
  if (
    prop === "font-size" ||
    prop === "font-family" ||
    prop === "font-weight"
  )
    return "font";
  if (prop === "text-align" || prop === "line-height") return "text-align";
  if (prop === "width" || prop === "height") return "width-height";
  if (prop.startsWith("padding")) return "padding";
  if (prop.startsWith("margin")) return "margin";
  if (prop.startsWith("border")) return "border";
  if (prop === "box-sizing") return "box-sizing";
  if (
    prop === "justify-content" ||
    prop === "align-items" ||
    prop === "flex-direction" ||
    prop === "flex-wrap" ||
    prop === "gap"
  )
    return "flexbox";
  if (
    prop.startsWith("grid-template") ||
    prop.startsWith("grid-column") ||
    prop.startsWith("grid-row")
  )
    return "grid";
  if (prop === "animation" || prop === "transform") return "keyframes";
  if (prop === "transition") return "transition-hover";
  return null;
}

function describeCssLine(line: string): Omit<NarrationStep, "lineNo" | "lineText" | "speech"> & {
  spoken: string;
} {
  const trimmed = line.trim();
  if (trimmed === "}") {
    return {
      spoken: "Penutup aturan.",
      entryId: null,
      entryTerm: null,
      explanation: null,
    };
  }
  const comment = trimmed.match(/^\/\*\s*(.*?)\s*\*\/$/);
  if (comment) {
    return {
      spoken: `Catatan: ${truncate(comment[1])}.`,
      entryId: null,
      entryTerm: null,
      explanation: null,
    };
  }
  if (/^@media\b/.test(trimmed)) {
    const found = entryExplanation("media");
    return {
      spoken: found
        ? `Aturan media, untuk layar dengan ukuran tertentu. ${firstSentence(found.explanation)}`
        : "Aturan media, untuk layar dengan ukuran tertentu.",
      entryId: found?.entryId ?? null,
      entryTerm: found?.entryTerm ?? null,
      explanation: found?.explanation ?? null,
    };
  }
  if (/^@keyframes\b/.test(trimmed)) {
    const found = entryExplanation("keyframes");
    return {
      spoken: found
        ? `Aturan keyframes, untuk animasi. ${firstSentence(found.explanation)}`
        : "Aturan keyframes, untuk animasi.",
      entryId: found?.entryId ?? null,
      entryTerm: found?.entryTerm ?? null,
      explanation: found?.explanation ?? null,
    };
  }
  if (/^(from|to|\d+%)\s*\{$/.test(trimmed)) {
    const found = entryExplanation("keyframes");
    const stage = trimmed.startsWith("from")
      ? "awal"
      : trimmed.startsWith("to")
        ? "akhir"
        : trimmed.replace(/\s*\{$/, "");
    return {
      spoken: found
        ? `Tahap ${stage} animasi. ${firstSentence(found.explanation)}`
        : `Tahap ${stage} animasi.`,
      entryId: found?.entryId ?? null,
      entryTerm: found?.entryTerm ?? null,
      explanation: found?.explanation ?? null,
    };
  }
  const selectorMatch = trimmed.match(/^([.#*]?[\w-]+(?::[\w-]+)?)\s*\{$/);
  if (selectorMatch) {
    const selector = selectorMatch[1];
    let entryId: string | null = null;
    let spoken = `Aturan untuk ${selector}.`;
    if (selector.includes(":hover")) {
      entryId = "transition-hover";
      spoken = `Aturan saat kursor menyentuh ${selector.replace(":hover", "")}.`;
    } else if (selector === "*") {
      entryId = "selector-elemen";
      spoken = "Aturan untuk semua elemen.";
    } else if (selector.startsWith(".")) {
      entryId = "selector-class";
    } else if (selector.startsWith("#")) {
      entryId = "selector-id";
    } else {
      entryId = "selector-elemen";
    }
    const found = entryId ? entryExplanation(entryId) : null;
    return {
      spoken: found ? `${spoken} ${firstSentence(found.explanation)}` : spoken,
      entryId: found?.entryId ?? null,
      entryTerm: found?.entryTerm ?? null,
      explanation: found?.explanation ?? null,
    };
  }
  const propMatch = trimmed.match(/^([\w-]+)\s*:\s*(.+?);?\s*$/);
  if (propMatch) {
    const property = propMatch[1];
    const value = propMatch[2].replace(/;$/, "").trim();
    const entryId = cssPropertyEntry(property, value);
    const found = entryId ? entryExplanation(entryId) : null;
    return {
      spoken: found
        ? `Properti ${property}, nilainya ${truncate(value, 40)}. ${firstSentence(found.explanation)}`
        : `Properti ${property}, nilainya ${truncate(value, 40)}.`,
      entryId: found?.entryId ?? null,
      entryTerm: found?.entryTerm ?? null,
      explanation: found?.explanation ?? null,
    };
  }
  return {
    spoken: trimmed,
    entryId: null,
    entryTerm: null,
    explanation: null,
  };
}

/* ---------------- JavaScript ---------------- */

function describeJsLine(line: string): Omit<NarrationStep, "lineNo" | "lineText" | "speech"> & {
  spoken: string;
} {
  const trimmed = line.trim();
  if (trimmed === "}" || trimmed === "});" || trimmed === "})") {
    return {
      spoken: "Penutup blok.",
      entryId: null,
      entryTerm: null,
      explanation: null,
    };
  }
  const comment = trimmed.match(/^\/\/\s*(.*)$/);
  if (comment) {
    return {
      spoken: `Catatan: ${truncate(comment[1])}.`,
      entryId: null,
      entryTerm: null,
      explanation: null,
    };
  }
  let entryId: string | null = null;
  if (/console\.log\s*\(/.test(trimmed)) entryId = "console-log";
  else if (/document\.querySelector\s*\(/.test(trimmed))
    entryId = "queryselector";
  else if (/document\.createElement\s*\(/.test(trimmed))
    entryId = "createelement";
  else if (/addEventListener\s*\(/.test(trimmed)) entryId = "addeventlistener";
  else if (/\.textContent\b/.test(trimmed)) entryId = "textcontent";
  else if (/\.(map|filter)\s*\(/.test(trimmed)) entryId = "map-filter";
  else if (/\.(push|pop)\s*\(/.test(trimmed) || /\.length\b/.test(trimmed))
    entryId = "array";
  else if (/\basync\b/.test(trimmed) || /\bawait\b/.test(trimmed) || /\bfetch\s*\(/.test(trimmed))
    entryId = "async-await";
  else if (/setTimeout\s*\(/.test(trimmed)) entryId = "settimeout";
  else if (/^\s*function\b/.test(trimmed) || /\bfunction\s+\w+\s*\(/.test(trimmed))
    entryId = "function";
  else if (/=>/.test(trimmed)) entryId = "arrow";
  else if (/\btypeof\b/.test(trimmed)) entryId = "typeof";
  else if (/^\s*if\s*\(/.test(trimmed) || /^\s*}\s*else\b/.test(trimmed) || /^\s*else\b/.test(trimmed))
    entryId = "if-else";
  else if (/^\s*for\s*\(/.test(trimmed)) entryId = "for";
  else if (/^\s*while\s*\(/.test(trimmed)) entryId = "while";
  // Deklarasi dicek SEBELUM bentuk nilai di kanannya: `let daftar =
  // [1, 2]` itu pertama-tama deklarasi variabel, bukan sekadar
  // "array". Sebaliknya properti objek (`nama: "Budi",` atau
  // `obj.prop = ...`) tetap masuk "object".
  else if (/^\s*(let|const|var)\b/.test(trimmed)) entryId = "let-const";
  else if (/=\s*\[/.test(trimmed)) entryId = "array";
  else if (/=\s*\{/.test(trimmed)) entryId = "object";
  else if (/^[\w$]+\s*:\s*.+,$/.test(trimmed)) entryId = "object";
  else if (/^[\w$]+\s*\.\w+\s*=/.test(trimmed)) entryId = "object";
  // `return` tidak punya entri kamus sendiri: jangan dipetakan ke
  // "function" (dulu begitu), biarkan tanpa entri supaya narasi
  // membacakan barisnya apa adanya.
  else if (/===|!==|>=|<=/.test(trimmed)) entryId = "operator-perbandingan";
  else if (/&&|\|\|/.test(trimmed)) entryId = "operator-logika";
  else if (/[+\-*/%]=?\s*[^=]/.test(trimmed) && /[a-zA-Z0-9_)\]]\s*[+\-*/%]\s*[a-zA-Z0-9_("]/.test(trimmed))
    entryId = "operator-aritmatika";

  const found = entryId ? entryExplanation(entryId) : null;
  if (found) {
    let prefix = "";
    const propLine = trimmed.match(/^([\w$]+)\s*:\s*(.+?),\s*$/);
    if (propLine && entryId === "object") {
      prefix = `Properti ${propLine[1]}, nilainya ${truncate(propLine[2].replace(/["']/g, ""), 40)}. `;
    }
    const assignLine = trimmed.match(/^([\w$]+)\s*\.(\w+)\s*=\s*(.+?);\s*$/);
    if (assignLine && entryId === "object") {
      prefix = `Properti ${assignLine[2]} dari ${assignLine[1]} diubah menjadi ${truncate(assignLine[3].replace(/["']/g, ""), 40)}. `;
    }
    return {
      spoken: `${prefix}${firstSentence(found.explanation)}`,
      entryId: found.entryId,
      entryTerm: found.entryTerm,
      explanation: found.explanation,
    };
  }
  return {
    spoken: trimmed,
    entryId: null,
    entryTerm: null,
    explanation: null,
  };
}

/* ---------------- Perakit narasi ---------------- */

export function describeLine(
  line: string,
  language: "html" | "css" | "javascript",
): {
  spoken: string;
  entryId: string | null;
  entryTerm: string | null;
  explanation: string | null;
} {
  if (language === "html") return describeHtmlLine(line);
  if (language === "css") return describeCssLine(line);
  return describeJsLine(line);
}

/**
 * Susun narasi lengkap dari contoh pelajaran. Baris kosong dilewati
 * tapi nomor baris asli dipertahankan supaya sorotan di CodeBlock
 * tetap sejajar dengan kode.
 */
export function buildNarration(
  example: LessonExample,
  intro: string,
): Narration {
  const lines = example.code.split("\n");
  const steps: NarrationStep[] = [];
  lines.forEach((rawLine, index) => {
    if (rawLine.trim() === "") return;
    const described = describeLine(rawLine, example.language);
    steps.push({
      lineNo: index + 1,
      lineText: rawLine,
      speech: `Baris ${index + 1}. ${described.spoken}`,
      entryId: described.entryId,
      entryTerm: described.entryTerm,
      explanation: described.explanation,
    });
  });
  return { intro: intro.trim(), steps };
}
