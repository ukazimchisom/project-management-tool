import { redirect } from "next/navigation";
import { getCurrentUserTeam } from "@/lib/supabase/queries";
import { CreateTeamForm } from "./create-team-form";

export default async function CreateTeamPage() {
  const membership = await getCurrentUserTeam();

  if (membership) {
    redirect("/dashboard");
  }

  return <CreateTeamForm />;
}
