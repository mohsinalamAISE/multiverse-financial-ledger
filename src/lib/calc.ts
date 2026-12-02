import type { Deal, LedgerEntry, LedgerState, Loan } from "./types";

const INC = ["Clinic", "VA", "SMM", "Other"];

export function cash(state: LedgerState) {
  return (
    state.open +
    state.entries.reduce((a, e) => a + (e.dir === "cr" ? e.pkr : -e.pkr), 0)
  );
}

export function showups(state: LedgerState) {
  return (
    state.sales.reduce((a, s) => a + s.n, 0) +
    state.entries.reduce((a, e) => a + (e.show || 0), 0)
  );
}

export function accr(state: LedgerState) {
  return (
    state.sales.reduce((a, s) => a + s.u, 0) +
    state.entries.reduce(
      (a, e) => a + (e.dir === "cr" && e.type === "Clinic" ? e.usd : 0),
      0
    )
  );
}

export function miraP(state: LedgerState) {
  return state.entries.reduce(
    (a, e) =>
      a +
      (e.mira || 0) -
      (e.type === "mira" && e.dir === "dr" ? e.pkr / e.rate : 0),
    0
  );
}

export function loanOut(state: LedgerState, who?: string) {
  return state.loans
    .filter((l) => l.st === 0 && (!who || l.who === who))
    .reduce((a, l) => a + l.amt, 0);
}

export function dealStatus(state: LedgerState, d: Deal) {
  const r = state.entries
    .filter((e) => e.deal === d.id)
    .reduce((a, e) => a + e.usd, 0);
  const due = Math.max(0, d.amt - r);
  const st = r >= d.amt ? "Paid" : r > 0 ? "Partial" : "Unpaid";
  return { r, due, st };
}

export function profit(state: LedgerState) {
  return (
    state.base +
    state.entries
      .filter((e) => !e.s)
      .reduce((a, e) => {
        const crInc =
          e.dir === "cr" && INC.includes(e.type)
            ? e.pkr - (e.mira || 0) * e.rate
            : 0;
        const drExp =
          e.dir === "dr" && !["loan", "draw", "mira"].includes(e.type)
            ? e.pkr
            : 0;
        return a + crInc - drExp;
      }, 0)
  );
}

export function calcSplit(state: LedgerState, pool: number) {
  const s = pool / 3;
  const partners = ["James", "Umair"].map((w) => {
    const l = loanOut(state, w);
    const n = s - l;
    return { w, l, n };
  });
  const need = partners.reduce((a, x) => a + Math.max(0, x.n), 0);
  const av = cash(state);
  const paid = Math.min(need, av);
  return { s, out: partners, need, av, paid, short: need - paid };
}

export function migrateLoans(state: LedgerState): boolean {
  let ch = false;
  if (!state.id) state.id = 1;
  state.loans.forEach((l) => {
    if (l.st === 0 && !l.debited && l.d > "2026-10-28") {
      l.debited = 1;
      state.entries.push({
        id: state.id++,
        d: l.d,
        type: "loan",
        dir: "dr",
        usd: l.amt / state.rate,
        rate: state.rate,
        pkr: l.amt,
        by: "System",
        note: `Personal advance — ${l.who} (auto-synced)`,
        ver: 0,
      });
      ch = true;
    }
  });
  return ch;
}

export function lastDeduction(entries: LedgerEntry[]) {
  for (let k = entries.length - 1; k >= 0; k--) {
    if (entries[k].dir === "dr") return entries[k];
  }
  return null;
}

export function nextSalaryRelease() {
  const n = new Date();
  const y = n.getFullYear();
  const mo = n.getMonth();
  const d =
    n.getDate() <= 10 ? new Date(y, mo, 10) : new Date(y, mo + 1, 10);
  const days = Math.ceil(
    (d.getTime() - new Date(y, mo, n.getDate()).getTime()) / 86400000
  );
  return { date: d, key: d.toISOString().slice(0, 10), days };
}