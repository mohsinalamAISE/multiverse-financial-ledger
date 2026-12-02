import { useState } from "react";
import {
  Button,
  Card,
  DataTable,
  Field,
  FormGrid,
  Input,
  Metric,
  Pill,
  SectionTitle,
  Select,
} from "../components/ui";
import { loanOut } from "../lib/calc";
import { useLedger, useLedgerActions } from "../lib/LedgerContext";
import { f, today } from "../lib/format";

const PARTNERS = ["James", "Umair"];

export function TeamView() {
  const { state, viewerMode } = useLedger();
  const { setState, save, pushLoan } = useLedgerActions();
  const [ld, setLd] = useState(today());
  const [lw, setLw] = useState("James");
  const [la, setLa] = useState("");
  const [lr, setLr] = useState("");

  function addLoan() {
    const amt = +la || 0;
    if (!amt) return;
    const loan = {
      d: ld,
      who: lw,
      amt,
      why: lr || "Personal advance",
      st: 0,
      debited: 1,
    };
    const entry = {
      id: state.id,
      d: ld,
      type: "loan",
      dir: "dr" as const,
      usd: amt / state.rate,
      rate: state.rate,
      pkr: amt,
      by: "System",
      note: `Personal advance — ${lw}${lr ? ` · ${lr}` : ""}`,
      ver: 0,
    };
    setState((s) => ({ ...s, id: s.id + 1 }));
    pushLoan(loan, entry);
  }

  return (
    <>
      <Card>
        <SectionTitle>Personal loans</SectionTitle>
        {!viewerMode && (
          <FormGrid onSubmit={addLoan}>
            <Field label="Date">
              <Input type="date" value={ld} onChange={(e) => setLd(e.target.value)} />
            </Field>
            <Field label="Who">
              <Select value={lw} onChange={setLw} options={PARTNERS} />
            </Field>
            <Field label="Amount PKR">
              <Input type="number" required value={la} onChange={(e) => setLa(e.target.value)} />
            </Field>
            <Field label="Reason">
              <Input value={lr} onChange={(e) => setLr(e.target.value)} />
            </Field>
            <Button type="submit" variant="secondary">
              Add loan
            </Button>
          </FormGrid>
        )}
        <DataTable
          headers={["Date", "Who", "Amount PKR", "Reason", "Status"]}
          rows={state.loans.map((l) => [
            l.d,
            l.who,
            f(l.amt),
            l.why || "",
            l.st ? (
              <Pill tone="good">Settled</Pill>
            ) : (
              <>
                <Pill tone="bad">Outstanding</Pill>{" "}
                <span className="subtle">{l.debited ? "cash out" : "pre-book"}</span>
              </>
            ),
          ])}
          empty=""
        />
      </Card>

      <div className="metric-grid metric-grid--2">
        {PARTNERS.map((w) => (
          <Card key={w}>
            <Metric
              label={`${w} outstanding`}
              value={`PKR ${f(loanOut(state, w))}`}
              tone="bad"
            />
          </Card>
        ))}
      </div>

      <Card>
        <SectionTitle>Team updates · Oct 30</SectionTitle>
        <DataTable
          headers={["Item", "Update", "Monthly PKR"]}
          rows={[
            ["Faizyab", "Settled — 48,750 for 3 weeks was final", <Pill tone="good">Settled</Pill>],
            ["New hire (replaces Faizyab)", "Monthly confirmed; name TBC", "80,000"],
            ["Meta + Google Ads", "Run free by the team", "0"],
            ["SEO / GEO / AEO person", "Monthly confirmed; Umair to manage", "180,000"],
            [<strong key="t">New monthly recurring</strong>, "", <strong key="a">{f(260000)}</strong>],
          ]}
          empty=""
        />
      </Card>
    </>
  );
}