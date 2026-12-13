/**
 * Salin teks ke clipboard, dipakai bersama semua komponen Codexa.
 * Coba Clipboard API dulu, lalu fallback execCommand untuk browser
 * lama atau konteks tanpa izin clipboard. Mengembalikan true kalau
 * teks berhasil disalin, false kalau pemanggil harus menampilkan
 * pesan salin manual.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Lanjut ke cara lama kalau clipboard API tidak bisa.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
