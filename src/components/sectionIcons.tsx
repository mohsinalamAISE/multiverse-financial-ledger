import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  BadgeDollarSign,
  BookOpen,
  ClipboardList,
  History,
  Landmark,
  LayoutDashboard,
  PieChart,
  Scale,
  Users,
  Wallet,
} from "lucide-react";
import type { TabId } from "../lib/types";

export const SECTION_ICONS: Record<TabId, LucideIcon> = {
  overview: LayoutDashboard,
  entries: ArrowLeftRight,
  ledger: BookOpen,
  deals: BadgeDollarSign,
  team: Users,
  salaries: Wallet,
  settlement: Scale,
  cfo: PieChart,
  history: History,
};

export const FINANCE_ICONS = {
  balance: Landmark,
  showups: ClipboardList,
  sales: BadgeDollarSign,
  agents: Users,
  expenses: PieChart,
  loans: Scale,
  payroll: Wallet,
  backup: BookOpen,
  sync: ArrowLeftRight,
} as const;