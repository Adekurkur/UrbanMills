import { ChevronDown, Filter } from "lucide-react";
import Link from "next/link";
import type { dashboardOptions } from "@/lib/dashboard-service";
import type { Filters } from "@/lib/types";
import { Button } from "./ui/primitives";

export function ModuleFilters({ filters, options, path }: {
  filters: Filters; options: typeof dashboardOptions; path: string;
}) {
  return <form action={path} method="get" className="filter-bar module-filters" aria-label="Reporting filters">
    <div className="date-range">
      <label><span>Start date</span><input type="date" name="from" lang="id-ID" defaultValue={filters.from} required /></label>
      <span className="date-separator" aria-hidden="true">–</span>
      <label><span>End date</span><input type="date" name="to" lang="id-ID" defaultValue={filters.to} required /></label>
    </div>
    <label className="select-filter"><span>Strategy</span><div className="select-wrap"><select name="strategy" defaultValue={filters.strategy}><option value="">All strategies</option>{options.strategies.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}</select><ChevronDown size={15} /></div></label>
    <label className="select-filter"><span>Channel</span><div className="select-wrap"><select name="channel" defaultValue={filters.channel}><option value="">All channels</option>{options.channels.map((channel) => <option key={channel}>{channel}</option>)}</select><ChevronDown size={15} /></div></label>
    <div className="module-filter-actions"><Link href={path} className="button button-ghost">Reset</Link><Button type="submit"><Filter size={15} />Apply filters</Button></div>
  </form>;
}
