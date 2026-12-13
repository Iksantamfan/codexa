/**
 * Rapikan Kode Otomatis: format indentasi HTML, CSS, dan JavaScript.
 *
 * Semua fungsi di sini murni dan tidak memakai DOM browser, supaya
 * logikanya bisa diuji dengan Node. Aturan utamanya: hanya whitespace
 * yang berubah, isi kode tidak pernah diubah. Tag yang tidak ditutup
 * atau kode yang rusak tetap diformat sebisanya, bukan gagal total.
 * Pengecualian yang sengaja: tag penutup yang hilang tidak ditambah,
 * dan isi <pre> serta <textarea> tidak disentuh sama sekali karena
 * whitespace di dalamnya bermakna.
 */

export type FormatLanguage = "html" | "css" | "javascript";

// Pemindai tag HTML dipakai bersama dengan tag-pair dan
// dom-visualizer (satu definisi VOID_TAGS/RAW_TAGS/findTagEnd).
import { RAW_TAGS, VOID_TAGS, findTagEnd } from "./tag-pair";

/** Tag yang boleh tetap satu baris bersama teks di sekitarnya. */
const INLINE_TAGS = new Set([
  "a",
  "abbr",
  "b",
  "bdi",
  "bdo",
  "br",
  "cite",
  "code",
  "data",
  "dfn",
  "em",
  "i",
  "kbd",
  "mark",
  "q",
  "rp",
  "rt",
  "ruby",
  "s",
  "samp",
  "small",
  "span",
  "strong",
  "sub",
  "sup",
  "time",
  "u",
  "var",
  "wbr",
  "img",
  "input",
  "label",
  "select",
  "textarea",
  "button",
]);

/** Runtuhkan rangkaian whitespace jadi satu spasi. */
function collapseWs(raw: string): string {
  return raw.replace(/\s+/g, " ");
}

type HtmlToken =
  | { kind: "text"; raw: string }
  | { kind: "comment"; raw: string }
  | { kind: "doctype"; raw: string }
  | { kind: "open"; tag: string; attrs: string; raw: string }
  | { kind: "close"; tag: string; raw: string }
  | { kind: "void"; tag: string; attrs: string; raw: string }
  | {
      kind: "rawelement";
      tag: string;
      attrs: string;
      content: string;
      closed: boolean;
      raw: string;
    };

function tokenizeHtml(code: string): HtmlToken[] {
  const tokens: HtmlToken[] = [];
  let i = 0;
  const len = code.length;
  const pushText = (raw: string) => {
    if (raw) tokens.push({ kind: "text", raw });
  };
  while (i < len) {
    const lt = code.indexOf("<", i);
    if (lt === -1) {
      pushText(code.slice(i));
      break;
    }
    if (lt > i) pushText(code.slice(i, lt));
    if (code.startsWith("<!--", lt)) {
      const end = code.indexOf("-->", lt + 4);
      const raw = end === -1 ? code.slice(lt) : code.slice(lt, end + 3);
      tokens.push({ kind: "comment", raw });
      i = end === -1 ? len : end + 3;
      continue;
    }
    if (/^<!/i.test(code.slice(lt, lt + 9))) {
      const end = findTagEnd(code, lt);
      const raw = end === -1 ? code.slice(lt) : code.slice(lt, end + 1);
      tokens.push({ kind: "doctype", raw });
      i = end === -1 ? len : end + 1;
      continue;
    }
    const gt = findTagEnd(code, lt);
    if (gt === -1) {
      pushText(code.slice(lt));
      break;
    }
    const inner = code.slice(lt + 1, gt);
    const raw = code.slice(lt, gt + 1);
    i = gt + 1;
    const trimmed = inner.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("/")) {
      const tag = trimmed
        .slice(1)
        .trim()
        .toLowerCase()
        .split(/\s+/)[0] ?? "";
      if (/^[a-z][a-z0-9-]*$/.test(tag)) {
        tokens.push({ kind: "close", tag, raw });
      }
      continue;
    }
    const selfClosing = trimmed.endsWith("/");
    const body = selfClosing ? trimmed.slice(0, -1).trim() : trimmed;
    const spaceAt = body.search(/\s/);
    const tag = (spaceAt === -1 ? body : body.slice(0, spaceAt)).toLowerCase();
    if (!/^[a-z][a-z0-9-]*$/.test(tag)) {
      pushText(raw);
      continue;
    }
    const attrs = spaceAt === -1 ? "" : body.slice(spaceAt + 1);
    if (selfClosing || VOID_TAGS.has(tag)) {
      tokens.push({ kind: "void", tag, attrs, raw });
      continue;
    }
    // Isi script, style, pre, dan textarea dibaca mentah sampai tag
    // penutupnya, supaya "<" di dalamnya tidak dibaca sebagai tag.
    if (RAW_TAGS.has(tag)) {
      const closeRe = new RegExp(`</${tag}\\b`, "i");
      const rest = code.slice(i);
      const m = closeRe.exec(rest);
      if (!m) {
        tokens.push({
          kind: "rawelement",
          tag,
          attrs,
          content: rest,
          closed: false,
          raw: code.slice(lt),
        });
        i = len;
        continue;
      }
      const closeLt = i + m.index;
      const closeGt = findTagEnd(code, closeLt);
      if (closeGt === -1) {
        tokens.push({
          kind: "rawelement",
          tag,
          attrs,
          content: rest,
          closed: false,
          raw: code.slice(lt),
        });
        i = len;
        continue;
      }
      tokens.push({
        kind: "rawelement",
        tag,
        attrs,
        content: code.slice(i, closeLt),
        closed: true,
        raw: code.slice(lt, closeGt + 1),
      });
      i = closeGt + 1;
      continue;
    }
    tokens.push({ kind: "open", tag, attrs, raw });
  }
  return tokens;
}

