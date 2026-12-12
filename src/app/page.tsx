import { redirect } from "next/navigation";
import { ChairmanDashboard } from "@/components/chairman-dashboard";
import { DashboardView } from "@/components/dashboard-view";
import { ResidentDashboard } from "@/components/resident-dashboard";
import { InsightsCard } from "@/components/insights-card";
import { getInsights, getMe, getResidentHome } from "@/lib/api.server";

export const dynamic = "force-dynamic";

/** Same address for everyone; what you see depends on your role. */
export default async function HomePage() {
  const me = await getMe();
  if (me.mustChangePassword) redirect("/change-password");
  // A failing insights service must never break a home screen: the card simply does not appear.
  const insights = await getInsights().catch(() => null);
  if (me.roles.includes("RESIDENT")) return <ResidentDashboard home={await getResidentHome()} insights={<InsightsCard overview={insights} />} />;
  // The Chairman gets a high-level view: the society at a glance and what needs his decision.
  if (me.roles.includes("CHAIRMAN") && !me.roles.includes("TREASURER")) return <ChairmanDashboard insights={<InsightsCard overview={insights} />} />;
  return <DashboardView showClaims={me.roles.includes("TREASURER")} showApprovals={me.roles.includes("CHAIRMAN")} insights={<InsightsCard overview={insights} />} />;
}
