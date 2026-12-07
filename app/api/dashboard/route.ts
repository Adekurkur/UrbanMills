import { dashboardOptions, loadDashboard } from "@/lib/dashboard-service";
import { defaultFilters } from "@/lib/reporting";

function validDate(value: string) {
  const date = new Date(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams;
  const filters = {
    from: search.get("from") ?? defaultFilters.from,
    to: search.get("to") ?? defaultFilters.to,
    strategy: search.get("strategy") ?? "",
    channel: search.get("channel") ?? "",
  };
  if (!validDate(filters.from) || !validDate(filters.to) || filters.from > filters.to) {
    return Response.json({ message: "Choose a valid start and end date." }, { status: 400 });
  }
  if ((filters.strategy && !dashboardOptions.strategies.some(({ id }) => id === filters.strategy)) ||
    (filters.channel && !dashboardOptions.channels.some((channel) => channel === filters.channel))) {
    return Response.json({ message: "Choose a listed strategy and channel." }, { status: 400 });
  }
  return Response.json(await loadDashboard(filters));
}
