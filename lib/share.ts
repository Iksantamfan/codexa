/**
 * Tautan bagikan proyek terpandu (Fitur Argon 5).
 * Preview publik hanya untuk 8 proyek terpandu di lib/project-details.ts,
 * bukan file workspace pribadi. Tidak ada data pengguna yang ditampilkan
 * di halaman publik dan tidak ada perubahan RLS Supabase.
 */

export const SHARE_PATH_PREFIX = "/bagikan";

export function shareProjectHref(projectId: string): string {
  return `${SHARE_PATH_PREFIX}/${projectId}`;
}

export function isSharePath(pathname: string): boolean {
  return (
    pathname === SHARE_PATH_PREFIX ||
    pathname.startsWith(`${SHARE_PATH_PREFIX}/`)
  );
}
