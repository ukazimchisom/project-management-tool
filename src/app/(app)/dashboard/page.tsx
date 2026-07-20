import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold text-foreground">
        Good morning, {user?.user_metadata?.full_name ?? user?.email}.
      </h1>
      <p className="text-muted-foreground mt-2">
        Here&apos;s what&apos;s happening across your workspace.
      </p>
    </main>
  );
}
