"use client";

import { useId } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMonth, formatPercent, formatValue } from "@/lib/format";
import type { DashboardData } from "@/lib/dashboard-service";
import { Card } from "./ui/primitives";

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="empty-state">{children}</div>;
}

export function DashboardCharts({ data }: { data: DashboardData }) {
  const gradient = `trend-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const comparison = data.metrics.filter(({ rate }) => rate !== null).map((metric) => ({ ...metric, baseline: 100 }));
  return (
    <div className="chart-grid">
      <Card className="chart-card">
        <div className="section-heading chart-heading">
          <div><h2>Monthly performance</h2><p>Average KPI achievement by month</p></div>
          <div className="legend"><span><i />Actual</span><span><i className="legend-target" />Target</span></div>
        </div>
        {data.trend.length ? <div className="chart-frame">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.trend} margin={{ top: 10, right: 12, left: -12, bottom: 0 }} accessibilityLayer>
              <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart)" stopOpacity={0.25} /><stop offset="100%" stopColor="var(--chart)" stopOpacity={0.015} /></linearGradient></defs>
              <CartesianGrid vertical={false} stroke="var(--grid-line)" />
              <XAxis dataKey="month" tickFormatter={formatMonth} tickLine={false} axisLine={false} tickMargin={12} minTickGap={9} tick={{ fill: "var(--muted)", fontSize: 12 }} />
              <YAxis unit="%" tickLine={false} axisLine={false} tickMargin={9} tick={{ fill: "var(--muted)", fontSize: 12 }} />
              <Tooltip labelFormatter={(value) => formatMonth(String(value))} formatter={(value) => formatPercent(Number(value))} />
              <Area type="monotone" name="Target" dataKey="target" stroke="var(--target-line)" strokeDasharray="5 5" strokeWidth={1.5} fill="none" activeDot={false} isAnimationActive={false} />
              <Area type="monotone" name="Actual" dataKey="actual" stroke="var(--chart)" strokeWidth={2.8} fill={`url(#${gradient})`} activeDot={{ r: 5 }} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div> : <Empty>No monthly KPI data for these filters.</Empty>}
      </Card>
      <Card className="chart-card">
        <div className="section-heading"><h2>Target vs actual</h2><p>Actual as a percentage of target</p></div>
        {comparison.length ? <div className="chart-frame">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparison} layout="vertical" barSize={5} barGap={2} margin={{ top: 5, right: 12, left: 0, bottom: 0 }} accessibilityLayer>
              <CartesianGrid horizontal={false} stroke="var(--grid-line)" />
              <YAxis dataKey="metric" type="category" width={118} tickLine={false} axisLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
              <XAxis type="number" unit="%" tickLine={false} axisLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
              <Tooltip cursor={{ fill: "var(--hover)" }} content={({ active, payload }) => {
                const metric: (typeof comparison)[number] | undefined = payload?.[0]?.payload;
                return active && metric ? <div className="chart-tooltip"><strong>{metric.metric}</strong><span>Actual {formatValue(metric.actual, metric.unit)}</span><span>Target {formatValue(metric.planned, metric.unit)}</span><span>Achievement {formatPercent(metric.rate)}</span></div> : null;
              }} />
              <Bar name="Target" dataKey="baseline" fill="var(--target-bar)" radius={[0, 4, 4, 0]} isAnimationActive={false} />
              <Bar name="Actual" dataKey="rate" fill="var(--chart)" radius={[0, 4, 4, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div> : <Empty>No comparable KPI targets for these filters.</Empty>}
      </Card>
    </div>
  );
}
