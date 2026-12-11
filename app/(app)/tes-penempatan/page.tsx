import PlacementTest from "@/components/PlacementTest";

export const metadata = {
  title: "Tes Penempatan - Codexa",
  description:
    "Tes penempatan cepat Codexa: 12 soal, sekitar 5 menit, untuk menentukan dari mana kamu sebaiknya mulai belajar.",
};

export default function PlacementPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Tes Penempatan
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Cari tahu dari mana kamu sebaiknya mulai. Hasil tes tidak
          menghapus progres belajar kamu.
        </p>
      </header>
      <PlacementTest />
    </div>
  );
}
