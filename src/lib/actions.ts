import { calcSplit, cash } from "./calc";
import type { LedgerEntry, LedgerState } from "./types";
import { today } from "./format";
import { syncEntry, syncLoan } from "./sync";

export async function syncNow(
  state: LedgerState,
  onUpdate: (fn: (s: LedgerState) => LedgerState) => void,
  onSave: () => void
) {
  const es = state.entries.filter((e) => !e.synced);
  const ls = state.loans.filter((l) => !l.synced);
  if (!es.length && !ls.length) return "Nothing waiting — all synced";
  if (!window.confirm(`Sync ${es.length} entries and ${ls.length} loans to the sheet?`)) return null;
  let okE = 0;
  let okL = 0;
  for (const e of es) {
    if (await syncEntry(e)) {
      okE++;
      onUpdate((s) => ({
        ...s,
        entries: s.entries.map((x) => (x.id === e.id ? { ...x, synced: 1 } : x)),
      }));
    }
  }
  for (const l of ls) {
    if (await syncLoan(l)) {
      okL++;
      onUpdate((s) => ({
        ...s,
        loans: s.loans.map((x) => (x === l ? { ...x, synced: 1 } : x)),
      }));
    }
  }
  onSave();
  return `Synced ${okE}/${es.length} entries · ${okL}/${ls.length} loans`;
}

export function settleMonth(
  state: LedgerState,
  setState: (fn: (s: LedgerState) => LedgerState) => void,
  save: () => void
) {
  const p = cash(state);
  if (p <= 0) {
    alert("No cash to settle.");
    return;
  }
  if (!window.confirm("Post drawings and zero all loans?")) return;
  const c = calcSplit(state, p);
  let left = c.av;
  const entries: LedgerEntry[] = [...state.entries];
  const audit = [...state.audit];

  c.out.forEach((x) => {
    const pay = Math.min(Math.max(0, x.n), left);
    left -= pay;
    if (pay > 0) {
      entries.push({
        id: state.id++,
        d: today(),
        type: "draw",
        dir: "dr",
        usd: pay / state.rate,
        rate: state.rate,
        pkr: pay,
        by: "System",
        note: `Settlement · ${x.w}`,
        ver: 0,
        s: 1,
      });
    }
    if (x.n < 0 || pay < x.n) {
      audit.push({
        t: new Date().toLocaleString(),
        a: "Settlement payable",
        x: `${x.w}: ${x.n < 0 ? "owes company " + pay : "company owes " + (x.n - pay)}`,
      });
    }
  });

  setState((s) => ({
    ...s,
    entries: entries.map((e) => ({ ...e, s: 1 })),
    loans: s.loans.map((l) => ({ ...l, st: 1 })),
    base: 0,
    audit: [
      ...audit,
      {
        t: new Date().toLocaleString(),
        a: "Month settled",
        x: `Cash PKR ${p}`,
      },
    ],
  }));
  save();
}