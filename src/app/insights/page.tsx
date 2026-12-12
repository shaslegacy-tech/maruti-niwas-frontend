import { redirect } from "next/navigation";
import { InsightsBoard } from "@/components/insights-board";
import { getInsights, getMe } from "@/lib/api.server";

export const dynamic = "force-dynamic";

/** Every role may open this; the server returns only what that role may see. */
export default async function InsightsPage() {
  const me = await getMe();
  if (me.mustChangePassword) redirect("/change-password");
  return <InsightsBoard data={await getInsights()} />;
}
