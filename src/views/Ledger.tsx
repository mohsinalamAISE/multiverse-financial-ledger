import { useState } from "react";
import {
  Button,
  Card,
  DataTable,
  Field,
  FormGrid,
  Input,
  Pill,
  SectionTitle,
} from "../components/ui";
import { cash } from "../lib/calc";
import { useLedger, useLedgerActions } from "../lib/LedgerContext";
import { f, today } from "../lib/format";

function verPill(ver: number) {
  if (ver === 2) return <Pill tone="good">Statement matched</Pill>;
  if (ver === 1) return <Pill>Partner confirmed</Pill>;
  return <Pill>Claimed only</Pill>;
}

export function LedgerView() {
  const { state, viewerMode } = useLedger();
  const { setState, save } = useLedgerActions();
  const [sd, setSd] = useState(today());
  const [sx, setSx] = useState("");
  const [sa, setSa] = useState("");

  let bal = state.open;
  const rows = state.entries
    .slice()
    .sort((a, b) => (a.d < b.d ? -1 : 1))
    .map((e) => {
      bal += e.dir === "cr" ? e.pkr : -e.pkr;
      return { e, bal };
    });

  function conf(id: number) {
    const e = state.entries.find((x) => x.id === id);
    if (!e) return;
    const other = e.by === "James" ? "Umair" : "James";
    if (window.confirm(`Has ${other} confirmed this entry?`)) {
      setState((s) => ({
        ...s,
        entries: s.entries.map((x) =>
          x.id === id ? { ...x, ver: Math.max(x.ver, 1) } : x
        ),
      }));
      save();
    }
  }

  function match(id: number) {
    const e = state.entries.find((x) => x.id === id);
    if (!e) return;
    const line = state.stmts.find((x) => !x.used && Math.abs(x.pkr - e.pkr) < 1);
    if (!line) {
      alert(`No unused statement line with PKR ${f(e.pkr)}.`);
      return;
    }
    setState((s) => ({
      ...s,
      stmts: s.stmts.map((x) => (x === line ? { ...x, used: 1 } : x)),
      entries: s.entries.map((x) => (x.id === id ? { ...x, ver: 2 } : x)),
    }));
    save();
  }

  function addStmt() {
    const pkr = +sa || 0;
    if (!pkr) return;
    setState((s) => ({
      ...s,
      stmts: [...s.stmts, { d: sd, x: sx, pkr, used: 0 }],
    }));
    save();
    setSx("");
    setSa("");
  }

  const ledgerRows = rows.map(({ e, bal }) => [
    e.d,
    e.type,
    e.note || "",
    <span key="a" className={e.dir === "cr" ? "tone-good" : "tone-bad"}>
      {e.dir === "cr" ? "+" : "−"}
      {f(e.pkr)}
    </span>,
    <strong key="b">{f(bal)}</strong>,
    e.by,
    <span key="v" className="verify-cell">
      {verPill(e.ver)}
      {!viewerMode && e.ver < 2 ? (
        <>
          <Button variant="ghost" onClick={() => conf(e.id)}>
            Confirm
          </Button>
          <Button variant="ghost" onClick={() => match(e.id)}>
            Match
          </Button>
        </>
      ) : null}
    </span>,
  ]);

  const term = [
    `Opening`.padEnd(11) + "balance".padStart(22) + `  bal ${f(state.open).padStart(10)}`,
    ...rows.map(
      ({ e, bal }) =>
        `${e.d}`.padEnd(11) +
        `${e.type}`.padEnd(9) +
        `${(e.dir === "cr" ? "+" : "−") + f(e.pkr)}`.padStart(11) +
        `  bal ${f(bal).padStart(10)}`
    ),
  ].join("\n");

  return (
    <>
      <Card>
        <p className="metric__label">Company balance</p>
        <p className="balance-mid tone-good">PKR {f(cash(state))}</p>
      </Card>

      <Card>
        <SectionTitle>Ledger</SectionTitle>
        <DataTable
          headers={["Date", "Type", "Detail", "Amount", "Balance", "By", "Verification"]}
          rows={ledgerRows}
          empty=""
        />
      </Card>

      <Card>
        <SectionTitle>Bank statement lines</SectionTitle>
        {!viewerMode && (
          <FormGrid onSubmit={addStmt}>
            <Field label="Date">
              <Input type="date" value={sd} onChange={(e) => setSd(e.target.value)} />
            </Field>
            <Field label="Description">
              <Input value={sx} onChange={(e) => setSx(e.target.value)} />
            </Field>
            <Field label="Amount PKR">
              <Input type="number" step="any" required value={sa} onChange={(e) => setSa(e.target.value)} />
            </Field>
            <Button type="submit" variant="secondary">
              Add line
            </Button>
          </FormGrid>
        )}
        <DataTable
          headers={["Date", "Description", "PKR", "Status"]}
          rows={state.stmts.map((s) => [
            s.d,
            s.x,
            f(s.pkr),
            s.used ? <Pill tone="good">Matched</Pill> : <Pill>Unused</Pill>,
          ])}
          empty="Add lines from your bank or Payoneer statement to verify entries."
        />
      </Card>

      <Card>
        <SectionTitle>Live terminal</SectionTitle>
        <pre className="terminal" aria-label="Ledger terminal view">
          {term}
        </pre>
      </Card>
    </>
  );
}