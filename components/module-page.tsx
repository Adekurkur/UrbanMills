import type { Metadata } from "next";
import { ModuleFilters } from "@/components/module-filters";
import { ActivitiesReport, BudgetReport, ExecutiveReport, OutputsReport, PlanningReport, TargetsReport } from "@/components/module-reports";
import { PrintReport } from "@/components/print-report";
import { Card } from "@/components/ui/primitives";
import { WorkspaceSettings } from "@/components/workspace-settings";
import { dashboardOptions, loadDashboard } from "@/lib/dashboard-service";
import { readFilters } from "@/lib/filter-validation";
import { getBudgets } from "@/lib/module-service";
import { navigation } from "@/lib/navigation";

const descriptions = {
  planning: "Review strategy objectives, ownership, timelines, and progress.",
  targets: "Track KPI performance against planned targets and identify gaps.",
  activities: "Monitor scheduled work, completed activities, and overdue tasks.",
  outputs: "Review expected deliverables and the outcomes that were recorded.",
  budget: "Review sample allocations, spending, and remaining balances by strategy.",
  reports: "Review the performance summary and print or save the filtered report.",
  settings: "Manage preferences for this browser.",
};

type Module = keyof typeof descriptions;
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function moduleEntry(section: Module) {
  return navigation.find(({ path }) => path === `/${section}`)!;
}

export function moduleMetadata(section: Module): Metadata {
  return { title: moduleEntry(section).name };
}

async function ModulePage({ searchParams, section }: Props & { section: Module }) {
  const entry = moduleEntry(section);
  const Icon = entry.icon;
  const search = await searchParams;
  const { filters, error } = readFilters((key) => {
    const value = search[key];
    return typeof value === "string" ? value : null;
  });
  const data = section === "settings" || error ? null : await loadDashboard(filters);
  const report = data ? {
    planning: () => <PlanningReport data={data} />,
    targets: () => <TargetsReport data={data} />,
    activities: () => <ActivitiesReport data={data} filters={filters} />,
    outputs: () => <OutputsReport data={data} />,
    budget: () => <BudgetReport budgets={getBudgets(filters, data.strategyRows)} />,
    reports: () => <ExecutiveReport data={data} filters={filters} strategy={dashboardOptions.strategies.find(({ id }) => id === filters.strategy)?.name} />,
  } : null;

  return <div className={`page-content report-stack module-page module-${section}`}>
    <header className="module-heading">
      <span className="kpi-icon"><Icon size={22} /></span>
      <div><h1>{entry.name}</h1><p>{descriptions[section]}</p></div>
      {section === "reports" && !error && <PrintReport />}
    </header>
    {section === "settings" ? <WorkspaceSettings /> : <>
      <ModuleFilters key={JSON.stringify(filters)} filters={filters} options={dashboardOptions} path={entry.path} />
      {error ? <Card className="feedback" role="alert">{error}</Card> : report?.[section]()}
    </>}
  </div>;
}


export function modulePage(section: Module) {
  return function Page(props: Props) {
    return <ModulePage {...props} section={section} />;
  };
}