type HtmlChild =
  | {
      kind: "element";
      tag: string;
      attrs: string;
      children: HtmlChild[];
      selfClosing: boolean;
      /** Isi mentah untuk script, style, pre, textarea. */
      rawContent: string | null;
      /** false kalau tag penutupnya tidak pernah ketemu. */
      closed: boolean;
    }
  | { kind: "text"; raw: string }
  | { kind: "raw"; raw: string };

function buildHtmlTree(tokens: HtmlToken[]): HtmlChild[] {
  const roots: HtmlChild[] = [];
  const stack: HtmlChild[] = [];
  const attach = (node: HtmlChild) => {
    const parent = stack.length > 0 ? stack[stack.length - 1] : null;
    if (parent && parent.kind === "element") {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  };
  for (const token of tokens) {
    switch (token.kind) {
      case "text":
        attach({ kind: "text", raw: token.raw });
        break;
      case "comment":
      case "doctype":
        attach({ kind: "raw", raw: token.raw });
        break;
      case "rawelement":
        attach({
          kind: "element",
          tag: token.tag,
          attrs: token.attrs,
          children: [],
          selfClosing: false,
          rawContent: token.content,
          closed: token.closed,
        });
        break;
      case "void":
        attach({
          kind: "element",
          tag: token.tag,
          attrs: token.attrs,
          children: [],
          selfClosing: true,
          rawContent: null,
          closed: true,
        });
        break;
      case "open": {
        const node: HtmlChild = {
          kind: "element",
          tag: token.tag,
          attrs: token.attrs,
          children: [],
          selfClosing: false,
          rawContent: null,
          closed: false,
        };
        attach(node);
        stack.push(node);
        break;
      }
      case "close": {
        // Buang frame sampai ketemu yang cocok. Tag penutup tanpa
        // pasangan tidak dibuang, tetap dicetak apa adanya.
        let found = -1;
        for (let s = stack.length - 1; s >= 0; s--) {
          const frame = stack[s];
          if (frame.kind === "element" && frame.tag === token.tag) {
            found = s;
            break;
          }
        }
        if (found === -1) {
          attach({ kind: "raw", raw: token.raw });
        } else {
          const frame = stack[found];
          if (frame.kind === "element") frame.closed = true;
          stack.length = found;
        }
        break;
      }
    }
  }
  return roots;
}

function openTagRaw(node: Extract<HtmlChild, { kind: "element" }>): string {
  const attrs = node.attrs.trim();
  const self = node.selfClosing ? " /" : "";
  return `<${node.tag}${attrs ? " " + attrs : ""}${self}>`;
}

/** Render anak elemen sebaris: teks dan elemen inline digabung. */
function renderInline(node: HtmlChild): string {
  if (node.kind === "text") return collapseWs(node.raw);
  if (node.kind === "raw") return node.raw.trim();
  const openRaw = openTagRaw(node);
  if (node.selfClosing) return openRaw;
  if (node.rawContent !== null) {
    // Isi pre dan textarea dicetak persis seperti aslinya.
    if (node.tag === "pre" || node.tag === "textarea") {
      const closeRaw = node.closed ? `</${node.tag}>` : "";
      return openRaw + node.rawContent + closeRaw;
    }
    const content =
      node.tag === "style"
        ? formatCss(node.rawContent)
        : formatJs(node.rawContent);
    const closeRaw = node.closed ? `</${node.tag}>` : "";
    return openRaw + content.trim() + closeRaw;
  }
  const inner = node.children.map(renderInline).join("");
  const closeRaw = node.closed ? `</${node.tag}>` : "";
  return openRaw + inner.trim() + closeRaw;
}

function renderNode(node: HtmlChild, depth: number): string[] {
  const pad = "  ".repeat(depth);
  if (node.kind === "raw") return [pad + node.raw.trim()];
  if (node.kind === "text") {
    const t = collapseWs(node.raw).trim();
    return t ? [pad + t] : [];
  }
  const openRaw = openTagRaw(node);
  if (node.selfClosing) return [pad + openRaw];
  if (node.rawContent !== null) {
    // Isi pre dan textarea dicetak persis seperti aslinya, tanpa
    // baris baru tambahan: whitespace di dalamnya bermakna dan
    // baris baru sebelum </pre> akan mengubah tampilan.
    if (node.tag === "pre" || node.tag === "textarea") {
      const closeRaw = node.closed ? `</${node.tag}>` : "";
      return [pad + openRaw + node.rawContent + closeRaw];
    }
    const closeRaw = `</${node.tag}>`;
    const content =
      node.tag === "style"
        ? formatCss(node.rawContent)
        : formatJs(node.rawContent);
    const contentLines = content === "" ? [] : content.split("\n");
    const inner = contentLines.map((line) =>
      line === "" ? "" : "  ".repeat(depth + 1) + line,
    );
    const lines = [pad + openRaw, ...inner];
    if (node.closed) lines.push(pad + closeRaw);
    return lines;
  }
  const kids = node.children;
  // Sebaris hanya kalau isinya teks dan elemen inline saja, dan
  // ada teksnya: wadah yang hanya berisi elemen (misal div berisi
  // img) lebih enak dibaca kalau tiap anak di baris sendiri.
  const hasBlockChild = kids.some(
    (c) => c.kind === "element" && !INLINE_TAGS.has(c.tag),
  );
  const hasTextChild = kids.some(
    (c) => c.kind === "text" && collapseWs(c.raw).trim() !== "",
  );
  if (!hasBlockChild && hasTextChild) {
    const inner = kids.map(renderInline).join("");
    const closeRaw = node.closed ? `</${node.tag}>` : "";
    return [pad + openRaw + inner.trim() + closeRaw];
  }
  const lines = [pad + openRaw];
  for (const child of kids) {
    if (child.kind === "text") {
      const t = collapseWs(child.raw).trim();
      if (t) lines.push("  ".repeat(depth + 1) + t);
    } else if (child.kind === "raw") {
      lines.push("  ".repeat(depth + 1) + child.raw.trim());
    } else {
      lines.push(...renderNode(child, depth + 1));
    }
  }
  if (node.closed) lines.push(pad + `</${node.tag}>`);
  return lines;
}

/** Rapikan indentasi HTML. Hanya whitespace yang berubah. */
export function formatHtml(code: string): string {
  const roots = buildHtmlTree(tokenizeHtml(code));
  const lines: string[] = [];
  for (const root of roots) lines.push(...renderNode(root, 0));
  return lines.join("\n");
}

/**
 * Rapikan indentasi CSS. Deklarasi dipisah satu per baris, kurung
 * kurawal menaikkan dan menurunkan tingkat. Isi string, komentar,
 * dan url(...) tidak dihitung sebagai pemisah.
 */
export function formatCss(code: string): string {
  const lines: string[] = [];
  let depth = 0;
  let parenDepth = 0;
  let buf = "";
  let inString: string | null = null;
  let inComment = false;
  // Normalisasi spasi setelah titik dua pemisah properti dan nilai
  // di deklarasi ("color:red" jadi "color: red"). Hanya titik dua
  // pertama yang disentuh, jadi nilai seperti url(http://x) aman.
  const normalizeDeclaration = (text: string): string => {
    if (depth === 0) return text;
    // Aturan @ (misal @media) dan selektor bukan deklarasi, jangan
    // disentuh. Custom property (--warna) diterima seperti properti
    // biasa.
    if (text.startsWith("@")) return text;
    const m = /^(--[a-zA-Z0-9-]+|[a-zA-Z-][a-zA-Z0-9-]*)\s*:\s*(.*)$/.exec(text);
    if (!m) return text;
    return `${m[1]}: ${m[2]}`;
  };
  const flush = () => {
    const t = normalizeDeclaration(buf.trim());
    if (t) lines.push("  ".repeat(depth) + t);
    buf = "";
  };
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1] ?? "";
    if (inComment) {
      buf += ch;
      if (ch === "*" && next === "/") {
        buf += next;
        i += 2;
        inComment = false;
        continue;
      }
      i++;
      continue;
    }
    if (inString) {
      buf += ch;
      if (ch === "\\") {
        buf += next;
        i += 2;
        continue;
      }
      if (ch === inString) inString = null;
      i++;
      continue;
    }
    if (ch === "/" && next === "*") {
      inComment = true;
      buf += "/*";
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = ch;
      buf += ch;
      i++;
      continue;
    }
    if (ch === "(") {
      parenDepth++;
      buf += ch;
      i++;
      continue;
    }
    if (ch === ")") {
      parenDepth = Math.max(0, parenDepth - 1);
      buf += ch;
      i++;
      continue;
    }
    if (ch === "{") {
      const rawSel = buf.trim();
      // Komentar yang menempel di depan selektor dipisah ke baris
      // sendiri supaya tidak menempel di baris selektor.
      const commentEnd = rawSel.lastIndexOf("*/");
      if (commentEnd !== -1) {
        const before = rawSel.slice(0, commentEnd + 2).trim();
        const sel = rawSel
          .slice(commentEnd + 2)
          .trim()
          .replace(/\s+/g, " ");
        if (before) lines.push("  ".repeat(depth) + before);
        lines.push("  ".repeat(depth) + sel + " {");
      } else {
        const sel = rawSel.replace(/\s+/g, " ");
        lines.push("  ".repeat(depth) + sel + " {");
      }
      buf = "";
      depth++;
      i++;
      continue;
    }
    if (ch === "}") {
      // Deklarasi terakhir tanpa titik koma tetap diberi titik koma
      // supaya hasil format seragam.
      const pending = buf.trim();
      if (
        depth > 0 &&
        pending !== "" &&
        !pending.endsWith(";") &&
        // Komentar penutup di akhir bukan deklarasi: titik koma
        // tidak boleh menempel setelah `*/`.
        !pending.endsWith("*/") &&
        /^(--[a-zA-Z0-9-]+|[a-zA-Z-][a-zA-Z0-9-]*)\s*:/.test(pending)
      ) {
        buf += ";";
      }
      flush();
      depth = Math.max(0, depth - 1);
      lines.push("  ".repeat(depth) + "}");
      i++;
      continue;
    }
    if (ch === ";" && parenDepth === 0) {
      buf += ";";
      flush();
      i++;
      continue;
    }
    buf += ch;
    i++;
  }
  flush();
  return lines.join("\n");
}

