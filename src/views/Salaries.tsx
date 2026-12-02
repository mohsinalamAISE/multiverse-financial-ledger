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
import { cash, nextSalaryRelease } from "../lib/calc";
import { useLedger, useLedgerActions } from "../lib/LedgerContext";
import { f, today } from "../lib/format";

export function SalariesView() {
  const { state, viewerMode } = useLedger();
  const { setState, save, pushEntry } = useLedgerActions();
  const [sn, setSn] = useState("");
  const [sr, setSr] = useState("");
  const [sm, setSm] = useState("");

  const nx = nextSalaryRelease();
  const total = state.salaries.reduce((a, s) => a + s.amt, 0);
  const cashv = cash(state);

  function releaseSalary(id: number) {
    const s = state.salaries.find((x) => x.id === id);
    if (!s) return;
  if (!window.confirm(`Release salary for ${s.role} — PKR ${f(s.amt)}?`)) return;
    const ne = {
      id: state.id,
      d: today(),
      type: "salary",
      dir: "dr" as const,
      usd: s.amt / state.rate,
      rate: state.rate,
      pkr: s.amt,
      by: "System",
      note: `Salary released — ${s.role} (${s.name}) · due ${nx.key}`,
      ver: 0,
    };
    setState((prev) => ({
      ...prev,
      id: prev.id + 1,
      salaries: prev.salaries.map((x) => (x.id === id ? { ...x, rel: nx.key } : x)),
    }));
    pushEntry(ne);
  }

  return (
    <>
      <Card>
        <SectionTitle>Monthly salaries — 1st to 1st</SectionTitle>
        <p className="prose">
          Salary for the month is released on the <strong>10th</strong>. Next release:{" "}
          <strong>{nx.date.toDateString()}</strong> (
          {nx.days === 0 ? "due today" : `${nx.days} days left`}).
        </p>
        <p className="prose">
          Total payroll: <strong>PKR {f(total)}</strong> · Company cash:{" "}
          <strong className={cashv < total ? "tone-bad" : ""}>PKR {f(cashv)}</strong>
          {cashv < total ? (
            <>
              {" "}
              · <span className="tone-bad strong">Shortfall PKR {f(total - cashv)}</span>
            </>
          ) : null}
        </p>
      </Card>

      <Card>
        <SectionTitle>Dedicated salaried people</SectionTitle>
        <DataTable
          headers={["Person", "Role", "Monthly PKR", "Status", ""]}
          rows={state.salaries.map((s) => {
            const rel = s.rel === nx.key;
            return [
              <>
                {s.name}
                {s.ref ? ` ${""}` : null}
                {s.ref ? <Pill>Reference</Pill> : null}
              </>,
              s.role,
              f(s.amt),
              rel ? <Pill tone="good">Released</Pill> : <Pill>Pending</Pill>,
              rel
                ? `Released for ${nx.key}`
                : viewerMode
                  ? `Last: ${s.rel || "—"}`
                  : (
                      <>
                        <Button variant="ghost" onClick={() => releaseSalary(s.id)}>
                          Release
                        </Button>{" "}
                        <span className="subtle">last: {s.rel || "—"}</span>
                      </>
                    ),
            ];
          })}
          empty="No salaried people yet."
        />
      </Card>

      {!viewerMode && (
        <Card>
          <SectionTitle>Add salaried person</SectionTitle>
          <FormGrid
            onSubmit={() => {
              const nm = sn.trim();
              const rl = sr.trim();
              const am = +sm || 0;
              if (!nm || !rl || !am) return;
              setState((s) => ({
                ...s,
                salaries: [
                  ...s.salaries,
                  { id: Date.now(), name: nm, role: rl, amt: am, ref: 0, rel: "" },
                ],
              }));
              save();
              setSn("");
              setSr("");
              setSm("");
            }}
          >
            <Field label="Name">
              <Input required value={sn} onChange={(e) => setSn(e.target.value)} />
            </Field>
            <Field label="Role">
              <Input required value={sr} onChange={(e) => setSr(e.target.value)} />
            </Field>
            <Field label="Monthly salary PKR">
              <Input type="number" required value={sm} onChange={(e) => setSm(e.target.value)} />
            </Field>
            <Button type="submit" variant="secondary">
              Add person
            </Button>
          </FormGrid>
        </Card>
      )}
    </>
  );
}