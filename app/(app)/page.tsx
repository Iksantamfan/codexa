import DashboardContent from "@/components/DashboardContent";
import { getCurrentUser, SUPABASE_CONFIGURED } from "@/lib/supabase/server";

export default async function HomePage() {
  let userName = "Pembelajar";

  const user = await getCurrentUser();
  if (user) {
    userName =
      (user.user_metadata?.display_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Pembelajar";
  }

  return <DashboardContent userName={userName} />;
}
