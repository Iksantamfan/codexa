/**
 * DevTools Mini: visualizer DOM dan inspektor nilai untuk pemula.
 *
 * Semua fungsi di sini murni dan tidak memakai DOM browser, supaya
 * logikanya bisa diuji dengan Node. Parser HTML di bawah ditulis
 * tangan dan sengaja sederhana: cukup untuk kode latihan pemula
 * (tag bersarang, class, id, teks singkat). HTML yang rusak parah
 * tetap diparse sebisanya, bukan gagal total.
 */

export type DomNode = {
  /** Jalur posisi, contoh "0-1-2": indeks anak dari body ke simpul ini. */
  key: string;
  tag: string;
  id: string | null;
  classes: string[];
  /** Teks langsung di dalam elemen, dipotong pendek. Null kalau tidak ada. */
  text: string | null;
  children: DomNode[];
};

import { VOID_TAGS, findTagEnd } from "./tag-pair";

/** Tag yang tidak dibuat simpul: anak-anaknya naik ke induknya. */
const TRANSPARENT_TAGS = new Set(["html", "body"]);

function readAttr(attrs: string, name: string): string | null {
  const m = attrs.match(
    new RegExp(
      "\\b" + name + '\\s*=\\s*"([^"]*)"|\\b' + name + "\\s*=\\s*'([^']*)'",
    ),
  );
  if (!m) return null;
  return m[1] ?? m[2] ?? null;
}

function cleanText(raw: string): string | null {
  const collapsed = raw.replace(/\s+/g, " ").trim();
  if (!collapsed) return null;
  return collapsed.length > 40 ? collapsed.slice(0, 40) + "..." : collapsed;
}

type Frame = {
  node: DomNode | null;
  /** Tag pembuka frame ini, untuk mencocokkan tag penutup. */
  tag: string;
  /** true kalau isi tag ini diabaikan (head dan isinya). */
  skip: boolean;
};

/**
 * Parse HTML menjadi pohon elemen. Tag html dan body tidak dibuat
 * simpul, anak-anaknya langsung jadi akar. Isi head, script, dan
 * style tidak diparse sebagai elemen.
 */
