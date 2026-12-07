"use client";

import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate, formatNumber, formatPercent, formatValue } from "@/lib/format";
import { type DashboardData } from "@/lib/dashboard-service";
import { usePageSize } from "@/lib/preferences";
import { performance } from "@/lib/reporting";
import { Empty } from "./dashboard-charts";
import { Badge, Button, Card, Progress } from "./ui/primitives";

function ReportTable({ title, description, columns, rows }: {
  title: string; description: string; columns: string[]; rows: { id: string; cells: ReactNode[] }[];
}) {
  const [page, setPage] = useState(0);
  const pageSize = usePageSize();
  const lastPage = Math.max(0, Math.ceil(rows.length / pageSize) - 1);
  const current = Math.min(page, lastPage);
  const start = current * pageSize;

  return (
    <Card className="table-card">
      <div className="section-heading"><h2>{title}</h2><p>{description}</p></div>
      {rows.length ? <>
        <div className="table-scroll" tabIndex={0} role="region" aria-label={title}>
          <table aria-label={title}>
            <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>{rows.slice(start, start + pageSize).map(({ id, cells }) =>
              <tr key={id}>{cells.map((cell, index) => index === 0 ? <th key={columns[index]} scope="row">{cell}</th> : <td key={columns[index]}>{cell}</td>)}</tr>
            )}</tbody>
          </table>
        </div>
        {lastPage > 0 && <div className="pagination">
          <span>{formatNumber(start + 1)}–{formatNumber(Math.min(start + pageSize, rows.length))} of {formatNumber(rows.length)}</span>
          <Button variant="outline" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft size={16} /></Button>
          <Button variant="outline" aria-label="Next page" disabled={current === lastPage} onClick={() => setPage(current + 1)}><ChevronRight size={16} /></Button>
        </div>}
      </> : <Empty>No matching records for these filters.</Empty>}
    </Card>
  );
}

export function DashboardTables({ data }: { data: DashboardData }) {
  return <div className="report-stack">
    <ReportTable title="Planning & strategy" description="Strategy owners, timelines, and activity progress" columns={["Strategy", "Objective", "Channel", "Owner", "Schedule", "Progress", "Status"]}
      rows={data.strategyRows.map((row) => ({ id: row.id, cells: [row.name, row.objective, row.channel, row.owner, <span key="schedule" className="nowrap">{formatDate(row.start)} – {formatDate(row.end)}</span>, <Progress key="progress" value={row.progress} />, <Badge key="status">{row.status}</Badge>] }))} />
    <ReportTable title="KPI performance" description="Planned and actual results with gaps in each KPI’s original unit" columns={["KPI", "Planned", "Actual", "Achievement", "Target gap", "Status"]}
      rows={data.metrics.map((row) => ({ id: `${row.metric}-${row.unit}`, cells: [row.metric, formatValue(row.planned, row.unit), formatValue(row.actual, row.unit), formatPercent(row.rate), `${row.gap > 0 ? "+" : ""}${formatValue(row.gap, row.unit)}`, <Badge key="status">{performance(row.rate)}</Badge>] }))} />
    <ReportTable title="Activity output" description="Scheduled work and verified deliverables" columns={["Activity", "Strategy", "Channel", "Expected output", "Actual output", "Status", "Completion date"]}
      rows={data.activities.map((row) => ({ id: row.id, cells: [row.name, row.strategy, row.channel, row.output.expected, row.output.actual ?? "—", <Badge key="status">{row.status}</Badge>, row.completedDate ? formatDate(row.completedDate) : "—"] }))} />
  </div>;
}
