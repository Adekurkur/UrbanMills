import { dashboardOptions } from "./dashboard-service";
import { defaultFilters } from "./reporting";
import type { Filters } from "./types";

function validDate(value: string) {
  const date = new Date(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function readFilters(read: (key: keyof Filters) => string | null) {
  const filters: Filters = {
    from: read("from") ?? defaultFilters.from,
    to: read("to") ?? defaultFilters.to,
    strategy: read("strategy") ?? defaultFilters.strategy,
    channel: read("channel") ?? defaultFilters.channel,
  };

  if (!validDate(filters.from) || !validDate(filters.to) || filters.from > filters.to) {
    return { filters, error: "Choose a valid start and end date." };
  }

  if ((filters.strategy && !dashboardOptions.strategies.some(({ id }) => id === filters.strategy)) ||
    (filters.channel && !dashboardOptions.channels.some((channel) => channel === filters.channel))) {
    return { filters, error: "Choose a listed strategy and channel." };
  }

  return { filters, error: null };
}
