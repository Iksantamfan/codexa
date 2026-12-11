import PortfolioSettings from "@/components/PortfolioSettings";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/server";

export const metadata = {
  title: "Portofolio - Codexa",
  description:
    "Terbitkan portofolio belajar ngodingmu jadi satu halaman publik.",
};

export default async function PortfolioPage() {
  let initialName = "Pembelajar";

  if (SUPABASE_CONFIGURED) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      initialName =
        (user.user_metadata?.display_name as string | undefined) ||
        user.email?.split("@")[0] ||
        "Pembelajar";
    }
  }

  return <PortfolioSettings initialName={initialName} />;
}
