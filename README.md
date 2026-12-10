# Codexa

Platform belajar programming interaktif: Learn. Code. Experiment. Build.

Codexa menggantikan Iksan Code Academy (Laravel). Dibangun dengan Next.js,
TypeScript, Tailwind CSS, dan Supabase.

## Status

**Fase 1, Foundation.** Selesai: setup project, design system, autentikasi,
navigasi utama, dashboard, dan layout responsif. Fase 2 sampai 6 menyusul
per fase sesuai master prompt di `../master-prompt-codexa.md`.

## Menjalankan lokal

```bash
npm install
cp .env.local.example .env.local
# isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

Tanpa variabel Supabase, aplikasi tetap berjalan dalam mode lokal: halaman
bisa dibuka sebagai Tamu, progres tersimpan di perangkat, dan halaman login
menampilkan pemberitahuan konfigurasi. Autentikasi penuh aktif begitu
variabel Supabase diisi.

## Setup Supabase

1. Buat project Supabase baru bernama Codexa.
   Catatan: akun Iksan sudah mencapai batas 2 project gratis. Upgrade ke Pro
   atau pause salah satu project gratis sebelum membuat project ini.
2. Jalankan `supabase/schema.sql` di SQL Editor project tersebut.
3. Di Authentication, pastikan provider Email aktif.
4. Salin Project URL dan anon key ke `.env.local` (lokal) dan ke environment
   variables di Vercel (production).

## Deploy

Hubungkan repo ini ke Vercel dan atur environment variables
`NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Struktur

- `app/(app)` - halaman aplikasi: dashboard, Learn, Workspace, Challenges,
  Projects, Progress, Settings.
- `app/(auth)` - halaman login dan register.
- `app/auth/callback` - callback autentikasi Supabase.
- `components` - AppShell, DashboardContent, LearnContent, LessonContent,
  ProgressContent, SettingsContent, AuthForm, ProgressProvider, UI dasar.
- `lib/curriculum.ts` - data kurikulum nyata (HTML, CSS, JavaScript) dan proyek.
- `lib/progress.ts` - logika progres, XP, level, dan streak.
- `lib/supabase` - client browser dan server Supabase.
- `supabase/schema.sql` - skema database dan kebijakan RLS.
- `proxy.ts` - proteksi route berdasarkan sesi Supabase.
