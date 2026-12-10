import { Card, EmptyState, SectionTitle } from "@/components/ui";


export const metadata = {
  title: "Workspace - Codexa",
  description: "Ruang kerja coding Codexa: editor, live preview, dan terminal.",
};

const COMING = [
  {
    title: "Code editor",
    description:
      "Editor berbasis CodeMirror 6 dengan syntax highlighting untuk HTML, CSS, dan JavaScript.",
  },
  {
    title: "File explorer",
    description:
      "Buat, ganti nama, dan hapus file. Buka beberapa file dalam tab editor.",
  },
  {
    title: "Live preview",
    description:
      "Lihat hasil kode kamu langsung saat mengetik, tanpa perlu refresh manual.",
  },
  {
    title: "Terminal terintegrasi",
    description:
      "Jalankan JavaScript dan perintah belajar dasar dari terminal di dalam workspace.",
  },
  {
    title: "Auto save",
    description:
      "Semua perubahan tersimpan otomatis dan tetap ada saat kamu kembali lagi.",
  },
];

export default function WorkspacePage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Workspace
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Ruang kerja coding kamu. Editor, file, preview, dan terminal dalam
          satu tempat.
        </p>
      </header>

      <EmptyState
        title="Workspace hadir di Fase 3"
        description="Lingkungan coding lengkap sedang dibangun: editor, file explorer, live preview, dan terminal. Halaman ini akan aktif begitu Fase 3 dimulai, dengan desain yang sama seperti bagian lain Codexa."
      />

      <section>
        <SectionTitle title="Yang sedang disiapkan" />
        <div className="grid gap-4 sm:grid-cols-2">
          {COMING.map((item) => (
            <Card key={item.title} className="p-5">
              <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                {item.description}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
