import { activities, plans, strategies, targets } from "./mock-data";
import type { Filters, Target } from "./types";

import { performance, reportDate } from "./reporting";

const percent = (actual: number, planned: number) => planned > 0 ? actual / planned * 100 : null;

function summarizeTargets(records: Target[]) {
  const groups = new Map<string, Target>();
  for (const record of records) {
    const key = `${record.metric}:${record.unit}`;
    const existing = groups.get(key);
    groups.set(key, { ...record, planned: (existing?.planned ?? 0) + record.planned, actual: (existing?.actual ?? 0) + record.actual });
  }
  return [...groups.values()].map((record) => ({
    ...record, rate: percent(record.actual, record.planned), gap: record.actual - record.planned,
  }));
}

function average(rates: (number | null)[]) {
  const valid = rates.filter((rate): rate is number => rate !== null);
  return valid.length ? valid.reduce((sum, rate) => sum + rate, 0) / valid.length : null;
}

export function getDashboard(filters: Filters) {
  if (!filters.from || !filters.to || filters.from > filters.to) throw new Error("Choose a valid start and end date.");
  const within = (date: string) => date >= filters.from && date <= filters.to;
  const cutoff = filters.to < reportDate ? filters.to : reportDate;
  const selected = strategies.flatMap((strategy) => {
    const plan = plans.find((item) => item.strategyId === strategy.id);
    if (!plan || plan.start > filters.to || plan.end < filters.from ||
      (filters.strategy && strategy.id !== filters.strategy) ||
      (filters.channel && strategy.channel !== filters.channel)) return [];
    return [{ ...strategy, ...plan, status: plan.start > cutoff || strategy.status === "Planned" ? "Planned" as const : plan.end < cutoff ? "Completed" as const : "Active" as const }];
  });
  const ids = new Set(selected.map(({ id }) => id));
  const scopedActivities = activities.filter((item) => ids.has(item.strategyId) && within(item.scheduledDate)).map((item) => {
    const strategy = selected.find(({ id }) => id === item.strategyId)!;
    const completedDate = item.completedDate && item.completedDate <= cutoff ? item.completedDate : null;
    return {
      ...item, completedDate, strategy: strategy.name, channel: strategy.channel,
      status: completedDate ? "Completed" as const : item.scheduledDate > cutoff || item.status === "Planned" ? "Planned" as const : "In Progress" as const,
      output: { ...item.output, actual: completedDate ? item.output.actual : null },
    };
  }).sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate));
  const scopedTargets = targets.filter((item) => ids.has(item.strategyId) && within(item.date) && item.date <= cutoff);
  const metrics = summarizeTargets(scopedTargets);
  const completed = scopedActivities.filter(({ status }) => status === "Completed").length;
  const achievement = average(metrics.map(({ rate }) => rate));
  const strategyRows = selected.map((strategy) => {
    const rows = scopedActivities.filter(({ strategyId }) => strategyId === strategy.id);
    return {
      ...strategy, progress: percent(rows.filter(({ status }) => status === "Completed").length, rows.length),
      achievement: average(summarizeTargets(scopedTargets.filter(({ strategyId }) => strategyId === strategy.id)).map(({ rate }) => rate)),
    };
  });
  const months = [...new Set(scopedTargets.map(({ date }) => date.slice(0, 7)))].sort();
  const trend = months.map((month) => ({
    month, target: 100,
    actual: average(summarizeTargets(scopedTargets.filter(({ date }) => date.startsWith(month))).map(({ rate }) => rate)),
  }));
  const underperforming = strategyRows.filter(({ achievement }) => performance(achievement) === "At risk");
  const overdue = scopedActivities.filter(({ status, scheduledDate }) => status !== "Completed" && scheduledDate < cutoff).length;

  return {
    metrics, trend, strategyRows, activities: scopedActivities,
    totalStrategies: selected.length, activeStrategies: strategyRows.filter(({ status }) => status === "Active").length,
    totalActivities: scopedActivities.length, completed, achievement, completion: percent(completed, scopedActivities.length),
    summary: {
      status: performance(achievement),
      achieved: metrics.filter(({ rate }) => performance(rate) === "On target"),
      underperforming, overdue,
      actions: [
        ...underperforming.map(({ owner, name }) => `${owner} to review the KPI gap for ${name}.`),
        ...(overdue ? ["Confirm recovery dates for overdue activities with their owners."] : []),
      ],
      priorities: strategyRows.filter(({ status }) => status === "Planned").map(({ name }) => `Confirm launch readiness for ${name}.`),
    },
  };
}

export type DashboardData = ReturnType<typeof getDashboard>;
export const dashboardOptions = {
  strategies: strategies.map(({ id, name }) => ({ id, name })),
  channels: [...new Set(strategies.map(({ channel }) => channel))].sort(),
};

export async function loadDashboard(filters: Filters): Promise<DashboardData> {
  return getDashboard(filters);
}
