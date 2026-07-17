import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-foreground">
          Welcome, {user.email}
        </h1>
        <p className="text-muted-foreground mt-2">
          This is a placeholder dashboard — we&apos;ll build the real one soon.
        </p>
      </div>
    </main>
  );
}