export function parseHtmlTree(html: string): DomNode[] {
  const roots: DomNode[] = [];
  const stack: Frame[] = [];

  const attach = (node: DomNode): DomNode => {
    const parent = stack.length > 0 ? stack[stack.length - 1].node : null;
    if (parent) {
      node.key = `${parent.key}-${parent.children.length}`;
      parent.children.push(node);
    } else {
      node.key = `${roots.length}`;
      roots.push(node);
    }
    return node;
  };

  const currentSkipped = () =>
    stack.length > 0 && stack[stack.length - 1].skip;

  let i = 0;
  const len = html.length;
  while (i < len) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      const text = cleanText(html.slice(i));
      if (text && !currentSkipped()) {
        const top = stack.length > 0 ? stack[stack.length - 1].node : null;
        if (top && top.text === null) top.text = text;
      }
      break;
    }
    if (lt > i) {
      const text = cleanText(html.slice(i, lt));
      if (text && !currentSkipped()) {
        const top = stack.length > 0 ? stack[stack.length - 1].node : null;
        if (top && top.text === null) top.text = text;
      }
    }
    // Komentar atau doctype: lewati sampai ">".
    if (html.startsWith("<!--", lt)) {
      const end = html.indexOf("-->", lt + 4);
      i = end === -1 ? len : end + 3;
      continue;
    }
    if (/^<!/i.test(html.slice(lt, lt + 9))) {
      const end = findTagEnd(html, lt);
      i = end === -1 ? len : end + 1;
      continue;
    }
    // Pakai pemindai bersama (sadar kutip): ">" di dalam atribut
    // seperti title="a>b" bukan penutup tag.
    const gt = findTagEnd(html, lt);
    if (gt === -1) break;
    const inner = html.slice(lt + 1, gt).trim();
    i = gt + 1;
    if (!inner) continue;
    // Tag penutup: buang frame sampai ketemu yang cocok, sisanya utuh.
    if (inner.startsWith("/")) {
      const name = inner.slice(1).trim().toLowerCase().split(/\s+/)[0];
      for (let s = stack.length - 1; s >= 0; s--) {
        if (stack[s].tag === name) {
          stack.length = s;
          break;
        }
      }
      continue;
    }
    const selfClosing = inner.endsWith("/");
    const body = selfClosing ? inner.slice(0, -1).trim() : inner;
    const spaceAt = body.search(/\s/);
    const tag = (
      spaceAt === -1 ? body : body.slice(0, spaceAt)
    ).toLowerCase();
    const attrs = spaceAt === -1 ? "" : body.slice(spaceAt + 1);
    if (!/^[a-z][a-z0-9-]*$/.test(tag)) continue;
    // Di dalam head: semua tag dilewati, frame tetap dicatat supaya
    // tag penutupnya tidak membuang frame head.
    if (currentSkipped()) {
      if (!VOID_TAGS.has(tag) && !selfClosing) {
        stack.push({ node: null, tag, skip: true });
      }
      continue;
    }
    // Isi head tidak diparse.
    if (tag === "head") {
      stack.push({ node: null, tag, skip: true });
      continue;
    }
    // Isi script dan style dilewati mentah sampai tag penutupnya.
    if (tag === "script" || tag === "style") {
      const node: DomNode = {
        key: "",
        tag,
        id: readAttr(attrs, "id"),
        classes: [],
        text: "kode di dalam",
        children: [],
      };
      attach(node);
      const closeTag = `</${tag}`;
      const closeAt = html.toLowerCase().indexOf(closeTag, i);
      if (closeAt === -1) {
        i = len;
      } else {
        const closeGt = findTagEnd(html, closeAt);
        i = closeGt === -1 ? len : closeGt + 1;
      }
      continue;
    }
    if (TRANSPARENT_TAGS.has(tag)) {
      stack.push({ node: null, tag, skip: false });
      continue;
    }
    const classAttr = readAttr(attrs, "class");
    const node: DomNode = {
      key: "",
      tag,
      id: readAttr(attrs, "id"),
      classes: classAttr ? classAttr.split(/\s+/).filter(Boolean) : [],
      text: null,
      children: [],
    };
    attach(node);
    if (!VOID_TAGS.has(tag) && !selfClosing) {
      stack.push({ node, tag, skip: false });
    }
  }
  return roots;
}

/** Jumlah semua simpul di pohon. */
export function countNodes(nodes: DomNode[]): number {
  let total = 0;
  const walk = (list: DomNode[]) => {
    for (const n of list) {
      total += 1;
      walk(n.children);
    }
  };
  walk(nodes);
  return total;
}

/** Kedalaman pohon: 1 untuk daftar datar, lebih untuk yang bersarang. */
export function treeDepth(nodes: DomNode[]): number {
  let depth = 0;
  const walk = (list: DomNode[], level: number) => {
    if (list.length === 0) return;
    depth = Math.max(depth, level);
    for (const n of list) walk(n.children, level + 1);
  };
  walk(nodes, 1);
  return depth;
}

/** Ubah key jalur "0-1-2" menjadi daftar angka [0, 1, 2]. */
export function keyToPath(key: string): number[] {
  if (!key) return [];
  return key.split("-").map((part) => Number.parseInt(part, 10));
}

/**
 * Cuplikan JavaScript untuk disisipkan ke dalam preview: cari elemen
 * di jalur path (indeks anak dari body) lalu beri garis tepi ungu.
 * Tidak memakai backtick atau ${} supaya aman disisipkan ke dalam
 * template literal srcDoc.
 */
