import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserTeam } from "@/lib/supabase/queries";
import { logout } from "@/lib/supabase/actions";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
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
    <main className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-foreground">
          Welcome, {user.email}
        </h1>
        <p className="text-muted-foreground mt-2">
          Workspace: {membership.teams?.name}
        </p>
        <form action={logout} className="mt-4">
          <Button type="submit" variant="outline">
            Log out
          </Button>
        </form>
      </div>
    </main>
  );
}
