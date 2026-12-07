import { Boxes, CalendarRange, ChartNoAxesCombined, ClipboardList, LayoutDashboard, Settings, Target, Wallet } from "lucide-react";

export const navigation = [
  { path: "/", name: "Dashboard", icon: LayoutDashboard },
  { path: "/planning", name: "Planning & Strategy", icon: CalendarRange },
  { path: "/targets", name: "Target & KPI", icon: Target },
  { path: "/activities", name: "Marketing Activities", icon: ClipboardList },
  { path: "/outputs", name: "Output & Results", icon: Boxes },
  { path: "/budget", name: "Budget Management", icon: Wallet },
  { path: "/reports", name: "Executive Reports", icon: ChartNoAxesCombined },
  { path: "/settings", name: "Settings", icon: Settings },
];
