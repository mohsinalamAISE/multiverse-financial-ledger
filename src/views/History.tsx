import { Card, DataTable, Pill, SectionTitle } from "../components/ui";

export function HistoryView() {
  return (
    <>
      <Card>
        <SectionTitle>Old books closed · Oct 30, 2026</SectionTitle>
        <p className="prose subtle">
          Closed as unverified — too complicated to reconcile. Only new, verified entries from today.
        </p>
        <DataTable
          headers={["Closed question", "Status"]}
          rows={[
            ["Mira 44,010 question", <Pill key="a">Closed</Pill>],
            ["$280 clinic gap", <Pill key="b">Closed</Pill>],
            ["Old 658,483 figure", <Pill key="c">Closed</Pill>],
            ["Cash-vs-profit gap", <Pill key="d">Closed</Pill>],
            ["Weekly receipts / opening / unrecorded questions", <Pill key="e">Closed</Pill>],
          ]}
          empty=""
        />
      </Card>

      <Card>
        <SectionTitle>Carried-forward positions · Oct 30, 2026</SectionTitle>
        <DataTable
          headers={["Position", "Value"]}
          rows={[
            ["Cash", "PKR 189,745"],
            ["Mira pending", "$0"],
            ["Loans", "James 26,000 · Umair 29,000"],
            ["Monthly salaries", "260,000 (80,000 + 180,000)"],
            ["SMM / VA", "$1,500/mo · $560/wk"],
          ]}
          empty=""
        />
      </Card>

      <Card>
        <SectionTitle>Historical October P&amp;L</SectionTitle>
        <p className="prose">
          Revenue 1,387,560 − Agents 162,620 − Mira 203,181 − Opex 436,173.51 ={" "}
          <strong className="tone-good">585,585.49</strong>
        </p>
      </Card>
    </>
  );
}