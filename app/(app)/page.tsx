import DashboardContent from "@/components/DashboardContent";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/server";


export default async function HomePage() {
  let userName = "Pembelajar";

  if (SUPABASE_CONFIGURED) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      userName =
        (user.user_metadata?.display_name as string | undefined) ||
        user.email?.split("@")[0] ||
        "Pembelajar";
    }
  }

  return <DashboardContent userName={userName} />;
}
