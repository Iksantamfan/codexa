import SettingsContent from "@/components/SettingsContent";
import { getCurrentUser, SUPABASE_CONFIGURED } from "@/lib/supabase/server";


export const metadata = {
  title: "Settings - Codexa",
  description: "Pengaturan profil dan akun Codexa.",
};

/** Data akun untuk Settings, atau fallback tamu bila belum masuk. */
async function getAccountInfo() {
  if (!SUPABASE_CONFIGURED) {
    return { initialName: "Pembelajar", email: "Mode lokal" };
  }
  const user = await getCurrentUser();
  if (!user) {
    return { initialName: "Pembelajar", email: "Mode lokal" };
  }
  return {
    initialName:
      (user.user_metadata?.display_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Pembelajar",
    email: user.email ?? "",
  };
}

export default async function SettingsPage() {
  const { initialName, email } = await getAccountInfo();
  let supabaseHost: string | null = null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (url) {
    try {
      supabaseHost = new URL(url).host;
    } catch {
      supabaseHost = null;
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