type JsScanState = { inBlockComment: boolean; inTemplate: boolean };

const JS_KEYWORDS_BEFORE_PAREN = new Set([
  "if",
  "for",
  "while",
  "switch",
  "catch",
]);

/**
 * Pindai satu baris JavaScript: hitung selisih semua kurung buka dan
 * tutup ({, [, () di luar string, komentar, dan template literal,
 * catat apakah baris diawali kurung tutup, dan hasilkan versi baris
 * dengan spasi token minimal ("if(a){" jadi "if (a) {"). State
 * komentar blok dan template literal dibawa antar baris karena
 * keduanya bisa menjangkau banyak baris.
 */
function scanJsLine(
  line: string,
  state: JsScanState,
): {
  delta: number;
  leadingClose: boolean;
  state: JsScanState;
  spaced: string;
} {
  let delta = 0;
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let { inBlockComment, inTemplate } = state;
  let spaced = "";
  const trimmedStart = line.trimStart();
  const leadingClose =
    !inBlockComment &&
    !inTemplate &&
    (trimmedStart.startsWith("}") ||
      trimmedStart.startsWith("]") ||
      trimmedStart.startsWith(")"));
  const lastEmitted = () =>
    spaced.length > 0 ? spaced[spaced.length - 1] : "";
  const isIdentChar = (ch: string) => /[a-zA-Z0-9_$]/.test(ch);
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const next = line[i + 1] ?? "";
    if (inLineComment) {
      spaced += line.slice(i);
      break;
    }
    if (inBlockComment) {
      spaced += ch;
      if (ch === "*" && next === "/") {
        spaced += next;
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inTemplate) {
      spaced += ch;
      if (ch === "\\") {
        spaced += next;
        i++;
        continue;
      }
      if (ch === "`") inTemplate = false;
      continue;
    }
    if (inSingle) {
      spaced += ch;
      if (ch === "\\") {
        spaced += next;
        i++;
        continue;
      }
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      spaced += ch;
      if (ch === "\\") {
        spaced += next;
        i++;
        continue;
      }
      if (ch === '"') inDouble = false;
      continue;
    }
    if (ch === "/" && next === "/") {
      inLineComment = true;
      spaced += line.slice(i);
      break;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      spaced += "/*";
      i++;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      spaced += ch;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      spaced += ch;
      continue;
    }
    if (ch === "`") {
      inTemplate = true;
      spaced += ch;
      continue;
    }
    if (ch === "(") {
      // Spasi setelah kata kunci: "if(" jadi "if (".
      const m = /(?:^|[^a-zA-Z0-9_$])(if|for|while|switch|catch)$/.exec(
        spaced,
      );
      if (m && JS_KEYWORDS_BEFORE_PAREN.has(m[1])) spaced += " ";
      spaced += ch;
      delta++;
      continue;
    }
    if (ch === "{") {
      // Spasi sebelum kurung buka setelah kata, ")" atau operator:
      // "function halo(){" jadi "function halo() {".
      const prev = lastEmitted();
      if (
        isIdentChar(prev) ||
        prev === ")" ||
        prev === "]" ||
        prev === ">" ||
        prev === "," ||
        prev === ":" ||
        prev === ";" ||
        prev === "="
      ) {
        spaced += " ";
      }
      spaced += ch;
      delta++;
      continue;
    }
    if (ch === "}" || ch === "]" || ch === ")") {
      spaced += ch;
      delta--;
      continue;
    }
    if (ch === "[" ) {
      spaced += ch;
      delta++;
      continue;
    }
    if (isIdentChar(ch) && lastEmitted() === "}") {
      // "}else" jadi "} else".
      spaced += " ";
    }
    spaced += ch;
  }
  return {
    delta,
    leadingClose,
    state: { inBlockComment, inTemplate },
    spaced,
  };
}

