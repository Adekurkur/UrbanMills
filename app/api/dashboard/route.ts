import { loadDashboard } from "@/lib/dashboard-service";
import { readFilters } from "@/lib/filter-validation";

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams;
  const { filters, error } = readFilters((key) => search.get(key));
  if (error) return Response.json({ message: error }, { status: 400 });
  return Response.json(await loadDashboard(filters));
}
