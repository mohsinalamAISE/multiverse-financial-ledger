import { useState } from "react";
import { Card, DataTable, Field, Input, SectionTitle } from "../components/ui";
import { calcSplit, cash, dealStatus, loanOut, miraP } from "../lib/calc";
import { useLedger } from "../lib/LedgerContext";
import { f } from "../lib/format";

const CHECKLIST = [
  "Statement lines added",
  "Entries matched or confirmed",
  "Closings % reviewed",
  "Loans reviewed",
  "Profit settled (÷3)",
  "Mira paid",
] as const;

export function CfoView() {
  const { state, setState, save, viewerMode } = useLedger();
  const [pool, setPool] = useState(String(Math.round(cash(state))));
  const c = calcSplit(state, +pool || 0);
  const pay = state.entries.filter((e) => e.ver < 2).length;
  const pl: [string, number][] = [
    ["Revenue", 1387560],
    ["Agents", -162620],
    ["Mira", -203181],
    ["Opex", -436173.51],
  ];

  return (
    <>
      <Card>
        <SectionTitle>Settlement rule</SectionTitle>
        <p className="prose">Only cash in the company is split in three. No profit projections.</p>
        <p className="strong">Company cash ÷ 3 = each share</p>
      </Card>

      <Card>
        <SectionTitle>Settlement calculator</SectionTitle>
        <Field label="Cash to split (PKR)">
          <Input value={pool} onChange={(e) => setPool(e.target.value)} />
        </Field>
        <DataTable
          headers={["Partner", "Share", "Loans", "Net"]}
          rows={[
            [
              "Company",
              f(c.s),
              <span key="l" className="tone-good">
                +{f(loanOut(state, "James") + loanOut(state, "Umair"))}
              </span>,
              <strong key="n">{f(c.s + loanOut(state, "James") + loanOut(state, "Umair"))}</strong>,
            ],
            ...c.out.map((x) => [
              x.w,
              f(c.s),
              <span key="l" className="tone-bad">
                −{f(x.l)}
              </span>,
              <strong key="n" className={x.n < 0 ? "tone-bad" : "tone-good"}>
                {f(x.n)}
              </strong>,
            ]),
          ]}
          empty=""
        />
        <p className="prose subtle">
          Cash {f(c.av)} · paid {f(c.paid)} ·{" "}
          {c.short > 0 ? (
            <span className="tone-bad">payable {f(c.short)}</span>
          ) : (
            "no shortfall"
          )}
        </p>
      </Card>

      <Card>
        <SectionTitle>October P&amp;L (closed history)</SectionTitle>
        <DataTable
          headers={["Line", "PKR"]}
          rows={[
            ...pl.map(([name, v]) => [
              name,
              <span key="v" className={v < 0 ? "tone-bad" : ""}>
                {f(v, v % 1 ? 2 : 0)}
              </span>,
            ]),
            [
              <strong key="n">Net</strong>,
              <strong key="v" className="tone-good">
                {f(585585.49, 2)}
              </strong>,
            ],
          ]}
          empty=""
        />
      </Card>

      <Card>
        <SectionTitle>Receivables &amp; payables</SectionTitle>
        <DataTable
          headers={["Item", "Amount"]}
          rows={[
            ["VA invoice pending", <strong key="a">$960</strong>],
            ["SMM invoice", <strong key="b">$1,500</strong>],
            [
              "Clinic deals due",
              <strong key="c" className="tone-bad">
                ${f(state.deals.reduce((a, d) => a + dealStatus(state, d).due, 0))}
              </strong>,
            ],
            [
              "Mira pending",
              <strong key="d" className="tone-good">
                ${f(miraP(state), 2)}
              </strong>,
            ],
            [
              "Partner loans outstanding",
              <strong key="e" className="tone-bad">
                PKR {f(loanOut(state))}
              </strong>,
            ],
            ["Entries not statement-matched", <strong key="f">{pay}</strong>],
          ]}
          empty=""
        />
      </Card>

      <Card>
        <SectionTitle>Unit economics per show-up</SectionTitle>
        <DataTable
          headers={["Lead source", "Margin / show-up"]}
          rows={[
            ["Azeez ($20 USD)", <strong className="tone-good">$76.67</strong>],
            ["Fatima ($25 USD)", <strong className="tone-good">$71.67</strong>],
            ["Other reps (5,000 PKR)", <strong className="tone-good">$77.94</strong>],
            ["Self-dialed", <strong className="tone-good">$96.67</strong>],
            ["SMM / VA", <strong className="tone-good">100%</strong>],
          ]}
          empty=""
        />
      </Card>

      <Card>
        <SectionTitle>Risk flags</SectionTitle>
        <DataTable
          headers={["Risk", "Note"]}
          rows={[
            ["Mira $50 figure challenged", <strong className="tone-bad">~$430 contingent liability</strong>],
            ["Single-clinic concentration", "All sales from one clinic"],
            ["Verbal-only agreements", "No written terms"],
            ["No tax reserve tracked", "Nothing set aside"],
          ]}
          empty=""
        />
      </Card>

      <Card>
        <SectionTitle>Month-end close checklist</SectionTitle>
        <ul className="checklist">
          {CHECKLIST.map((label, k) => (
            <li key={label}>
              <label className="check-row">
                <input
                  type="checkbox"
                  disabled={viewerMode}
                  checked={!!state.chk[k]}
                  onChange={(e) => {
                    setState((s) => ({
                      ...s,
                      chk: { ...s.chk, [k]: e.target.checked },
                    }));
                    save();
                  }}
                />
                {label}
              </label>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}