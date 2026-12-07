import { budgetEntries } from "./budget-data";
import type { DashboardData } from "./dashboard-service";
import { reportDate } from "./reporting";
import type { Filters } from "./types";

export function getBudgets(filters: Filters, strategies: DashboardData["strategyRows"]) {
  const cutoff = filters.to < reportDate ? filters.to : reportDate;
  return strategies.flatMap(({ id, name, channel, owner }) => {
    const entries = budgetEntries.filter((entry) => entry.strategyId === id && entry.date >= filters.from && entry.date <= filters.to);
    if (!entries.length) return [];
    const planned = entries.reduce((total, entry) => total + entry.planned, 0);
    const spent = entries.reduce((total, entry) => total + (entry.date <= cutoff ? entry.spent : 0), 0);
    return [{
      id, name, channel, owner, planned, spent, remaining: planned - spent,
      utilization: planned ? spent / planned * 100 : null,
      status: spent > planned ? "Over budget" : spent === planned ? "Fully utilized" : "Within budget",
    }];
  });
}

export type BudgetRow = ReturnType<typeof getBudgets>[number];
