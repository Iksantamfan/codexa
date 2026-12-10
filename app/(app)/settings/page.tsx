import SettingsContent from "@/components/SettingsContent";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/server";


export const metadata = {
  title: "Settings - Codexa",
  description: "Pengaturan profil dan akun Codexa.",
};

export default async function SettingsPage() {
  let initialName = "Tamu";
  let email = "Mode lokal";
  let supabaseHost: string | null = null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (url) {
    try {
      supabaseHost = new URL(url).host;
    } catch {
      supabaseHost = null;
    }
  }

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
      email = user.email ?? "";
    }
  }

  return (
    <SettingsContent
      initialName={initialName}
      email={email}
      supabaseHost={supabaseHost}
    />
  );
}
