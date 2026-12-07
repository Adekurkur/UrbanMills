"use client";

import { Activity, CalendarDays, CheckCircle2, ChevronDown, CircleGauge, Layers3, ListChecks, RefreshCw, Sparkles, Target } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import { type DashboardData, type dashboardOptions } from "@/lib/dashboard-service";
import { defaultFilters, reportDate } from "@/lib/reporting";
import type { Filters } from "@/lib/types";
import { DashboardCharts } from "./dashboard-charts";
import { DashboardTables } from "./dashboard-tables";
import { Badge, Button, Card } from "./ui/primitives";

function ExecutiveSummary({ data }: { data: DashboardData }) {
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

function Kpis({ data }: { data: DashboardData }) {
  const cards = [
    { label: "Total strategies", value: formatNumber(data.totalStrategies), detail: "In selected period", icon: Layers3, tone: "mint" },
    { label: "Active strategies", value: formatNumber(data.activeStrategies), detail: "At reporting cutoff", icon: Activity, tone: "green" },
    { label: "Total activities", value: formatNumber(data.totalActivities), detail: "Scheduled in period", icon: ListChecks, tone: "blue" },
    { label: "Completed activities", value: formatNumber(data.completed), detail: "Delivered by cutoff", icon: CheckCircle2, tone: "green" },
    { label: "Target achievement", value: formatPercent(data.achievement), detail: "Average across KPIs", icon: Target, tone: "amber" },
    { label: "Completion rate", value: formatPercent(data.completion), detail: "Share of activities", icon: CircleGauge, tone: "purple" },
  ];
  return <div className="kpi-grid">{cards.map(({ label, value, detail, icon: Icon, tone }) => <Card key={label} className="kpi-card">
    <span className={`kpi-icon tone-${tone}`}><Icon size={19} strokeWidth={1.9} /></span>
    <h3>{label}</h3><strong>{value}</strong><p>{detail}</p>
  </Card>)}</div>;
}

export function Dashboard({ initial, options }: { initial: DashboardData; options: typeof dashboardOptions }) {
  const [filters, setFilters] = useState(defaultFilters);
  const [data, setData] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [loadedKey, setLoadedKey] = useState("initial");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  async function refresh(next: Filters) {
    controller.current?.abort();
    if (!next.from || !next.to || next.from > next.to) {
      setPending(false);
      setError("Choose a valid start and end date.");
      return;
    }
    const request = new AbortController();
    controller.current = request;
    const query = new URLSearchParams({ ...next });
    setPending(true);
    setError("");
    try {
      const result = await fetch(`/api/dashboard?${query}`, { signal: request.signal, cache: "no-store" });
      if (!result.ok) throw new Error("Dashboard request failed.");
      const payload: DashboardData = await result.json();
      if (!request.signal.aborted) {
        setData(payload);
        setLoadedKey(query.toString());
      }
    } catch {
      if (!request.signal.aborted) setError("Dashboard data could not be loaded. Select Refresh to try again.");
    } finally {
      if (!request.signal.aborted) setPending(false);
    }
  }

  function update(key: keyof Filters, value: string) {
    const next = { ...filters, [key]: value };
    setFilters(next);
    void refresh(next);
  }

  return (
    <div className="page-content dashboard">
      <section className="hero" aria-labelledby="dashboard-title">
        <div className="hero-decoration" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
        <div className="hero-content">
          <h1 id="dashboard-title">Executive Dashboard</h1>
          <p>Track your marketing strategies, activities, and results in one place.</p>
        </div>
        <div className="hero-date"><CalendarDays size={16} /> Data as of {formatDate(reportDate)}</div>
      </section>
      <div className="filter-bar" role="group" aria-label="Dashboard filters">
        <div className="date-range">
          <label><span>Start date</span><input type="date" lang="id-ID" value={filters.from} onInput={(event) => update("from", event.currentTarget.value)} /></label>
          <span className="date-separator" aria-hidden="true">–</span>
          <label><span>End date</span><input type="date" lang="id-ID" value={filters.to} onInput={(event) => update("to", event.currentTarget.value)} /></label>
        </div>
        <label className="select-filter"><span>Strategy</span><div className="select-wrap"><select value={filters.strategy} onChange={(event) => update("strategy", event.target.value)}><option value="">All strategies</option>{options.strategies.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select><ChevronDown size={15} /></div></label>
        <label className="select-filter"><span>Channel</span><div className="select-wrap"><select value={filters.channel} onChange={(event) => update("channel", event.target.value)}><option value="">All channels</option>{options.channels.map((channel) => <option key={channel}>{channel}</option>)}</select><ChevronDown size={15} /></div></label>
        <Button variant="outline" className="refresh-button" onClick={() => void refresh(filters)} disabled={pending}><RefreshCw size={16} className={pending ? "spinning" : ""} />Refresh</Button>
      </div>
      {error ? <Card className="feedback" role="alert">{error}</Card> : pending ? <div className="loading-dashboard" role="status"><span className="sr-only">Updating dashboard</span><div className="kpi-grid">{Array.from({ length: 6 }, (_, index) => <div key={index} className="skeleton" />)}</div><div className="skeleton loading-hero" /></div> :
        <div className="report-stack">
          <section aria-labelledby="overview-title">
            <div className="overview-heading"><div><h2 id="overview-title">Performance overview</h2><p>Key indicators for the selected period</p></div></div>
            <Kpis data={data} />
          </section>
          {data.totalStrategies === 0 && <Card className="feedback">No strategies match the selected date range, strategy, and channel.</Card>}
          <DashboardCharts data={data} />
          <DashboardTables data={data} key={loadedKey} />
          <ExecutiveSummary data={data} />
        </div>}
    </div>
  );
}
