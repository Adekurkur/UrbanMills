import type { Activity, Plan, Strategy, Target, Unit } from "./types";

export const strategies: Strategy[] = [
  { id: "paid", name: "Paid acquisition", objective: "Grow qualified inbound demand", channel: "Paid Media", owner: "Nadia Putri", status: "Active" },
  { id: "seo", name: "Organic growth", objective: "Increase non-brand search visibility", channel: "Organic Search", owner: "Rizky Aditya", status: "Active" },
  { id: "social", name: "Brand presence", objective: "Build an engaged social audience", channel: "Social Media", owner: "Dewi Lestari", status: "Active" },
  { id: "email", name: "Lifecycle nurture", objective: "Convert existing leads into opportunities", channel: "Email", owner: "Arif Pratama", status: "Active" },
  { id: "event", name: "Field marketing", objective: "Generate sales-ready conversations", channel: "Events", owner: "Sari Wijaya", status: "Completed" },
  { id: "partner", name: "Partner enablement", objective: "Expand co-marketing reach", channel: "Partnerships", owner: "Fajar Ramadhan", status: "Planned" },
];

export const plans: Plan[] = strategies.map(({ id }) => ({
  strategyId: id,
  start: id === "partner" ? "2026-11-01" : "2026-01-01",
  end: id === "event" ? "2026-10-31" : "2026-12-31",
}));

const series: { strategyId: string; metric: string; unit: Unit; base: number; performance: number[] }[] = [
  { strategyId: "paid", metric: "Qualified leads", unit: "count", base: 230, performance: [76, 84, 81, 94, 87, 102, 97, 111, 102, 122, 115, 0] },
  { strategyId: "seo", metric: "Organic sessions", unit: "count", base: 8200, performance: [81, 91, 87, 96, 94, 100, 102, 108, 95, 108, 114, 0] },
  { strategyId: "social", metric: "Social engagements", unit: "count", base: 3100, performance: [70, 78, 75, 88, 82, 90, 97, 103, 92, 105, 97, 0] },
  { strategyId: "email", metric: "Nurture conversions", unit: "count", base: 94, performance: [62, 70, 79, 75, 80, 83, 72, 84, 73, 89, 81, 0] },
  { strategyId: "event", metric: "Event registrations", unit: "count", base: 150, performance: [93, 112, 96, 114, 107, 118, 101, 120, 109, 128] },
  { strategyId: "paid", metric: "Attributed revenue", unit: "IDR", base: 24000000, performance: [71, 83, 89, 97, 90, 106, 95, 117, 104, 120, 125, 0] },
  { strategyId: "partner", metric: "Partner reach", unit: "count", base: 1200, performance: [0, 0] },
];

export const targets: Target[] = series.flatMap(({ strategyId, metric, unit, base, performance }) =>
  performance.map((rate, index) => {
    const month = index + (strategyId === "partner" ? 11 : 1);
    const planned = Math.round(base * (1 + index * 0.035));
    return {
      strategyId, metric, unit, planned,
      actual: Math.round(planned * rate / 100),
      date: new Date(Date.UTC(2026, month, 0)).toISOString().slice(0, 10),
    };
  }),
);

const deliverables = {
  paid: [["Search campaign optimization", "Optimized Google Ads campaigns"], ["Retargeting creative refresh", "New retargeting creatives"]],
  seo: [["Content cluster rollout", "Published search landing pages"], ["Technical SEO audit", "Resolved priority SEO findings"]],
  social: [["Social campaign launch", "Published campaign assets"], ["Community activation", "Hosted community sessions"]],
  email: [["Lead nurture sequence", "Launched nurture emails"], ["Lifecycle segmentation", "Updated audience segments"]],
  event: [["Customer roundtable", "Delivered customer session"], ["Webinar follow-up", "Shared follow-up resources"]],
  partner: [["Partner toolkit rollout", "Delivered co-marketing toolkit"], ["Joint content planning", "Approved partner content brief"]],
} as const;

export const activities: Activity[] = plans.flatMap(({ strategyId, start, end }, strategyIndex) => {
  const items = deliverables[strategyId as keyof typeof deliverables];
  return Array.from({ length: 12 }, (_, index) => index + 1).flatMap((month) => {
    const prefix = `2026-${String(month).padStart(2, "0")}`;
    const scheduledDate = `${prefix}-18`;
    if (scheduledDate < start || scheduledDate > end) return [];
    const completed = month < 12 && strategyId !== "partner" && (month + strategyIndex) % 5 !== 0;
    return [{
      id: `${strategyId}-${month}`, strategyId, scheduledDate,
      name: items[month % items.length][0],
      status: completed ? "Completed" : month === 12 || strategyId === "partner" ? "Planned" : "In Progress",
      completedDate: completed ? `${prefix}-22` : null,
      output: { expected: items[month % items.length][1], actual: completed ? `${items[month % items.length][1]} (${2 + (month + strategyIndex) % 5})` : null },
    }];
  });
});
