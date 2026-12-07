// Monthly budget allocations and recorded spending in whole rupiah.
export const budgetAllocations = [
  { strategyId: "paid", monthly: 18_000_000, rates: [74, 89, 90, 94, 98, 104, 93, 100, 106, 117, 142, 0] },
  { strategyId: "seo", monthly: 8_500_000, rates: [61, 78, 86, 92, 89, 95, 98, 91, 93, 87, 96, 0] },
  { strategyId: "social", monthly: 12_000_000, rates: [65, 83, 79, 92, 94, 89, 96, 93, 101, 102, 99, 0] },
  { strategyId: "email", monthly: 5_000_000, rates: [61, 69, 73, 80, 85, 83, 90, 88, 91, 92, 88, 0] },
  { strategyId: "event", monthly: 14_500_000, rates: [70, 102, 94, 97, 88, 111, 96, 104, 112, 83] },
  { strategyId: "partner", monthly: 9_000_000, rates: [0, 0], startMonth: 11 },
];

export const budgetEntries = budgetAllocations.flatMap(({ strategyId, monthly, rates, startMonth = 1 }) => rates.map((rate, index) => ({
  strategyId,
  date: new Date(Date.UTC(2026, startMonth + index, 0)).toISOString().slice(0, 10),
  planned: monthly,
  spent: Math.round(monthly * rate / 100),
})));
