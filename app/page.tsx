import { Dashboard } from "@/components/dashboard";
import { dashboardOptions, loadDashboard } from "@/lib/dashboard-service";
import { defaultFilters } from "@/lib/reporting";

export default async function Home() {
  const initial = await loadDashboard(defaultFilters);
  return <Dashboard initial={initial} options={dashboardOptions} />;
}
