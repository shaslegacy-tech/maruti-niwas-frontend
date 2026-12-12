import { redirect } from "next/navigation";
import { getAiUsage, getMe } from "../../lib/api.server";

export const dynamic = "force-dynamic";

/** Treasurer and Chairman only. */
export default async function AiUsagePage() {
  const me = await getMe();
  if (me.mustChangePassword) redirect("/change-password");
  if (!(me.roles.includes("TREASURER") || me.roles.includes("CHAIRMAN"))) redirect("/");
  const usage = await getAiUsage(30);
  return (
    <main>
      <h1>AI usage</h1>
      <pre>{JSON.stringify(usage, null, 2)}</pre>
    </main>
  );
}
