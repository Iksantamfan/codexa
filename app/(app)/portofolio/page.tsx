import PortfolioSettings from "@/components/PortfolioSettings";
import { getCurrentUser, SUPABASE_CONFIGURED } from "@/lib/supabase/server";

export const metadata = {
  title: "Portofolio - Codexa",
  description:
    "Terbitkan portofolio belajar ngodingmu jadi satu halaman publik.",
};

/** Nama tampilan pengguna saat ini, atau "Pembelajar" bila belum masuk. */
async function getDisplayName(): Promise<string> {
  const user = await getCurrentUser();
  if (!user) return "Pembelajar";
  return (
    (user.user_metadata?.display_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Pembelajar"
  );
}

export default async function PortfolioPage() {
  const initialName = await getDisplayName();

  return <PortfolioSettings initialName={initialName} />;
}
