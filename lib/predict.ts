/**
 * Tebak Hasil Sebelum Jalan: jalankan kode contoh JavaScript di iframe
 * terpisah dan tangkap output console-nya, supaya tebakan pengguna
 * bisa dibandingkan dengan hasil sungguhan. Iframe memakai sandbox
 * allow-scripts (tanpa allow-same-origin), sama seperti preview
 * latihan, jadi kode contoh tidak bisa menyentuh halaman Codexa.
 */

export const PREDICT_SOURCE = "codexa-predict";

/** Bangun dokumen yang menjalankan kode contoh lalu mengirim outputnya. */
export function buildPredictSrcDoc(code: string): string {
  const safe = code.replace(/<\/script/gi, "<\\/script");
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"></head><body><script>
const __lines = [];
function __fmt(v){ try { return typeof v === "object" && v !== null ? JSON.stringify(v) : String(v); } catch (e) { return String(v); } }
console.log = function(){ const args = Array.prototype.slice.call(arguments); __lines.push(args.map(__fmt).join(" ")); };
window.onerror = function(msg){ __lines.push("Error: " + msg); __post(); };
function __post(){ try { window.parent.postMessage({ source: "${PREDICT_SOURCE}", type: "output", text: __lines.join("\\n") }, "*"); } catch (e) {} }
try {
${safe}
} catch (e) { __lines.push("Error: " + e.message); }
__post();
</script></body></html>`;
}
