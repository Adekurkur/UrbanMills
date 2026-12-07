import { Sparkles } from "lucide-react";
import type { DashboardData } from "@/lib/dashboard-service";
import { formatNumber, formatPercent } from "@/lib/format";
import { Badge, Card } from "./ui/primitives";

export function ExecutiveSummary({ data }: { data: DashboardData }) {
  const { summary } = data;
  const sections = [
    { title: "Key achievements", items: summary.achieved.map(({ metric, rate }) => `${metric} reached ${formatPercent(rate)} of target.`), empty: "No KPI met its target in this period." },
    { title: "Underperforming strategies", items: summary.underperforming.map(({ name, achievement }) => `${name} reached ${formatPercent(achievement)} of target.`), empty: "No measured strategy fell below 85%." },
    { title: "Key issues and risks", items: summary.overdue ? [`${formatNumber(summary.overdue)} scheduled activities are overdue.`] : [], empty: "No overdue activities in this period." },
    { title: "Recommended actions", items: summary.actions, empty: "Continue monitoring KPI and delivery trends." },
    { title: "Next priorities", items: summary.priorities, empty: summary.overdue ? "Prioritize overdue work before adding new commitments." : "Review results at the next reporting checkpoint." },
  ];
  return <Card className="summary-card">
    <div className="section-heading summary-heading">
      <span className="kpi-icon"><Sparkles size={19} /></span>
      <div><h2>Executive summary</h2><p>Findings from the selected reporting period</p></div>
      <Badge>{summary.status}</Badge>
    </div>
    <div className="summary-overall">
      <h3>Overall marketing performance</h3>
      <p>{data.achievement === null ? "No measured KPI targets in this period." : `Average KPI achievement was ${formatPercent(data.achievement)}.`} {data.totalActivities > 0 && `${formatNumber(data.completed)} of ${formatNumber(data.totalActivities)} scheduled activities were completed.`}</p>
    </div>
    <div className="summary-grid">{sections.map(({ title, items, empty }) => <div key={title}><h3>{title}</h3>{items.length ? <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul> : <p>{empty}</p>}</div>)}</div>
  </Card>;
}
