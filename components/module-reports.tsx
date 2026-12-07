import { Activity, CalendarDays, CheckCircle2, CircleGauge, Layers3, Target, Wallet } from "lucide-react";
import { formatDate, formatNumber, formatPercent, formatValue } from "@/lib/format";
import { performance, reportDate } from "@/lib/reporting";
import type { BudgetRow } from "@/lib/module-service";
import type { DashboardData } from "@/lib/dashboard-service";
import type { Filters } from "@/lib/types";
import { DashboardCharts } from "./dashboard-charts";
import { ExecutiveSummary } from "./executive-summary";
import { ModuleTable } from "./module-table";
import { Card } from "./ui/primitives";

type Stat = { label: string; value: string; icon: typeof Activity; tone?: string };
const statusBadge = (text: string) => ({ text, status: true as const });
const date = (value: string | null) => value ? formatDate(value) : "—";
const rupiah = (value: number) => formatValue(value, "IDR");

function Stats({ items }: { items: Stat[] }) {
  return <div className="module-stats">{items.map(({ label, value, icon: Icon, tone }) =>
    <Card key={label} className="kpi-card module-stat">
      <span className={`kpi-icon ${tone ?? ""}`}><Icon size={19} /></span><div><h2>{label}</h2><strong>{value}</strong></div>
    </Card>
  )}</div>;
}

export function PlanningReport({ data }: { data: DashboardData }) {
  return <>
    <Stats items={[
      { label: "Strategies", value: formatNumber(data.totalStrategies), icon: Layers3 },
      { label: "Active", value: formatNumber(data.activeStrategies), icon: Activity, tone: "tone-green" },
      { label: "Planned", value: formatNumber(data.strategyRows.filter((row) => row.status === "Planned").length), icon: CalendarDays, tone: "tone-blue" },
    ]} />
    <ModuleTable title="Strategy register" description="Review objectives, owners, dates, and delivery progress." filename="marketing-strategies"
      columns={["Strategy", "Objective", "Channel", "Owner", "Start", "End", "Activity progress", "KPI achievement", "Status"]}
      rows={data.strategyRows.map((row) => ({
        id: row.id, status: row.status, values: [row.name, row.objective, row.channel, row.owner, date(row.start), date(row.end), formatPercent(row.progress), formatPercent(row.achievement), statusBadge(row.status)],
      }))} />
  </>;
}

export function TargetsReport({ data }: { data: DashboardData }) {
  const measured = data.metrics.filter((row) => row.rate !== null);
  return <>
    <Stats items={[
      { label: "Measured KPIs", value: formatNumber(measured.length), icon: Target },
      { label: "On target", value: formatNumber(data.summary.achieved.length), icon: CheckCircle2, tone: "tone-green" },
      { label: "Average achievement", value: formatPercent(data.achievement), icon: CircleGauge, tone: "tone-amber" },
    ]} />
    <DashboardCharts data={data} />
    <ModuleTable title="KPI results" description="Planned and actual values in each KPI’s original unit." filename="marketing-kpis"
      columns={["KPI", "Unit", "Planned", "Actual", "Achievement", "Target gap", "Status"]}
      rows={data.metrics.map((row) => {
        const status = performance(row.rate);
        return { id: `${row.metric}-${row.unit}`, status, values: [row.metric, row.unit === "IDR" ? "IDR" : "Count", formatValue(row.planned, row.unit), formatValue(row.actual, row.unit), formatPercent(row.rate), formatValue(row.gap, row.unit), statusBadge(status)] };
      })} />
  </>;
}

export function ActivitiesReport({ data, filters }: { data: DashboardData; filters: Filters }) {
  const cutoff = filters.to < reportDate ? filters.to : reportDate;
  return <>
    <Stats items={[
      { label: "Scheduled activities", value: formatNumber(data.totalActivities), icon: CalendarDays },
      { label: "Completed", value: formatNumber(data.completed), icon: CheckCircle2, tone: "tone-green" },
      { label: "Overdue", value: formatNumber(data.summary.overdue), icon: Activity, tone: "tone-amber" },
    ]} />
    <ModuleTable title="Activity schedule" description="Review scheduled work, completion dates, and overdue activities." filename="marketing-activities"
      columns={["Activity", "Strategy", "Channel", "Scheduled date", "Completion date", "Status"]}
      rows={data.activities.map((row) => {
        const status = row.status !== "Completed" && row.scheduledDate < cutoff ? "Overdue" : row.status;
        return { id: row.id, status, values: [row.name, row.strategy, row.channel, date(row.scheduledDate), date(row.completedDate), statusBadge(status)] };
      })} />
  </>;
}

export function OutputsReport({ data }: { data: DashboardData }) {
  const recorded = data.activities.filter((row) => row.output.actual !== null).length;
  return <>
    <Stats items={[
      { label: "Expected deliverables", value: formatNumber(data.totalActivities), icon: Layers3 },
      { label: "Outputs recorded", value: formatNumber(recorded), icon: CheckCircle2, tone: "tone-green" },
      { label: "Awaiting output", value: formatNumber(data.totalActivities - recorded), icon: Activity, tone: "tone-amber" },
    ]} />
    <ModuleTable title="Deliverable register" description="Compare expected deliverables with recorded outputs." filename="marketing-outputs"
      columns={["Activity", "Strategy", "Channel", "Expected output", "Recorded output", "Completion date", "Output status"]}
      rows={data.activities.map((row) => {
        const status = row.output.actual !== null ? "Recorded" : "Awaiting output";
        return { id: row.id, status, values: [row.name, row.strategy, row.channel, row.output.expected, row.output.actual ?? "—", date(row.completedDate), statusBadge(status)] };
      })} />
  </>;
}

export function BudgetReport({ budgets }: { budgets: BudgetRow[] }) {
  const planned = budgets.reduce((total, row) => total + row.planned, 0);
  const spent = budgets.reduce((total, row) => total + row.spent, 0);
  return <>
    <Stats items={[
      { label: "Planned budget", value: rupiah(planned), icon: Wallet },
      { label: "Recorded spend", value: rupiah(spent), icon: CircleGauge, tone: "tone-blue" },
      { label: "Remaining budget", value: rupiah(planned - spent), icon: Activity, tone: planned < spent ? "tone-amber" : "tone-green" },
    ]} />
    <ModuleTable title="Budget by strategy" description="Sample allocations, spending, and remaining balances in rupiah." filename="marketing-budget"
      columns={["Strategy", "Channel", "Owner", "Planned budget", "Recorded spend", "Remaining", "Utilization", "Status"]}
      rows={budgets.map((row) => ({
        id: row.id, status: row.status, values: [row.name, row.channel, row.owner, rupiah(row.planned), rupiah(row.spent), rupiah(row.remaining), formatPercent(row.utilization), statusBadge(row.status)],
      }))} />
  </>;
}

export function ExecutiveReport({ data, filters, strategy }: { data: DashboardData; filters: Filters; strategy?: string }) {
  return <div className="report-stack executive-report">
    <p className="report-period">Reporting period {formatDate(filters.from)} – {formatDate(filters.to)} · {strategy ?? "All strategies"} · {filters.channel || "All channels"}</p>
    <Stats items={[
      { label: "Target achievement", value: formatPercent(data.achievement), icon: Target },
      { label: "Activity completion", value: formatPercent(data.completion), icon: CheckCircle2, tone: "tone-green" },
      { label: "Overdue activities", value: formatNumber(data.summary.overdue), icon: Activity, tone: "tone-amber" },
    ]} />
    <ExecutiveSummary data={data} />
    <DashboardCharts data={data} />
  </div>;
}
