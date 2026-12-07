import type { Filters } from "./types";

export const defaultFilters: Filters = { from: "2026-01-01", to: "2026-11-30", strategy: "", channel: "" };
export const reportDate = "2026-11-30";
export const performance = (rate: number | null) => rate === null ? "No target" : rate >= 100 ? "On target" : rate >= 85 ? "Near target" : "At risk";
