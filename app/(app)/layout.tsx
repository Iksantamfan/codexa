import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import AppShell from "@/components/AppShell";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: ReactNode }) {
  if (!SUPABASE_CONFIGURED) {
    return (
      <AppShell user={{ name: "Tamu", email: "Mode lokal, Supabase belum dikonfigurasi" }}>
        {children}
      </AppShell>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const name =
    (user.user_metadata?.display_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Pembelajar";

  return (
    <AppShell user={{ name, email: user.email ?? "" }}>{children}</AppShell>
  );
}
