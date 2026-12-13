/**
 * Garis Pasangan Tag: cari tag HTML pembuka dan penutup yang
 * berpasangan di posisi kursor.
 *
 * Semua fungsi di sini murni dan tidak memakai DOM browser, supaya
 * logikanya bisa diuji dengan Node. Isi komentar, script, style,
 * pre, dan textarea tidak diparse sebagai tag. Tag yang tidak
 * ditutup, tag void, dan kursor yang tidak berada di atas tag
 * mengembalikan null.
 */

export type TagPair = {
  tag: string;
  openFrom: number;
  openTo: number;
  closeFrom: number;
  closeTo: number;
  /** Nomor baris 1-based. */
  openLine: number;
  closeLine: number;
};

type ScannedTag = {
  tag: string;
  from: number;
  to: number;
  kind: "open" | "close" | "void";
};

export const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

/** Tag yang isinya mentah: tidak diparse sebagai tag. */
export const RAW_TAGS = new Set(["script", "style", "pre", "textarea"]);

/**
 * Cari ">" penutup tag, abaikan yang ada di dalam tanda kutip.
 * Satu-satunya pemindai ujung tag di codebase: dipakai tag-pair,
 * code-format, dan dom-visualizer supaya ketiganya berperilaku sama
 * (dulu dom-visualizer memakai indexOf(">") tanpa sadar kutip).
 */
export function findTagEnd(code: string, lt: number): number {
  let quote: string | null = null;
  for (let i = lt + 1; i < code.length; i++) {
    const ch = code[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i;
    }
  }
  return -1;
}

/** Pindai semua tag HTML beserta posisinya, urut dari awal kode. */
export function scanTags(code: string): ScannedTag[] {
  const tags: ScannedTag[] = [];
  let i = 0;
  const len = code.length;
  while (i < len) {
    const lt = code.indexOf("<", i);
    if (lt === -1) break;
    if (code.startsWith("<!--", lt)) {
      const end = code.indexOf("-->", lt + 4);
      i = end === -1 ? len : end + 3;
      continue;
    }
    if (/^<!/i.test(code.slice(lt, lt + 9))) {
      const end = findTagEnd(code, lt);
      i = end === -1 ? len : end + 1;
      continue;
    }
    const gt = findTagEnd(code, lt);
    if (gt === -1) break;
    const inner = code.slice(lt + 1, gt);
    const trimmed = inner.trim();
    i = gt + 1;
    if (!trimmed) continue;
    if (trimmed.startsWith("/")) {
      const tag = trimmed
        .slice(1)
        .trim()
        .toLowerCase()
        .split(/\s+/)[0] ?? "";
      if (/^[a-z][a-z0-9-]*$/.test(tag)) {
        tags.push({ tag, from: lt, to: gt + 1, kind: "close" });
      }
      continue;
    }
    const selfClosing = trimmed.endsWith("/");
    const body = selfClosing ? trimmed.slice(0, -1).trim() : trimmed;
    const spaceAt = body.search(/\s/);
    const tag = (spaceAt === -1 ? body : body.slice(0, spaceAt)).toLowerCase();
    if (!/^[a-z][a-z0-9-]*$/.test(tag)) continue;
    if (selfClosing || VOID_TAGS.has(tag)) {
      tags.push({ tag, from: lt, to: gt + 1, kind: "void" });
      continue;
    }
    tags.push({ tag, from: lt, to: gt + 1, kind: "open" });
    // Isi mentah dilewati sampai tag penutupnya, supaya "<" di
    // dalamnya tidak dibaca sebagai tag.
    if (RAW_TAGS.has(tag)) {
      const closeRe = new RegExp(`</${tag}\\b`, "i");
      const m = closeRe.exec(code.slice(i));
      if (!m) {
        i = len;
        continue;
      }
      const closeLt = i + m.index;
      const closeGt = findTagEnd(code, closeLt);
      if (closeGt === -1) {
        i = len;
        continue;
      }
      tags.push({ tag, from: closeLt, to: closeGt + 1, kind: "close" });
      i = closeGt + 1;
    }
  }
  return tags;
}

/**
 * Cari pasangan tag di posisi kursor. Kursor di dalam tag pembuka
 * atau tepat setelah ">"-nya dihitung masih di atas tag itu. Tag
 * yang sama yang bersarang dihitung dengan kedalaman, jadi pasangan
 * yang ditemukan selalu yang benar.
 */
export function findTagPairAt(code: string, pos: number): TagPair | null {
  const tags = scanTags(code);
  const current = tags.find((t) => pos >= t.from && pos <= t.to);
  if (!current || current.kind === "void") return null;
  const lineOf = (offset: number) => code.slice(0, offset).split("\n").length;
  if (current.kind === "open") {
    let depth = 0;
    for (const t of tags) {
      if (t.to <= current.to) continue;
      if (t.tag !== current.tag) continue;
      if (t.kind === "open") {
        depth++;
      } else if (t.kind === "close") {
        if (depth === 0) {
          return {
            tag: current.tag,
            openFrom: current.from,
            openTo: current.to,
            closeFrom: t.from,
            closeTo: t.to,
            openLine: lineOf(current.from),
            closeLine: lineOf(t.from),
          };
        }
        depth--;
      }
    }
    return null;
  }
  let depth = 0;
  for (let idx = tags.indexOf(current) - 1; idx >= 0; idx--) {
    const t = tags[idx];
    if (t.tag !== current.tag) continue;
    if (t.kind === "close") {
      depth++;
    } else if (t.kind === "open") {
      if (depth === 0) {
        return {
          tag: current.tag,
          openFrom: t.from,
          openTo: t.to,
          closeFrom: current.from,
          closeTo: current.to,
          openLine: lineOf(t.from),
          closeLine: lineOf(current.from),
        };
      }
      depth--;
    }
  }
  return null;
}
