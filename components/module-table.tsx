"use client";

import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import { useState } from "react";
import { formatNumber } from "@/lib/format";
import { usePageSize } from "@/lib/preferences";
import { Button, Badge, Card } from "./ui/primitives";

type Value = string | { text: string; status: true };
export type ModuleRow = { id: string; values: Value[]; status: string };

function text(value: Value) {
  return typeof value === "string" ? value : value.text;
}

function quote(value: string) {
  const safe = /^[\s]*[=+@-](?!\d+(?:[.,]\d+)*$)/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

function downloadCsv(name: string, headers: string[], rows: ModuleRow[]) {
  const lines = [headers, ...rows.map((row) => row.values.map(text))];
  const csv = lines.map((line) => line.map(quote).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ModuleTable({ title, description, columns, rows, filename }: {
  title: string; description: string; columns: string[]; rows: ModuleRow[]; filename: string;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = usePageSize();
  const statuses = [...new Set(rows.map((row) => row.status))].sort();
  const search = query.trim().toLocaleLowerCase("id-ID");
  const matches = rows.filter((row) => (!status || row.status === status) &&
    (!search || row.values.some((value) => text(value).toLocaleLowerCase("id-ID").includes(search))));
  const lastPage = Math.max(0, Math.ceil(matches.length / pageSize) - 1);
  const current = Math.min(page, lastPage);
  const start = current * pageSize;

  return <Card className="table-card">
    <div className="section-heading"><h2>{title}</h2><p>{description}</p></div>
    <div className="module-table-tools">
      <label className="module-search"><Search size={16} aria-hidden="true" /><span className="sr-only">Search {title.toLowerCase()}</span><input type="search" placeholder="Search records" value={query} onInput={(event) => { setQuery(event.currentTarget.value); setPage(0); }} /></label>
      <label><span className="sr-only">Filter by status</span><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }}><option value="">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label>
      <Button variant="outline" className="module-export" disabled={!matches.length} onClick={() => downloadCsv(filename, columns, matches)}><Download size={16} />Export CSV</Button>
    </div>
    {matches.length ? <>
      <div className="table-scroll" tabIndex={0} role="region" aria-label={title}>
        <table aria-label={title}>
          <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{matches.slice(start, start + pageSize).map((row) => <tr key={row.id}>
            {row.values.map((value, index) => index === 0 ? <th key={columns[index]} scope="row">{text(value)}</th> : <td key={columns[index]}>{typeof value === "string" ? value : <Badge>{value.text}</Badge>}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <div className="pagination">
        <span aria-live="polite">{formatNumber(start + 1)}–{formatNumber(Math.min(start + pageSize, matches.length))} of {formatNumber(matches.length)}</span>
        <Button variant="outline" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft size={16} /></Button>
        <Button variant="outline" aria-label="Next page" disabled={current === lastPage} onClick={() => setPage(current + 1)}><ChevronRight size={16} /></Button>
      </div>
    </> : <div className="empty-state" role="status">No matching records for these filters.</div>}
  </Card>;
}
