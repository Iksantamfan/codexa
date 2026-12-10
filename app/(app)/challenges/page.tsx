import { Card, EmptyState, SectionTitle } from "@/components/ui";


export const metadata = {
  title: "Challenges - Codexa",
  description: "Tantangan coding Codexa dengan penilaian otomatis.",
};

const LEVELS = [
  {
    level: "Beginner",
    description:
      "Soal dasar untuk menguji pemahaman setelah menyelesaikan tiap jalur. Cocok untuk pemula yang baru selesai belajar sintaks.",
  },
  {
    level: "Intermediate",
    description:
      "Soal yang menggabungkan beberapa konsep sekaligus, misalnya array dengan DOM dan event.",
  },
  {
    level: "Advanced",
    description:
      "Soal pemecahan masalah yang mendekati kasus nyata: logika, manipulasi data, dan async.",
  },
];

export default function ChallengesPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Challenges
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Uji pemahaman dengan soal coding yang dinilai otomatis. Setiap soal
          punya test case dan penjelasan setelah kamu submit.
        </p>
      </header>

      <EmptyState
        title="Challenges hadir di Fase 4"
        description="Sistem tantangan dengan penilaian otomatis sedang dibangun. Soal pertama akan dibuka begitu Fase 4 dimulai, dimulai dari level Beginner untuk jalur HTML."
      />

      <section>
        <SectionTitle title="Level tantangan" />
        <div className="grid gap-4 md:grid-cols-3">
          {LEVELS.map((item) => (
            <Card key={item.level} className="p-5">
              <h3 className="text-sm font-semibold text-ink">{item.level}</h3>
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