export function highlightScript(path: number[]): string {
  return (
    "(function(){try{var el=document.body;var p=" +
    JSON.stringify(path) +
    ";for(var i=0;i<p.length;i++){if(!el||!el.children||!el.children[p[i]])return;el=el.children[p[i]];}if(!el||el===document.body)return;el.style.outline='3px solid #6d28d9';el.style.outlineOffset='2px';el.scrollIntoView({block:'nearest'});}catch(e){}})();"
  );
}

/**
 * Listener sorot yang tinggal di preview: parent mengirim
 * { source: "codexa-highlight", path } lewat postMessage, sorotan
 * berpindah tanpa memuat ulang iframe. Sorotan lama dibersihkan dulu.
 * Dipakai CodeRunner dan Workspace supaya klik simpul DOM tidak
 * membangun ulang seluruh preview.
 */
export function highlightListenerScript(): string {
  return [
    "(function(){",
    "var prev=null;",
    "function clear(){if(prev){try{prev.style.outline='';prev.style.outlineOffset='';}catch(e){}prev=null;}}",
    "window.addEventListener('message',function(event){",
    "var data=event.data;if(!data||data.source!=='codexa-highlight')return;",
    "clear();",
    "var p=data.path;if(!p||p.length===0)return;",
    "try{var el=document.body;for(var i=0;i<p.length;i++){if(!el||!el.children||!el.children[p[i]])return;el=el.children[p[i]];}if(!el||el===document.body)return;el.style.outline='3px solid #6d28d9';el.style.outlineOffset='2px';el.scrollIntoView({block:'nearest'});prev=el;}catch(e){}",
    "});",
    "})();",
  ].join("\n");
}

export type InspectorValue = {
  /** Jenis dari typeof, plus "array", "null", dan "error". */
  kind: string;
  /** Tampilan singkat nilainya. */
  text: string;
};

/** Potong teks panjang untuk tampilan inspektor. */
export function shortPreview(text: string, max = 120): string {
  return text.length > max ? text.slice(0, max) + "..." : text;
}

/** Label dan penjelasan Bahasa Indonesia untuk tiap jenis nilai. */
export function explainValueKind(kind: string): {
  label: string;
  explanation: string;
} {
  switch (kind) {
    case "string":
      return {
        label: "Teks",
        explanation:
          "Teks dipakai untuk kata, kalimat, atau nama. Teks selalu dibungkus tanda kutip.",
      };
    case "number":
      return {
        label: "Angka",
        explanation:
          "Angka bisa dihitung: ditambah, dikurang, dikali, atau dibagi.",
      };
    case "boolean":
      return {
        label: "Benar atau salah",
        explanation:
          "Nilainya hanya true (benar) atau false (salah). Biasanya hasil dari perbandingan, misalnya 5 > 3.",
      };
    case "undefined":
      return {
        label: "Belum ada nilai",
        explanation:
          "Variabel ini dibuat tapi belum diisi, atau fungsi tidak mengembalikan apa-apa.",
      };
    case "null":
      return {
        label: "Kosong",
        explanation:
          "Sengaja dikosongkan. Beda dengan undefined: null berarti memang tidak ada isi.",
      };
    case "object":
      return {
        label: "Objek",
        explanation:
          "Satu paket data yang punya beberapa properti, misalnya { nama: Budi, umur: 20 }.",
      };
    case "array":
      return {
        label: "Daftar (array)",
        explanation:
          "Kumpulan nilai dalam satu variabel, dihitung mulai dari indeks 0.",
      };
    case "function":
      return {
        label: "Fungsi",
        explanation:
          "Blok kode yang bisa dipanggil berkali-kali dengan nama yang sama.",
      };
    case "error":
      return {
        label: "Error",
        explanation:
          "Kode berhenti karena ada yang salah. Baca pesan ramahnya di bawah.",
      };
    default:
      return {
        label: kind,
        explanation: "Nilai dari kode yang dijalankan.",
      };
  }
}
