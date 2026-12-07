export type Channel = "Paid Media" | "Organic Search" | "Social Media" | "Email" | "Events" | "Partnerships";
export type StrategyStatus = "Active" | "Completed" | "Planned";
export type ActivityStatus = "Completed" | "In Progress" | "Planned";
export type Unit = "IDR" | "count";

export interface Strategy {
  id: string;
  name: string;
  objective: string;
  channel: Channel;
  owner: string;
  status: StrategyStatus;
}

export interface Plan {
  strategyId: string;
  start: string;
  end: string;
}

export interface Target {
  strategyId: string;
  metric: string;
  unit: Unit;
  date: string;
  planned: number;
  actual: number;
}

export interface ActivityOutput {
  expected: string;
  actual: string | null;
}

export interface Activity {
  id: string;
  name: string;
  strategyId: string;
  scheduledDate: string;
  completedDate: string | null;
  status: ActivityStatus;
  output: ActivityOutput;
}

export interface Filters {
  from: string;
  to: string;
  strategy: string;
  channel: string;
}
