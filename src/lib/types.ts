export type EntryDir = "cr" | "dr";

export interface LedgerEntry {
  id: number;
  d: string;
  type: string;
  dir: EntryDir;
  usd: number;
  rate: number;
  pkr: number;
  by: string;
  note?: string;
  ref?: string;
  deal?: number;
  show?: number;
  mira?: number;
  ver: number;
  synced?: number;
  s?: number;
}

export interface Loan {
  d: string;
  who: string;
  amt: number;
  why?: string;
  st: number;
  debited?: number;
  synced?: number;
}

export interface Deal {
  id: number;
  clinic: string;
  amt: number;
  d: string;
  by: string;
  note?: string;
}

export interface Closing {
  d: string;
  n: string;
  val: number;
  rec: number;
  x?: string;
}

export interface Comm {
  d: string;
  w: string;
  c: string;
  x: string;
  a?: number;
}

export interface Stmt {
  d: string;
  x: string;
  pkr: number;
  used: number;
}

export interface AuditRow {
  t: string;
  a: string;
  x: string;
}

export interface Salary {
  id: number;
  name: string;
  role: string;
  amt: number;
  ref: number;
  rel: string;
}

export interface SaleRow {
  d: string;
  n: number;
  u: number;
}

export interface LedgerState {
  open: number;
  rate: number;
  id: number;
  base: number;
  entries: LedgerEntry[];
  deals: Deal[];
  closings: Closing[];
  comms: Comm[];
  stmts: Stmt[];
  audit: AuditRow[];
  chk: Record<number, boolean>;
  types: string[];
  loans: Loan[];
  sales: SaleRow[];
  salaries: Salary[];
  _rev?: number;
}

export type TabId =
  | "overview"
  | "entries"
  | "ledger"
  | "deals"
  | "team"
  | "salaries"
  | "settlement"
  | "cfo"
  | "history";

export const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "entries", label: "Entries" },
  { id: "ledger", label: "Ledger" },
  { id: "deals", label: "Deals" },
  { id: "team", label: "Team" },
  { id: "salaries", label: "Salaries" },
  { id: "settlement", label: "Settlement" },
  { id: "cfo", label: "CFO Review" },
  { id: "history", label: "History" },
];