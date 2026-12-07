# Marketing Hub

Marketing Hub includes the executive dashboard and seven workspace pages backed by mock data.

| Page | Available features |
| --- | --- |
| Planning & Strategy | Strategy register with objectives, owners, dates, progress, and achievement |
| Target & KPI | KPI results, target comparison, and monthly performance charts |
| Marketing Activities | Activity schedule, completion dates, and overdue status |
| Output & Results | Expected deliverables and recorded outcomes |
| Budget Management | Sample allocations, spend, balance, and utilization by strategy |
| Executive Reports | Filtered summary and charts with browser printing or PDF saving |
| Settings | Theme and default table page size saved in the current browser |

Reporting pages support shareable date, strategy, and channel filters. Registers offer search, status filtering, pagination, and CSV export for all matching rows. Reporting data is read-only and the application uses local mock records.

## Run locally

Use Node.js 22.13 or later and pnpm 11. The application runs on Next.js App Router with TypeScript, Tailwind CSS, source-owned shadcn/ui primitives, Recharts, and Lucide.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the dashboard](http://localhost:3000). To validate and run the production build:

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

The reporting interface uses English copy and Indonesian date, number, percentage, and rupiah formats. Date inputs use the browser’s native picker. The theme defaults to the device preference and a manual selection persists in the browser.

## Reporting rules

- Mock data covers January–December 2026. The dashboard starts with January–November 2026, and recorded results are available through 30 November 2026. The reporting cutoff is the earlier of the selected end date and the snapshot date.
- Date boundaries are inclusive. Strategies are in scope when their plans overlap the range. Strategy and channel selections are intersected. A strategy is Planned when its plan has yet to start at the cutoff or the snapshot marks it Planned. Started strategies are Completed after their plan end and Active through that end date.
- Each target record represents a monthly KPI observation dated at month-end. It is included when that date falls inside the selected range and is at or before the reporting cutoff. Partial months are not prorated. Planned future activities can appear, while future KPI results are excluded.
- Activities belong to the period containing their scheduled date. A completion and its actual output are recognized only once the recorded completion date reaches the cutoff. A scheduled activity with no recognized completion is overdue once its scheduled date precedes the cutoff.
- Strategy progress and overall activity completion equal completed activities divided by scheduled activities in scope. A zero denominator displays an em dash.
- The KPI detail table sums observations only within the same metric and unit. Achievement is actual divided by planned, and the signed gap is actual minus planned. A zero planned target has no achievement percentage.
- Overall target achievement is the unweighted mean of measurable per-KPI percentages. The monthly trend and each strategy’s achievement apply the same calculation within their respective scopes. Achievement can exceed 100%. The comparison chart normalizes each KPI to a 100% baseline, with planned and actual values shown in their original units in tooltips and in the table.
- Budget allocations use independent sample records in whole rupiah, dated at month-end. The date range can include future allocations, while spending is recognized only through the reporting cutoff. Remaining budget is planned less spending, and utilization is spending divided by the planned amount. Actual spending is separate from attributed revenue.
- Performance is On target at 100% or higher, Near target between 85% and 100%, At risk below 85%, and No target without a measurable denominator. The executive summary lists KPIs on target, at-risk strategies, overdue work, follow-up actions, and readiness priorities for planned strategies.

## Project structure

- `app/` contains dashboard and module routes, the read-only dashboard endpoint, and route-level loading and error states.
- `components/` contains the shell, filter controls, charts, tables, summary, and reusable UI primitives.
- `lib/types.ts` defines strategies, plans, targets, activities, and outputs.
- `lib/mock-data.ts` provides deterministic sample records. `lib/dashboard-service.ts` scopes data and calculates the report. A future database adapter can supply records to this service behind the existing endpoint.
