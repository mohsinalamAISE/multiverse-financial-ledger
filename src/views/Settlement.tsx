import { Button, Card } from "../components/ui";
import { calcSplit, cash, loanOut } from "../lib/calc";
import { settleMonth } from "../lib/actions";
import { useLedger, useLedgerActions } from "../lib/LedgerContext";
import { f } from "../lib/format";

export function SettlementView() {
  const { state, viewerMode } = useLedger();
  const { setState, save } = useLedgerActions();
  const p = Math.max(0, cash(state));
  const c = calcSplit(state, p);

  return (
    <Card className="card--dark" glass={false}>
      <p className="metric__label">Company balance</p>
      <p className="balance-mid tone-good">PKR {f(p)}</p>
      <p className="prose subtle">
        Split in three — company keeps its share plus loans advanced; each partner&apos;s share
        minus their loans.
      </p>

      <div className="table-wrap">
        <table className="data-table data-table--invert">
          <thead>
            <tr>
              <th scope="col">Partner</th>
              <th className="rt" scope="col">Share</th>
              <th className="rt" scope="col">Loans</th>
              <th className="rt" scope="col">Net</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Company</td>
              <td className="rt">{f(c.s)}</td>
              <td className="rt tone-good">+{f(loanOut(state, "James") + loanOut(state, "Umair"))}</td>
              <td className="rt strong tone-good">
                {f(c.s + loanOut(state, "James") + loanOut(state, "Umair"))}
              </td>
            </tr>
            {c.out.map((x) => (
              <tr key={x.w}>
                <td>{x.w}</td>
                <td className="rt">{f(c.s)}</td>
                <td className="rt tone-bad">−{f(x.l)}</td>
                <td className={`rt strong ${x.n < 0 ? "tone-bad" : "tone-good"}`}>
                  {x.n < 0 ? `owes ${f(-x.n)}` : f(x.n)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="prose subtle">
        Shares are company cash ÷ 3. Loans advanced (James {f(loanOut(state, "James"))} · Umair{" "}
        {f(loanOut(state, "Umair"))}) reduce partner nets.
        {c.short > 0 ? (
          <>
            {" "}
            <span className="tone-bad">Shortfall {f(c.short)} becomes partner payable.</span>
          </>
        ) : null}
      </p>

      {!viewerMode && (
        <Button variant="secondary" onClick={() => settleMonth(state, setState, save)}>
          Settle month
        </Button>
      )}
    </Card>
  );
}