/**
 * Rapikan indentasi JavaScript. Baris digeser mengikuti kedalaman
 * semua kurung ({, [, (), baris tidak pernah dipotong atau digabung,
 * dan isi string, komentar, serta template literal tidak disentuh.
 * Tambahan kecil: spasi token yang hilang ditambah ("if(a){" jadi
 * "if (a) {"), supaya hasil format terlihat rapi.
 */
export function formatJs(code: string): string {
  const lines = code.split("\n");
  const out: string[] = [];
  let depth = 0;
  let state: JsScanState = { inBlockComment: false, inTemplate: false };
  for (const raw of lines) {
    if (state.inBlockComment) {
      // Baris lanjutan komentar blok ikut diindentasi seperti baris
      // kode (whitespace di dalam komentar tidak bermakna). Baris di
      // dalam template literal sengaja tetap apa adanya, karena
      // whitespace di sana memengaruhi hasil string.
      const res = scanJsLine(raw, state);
      state = res.state;
      out.push(raw.trim() === "" ? "" : "  ".repeat(depth) + raw.trimStart());
      continue;
    }
    if (state.inTemplate) {
      out.push(raw);
      const res = scanJsLine(raw, state);
      state = res.state;
      continue;
    }
    const trimmed = raw.trim();
    if (trimmed === "") {
      out.push("");
      continue;
    }
    const res = scanJsLine(raw, state);
    state = res.state;
    const effective = Math.max(0, depth + (res.leadingClose ? -1 : 0));
    out.push("  ".repeat(effective) + res.spaced.trim());
    depth = Math.max(0, depth + res.delta);
  }
  return out.join("\n");
}

/** Rapikan kode sesuai bahasanya. Kode kosong dikembalikan apa adanya. */
export function formatCode(code: string, language: FormatLanguage): string {
  if (code.trim() === "") return code;
  if (language === "css") return formatCss(code);
  if (language === "javascript") return formatJs(code);
  return formatHtml(code);
}
