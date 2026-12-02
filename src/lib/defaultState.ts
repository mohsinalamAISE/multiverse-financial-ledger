import type { LedgerState } from "./types";

export const defaultState = (): LedgerState => ({
  open: 189745,
  rate: 267,
  id: 1,
  base: 585585.49,
  entries: [],
  deals: [],
  closings: [],
  comms: [],
  stmts: [],
  audit: [],
  chk: {},
  types: ["salary", "expense", "rep", "mira"],
  loans: [
    { d: "2026-10-18", who: "Umair", amt: 4000, why: "Personal advance", st: 0 },
    { d: "2026-10-20", who: "James", amt: 6000, why: "Personal advance", st: 0 },
    { d: "2026-10-23", who: "James", amt: 20000, why: "Personal advance", st: 0 },
    { d: "2026-10-28", who: "Umair", amt: 25000, why: "Personal advance", st: 0 },
  ],
  sales: [
    { d: "01-Oct", n: 4, u: 480 },
    { d: "05-Oct", n: 11, u: 1320 },
    { d: "11-Oct", n: 11, u: 1320 },
    { d: "16-Oct", n: 10, u: 1200 },
    { d: "24-Oct", n: 7, u: 560 },
    { d: "27-Oct", n: 0, u: 300 },
  ],
  salaries: [
    {
      id: 101,
      name: "(Name pending)",
      role: "GHL Expert (replaces Faizyab)",
      amt: 80000,
      ref: 1,
      rel: "",
    },
    {
      id: 102,
      name: "(Name pending)",
      role: "SEO / GEO / AEO person",
      amt: 180000,
      ref: 1,
      rel: "",
    },
  ],
});

export const STORAGE_KEY = "mvg_local_v2";
export const SECRET_KEY = "mvg_sync_secret";
export const UNLOCK_KEY = "mvg_unlocked_v3";