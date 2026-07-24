import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserTeam } from "@/lib/supabase/queries";
import { Sidebar } from "@/components/layout/sidebar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const membership = await getCurrentUserTeam();

  if (!membership) {
    redirect("/create-team");
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        teamName={membership.teams?.name ?? "Workspace"}
        teamId={membership.team_id}
      />
      <div className="flex-1">{children}</div>
    </div>
  );
}
