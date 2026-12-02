import { useMemo, useState } from "react";
import {
  Button,
  Card,
  DataTable,
  Field,
  FormGrid,
  Input,
  Pill,
  SectionTitle,
  Select,
} from "../components/ui";
import { accr, dealStatus, showups } from "../lib/calc";
import { useLedger, useLedgerActions } from "../lib/LedgerContext";
import { f, today } from "../lib/format";

const PARTNERS = ["James", "Umair"];

export function DealsView() {
  const { state, viewerMode } = useLedger();
  const { setState, save } = useLedgerActions();

  const [dc, setDc] = useState("");
  const [da, setDa] = useState("");
  const [dt, setDt] = useState(today());
  const [db, setDb] = useState("James");
  const [dn, setDn] = useState("");

  const [cd, setCd] = useState(today());
  const [cn, setCn] = useState("");
  const [cv, setCv] = useState("");
  const [cr, setCr] = useState("");
  const [cx, setCx] = useState("");

  const [md, setMd] = useState(today());
  const [mw, setMw] = useState("James");
  const [mc, setMc] = useState("");
  const [mx, setMx] = useState("");
  const [ma, setMa] = useState("");

  const ds = state.deals.map((d) => ({ d, ...dealStatus(state, d) }));
  const totalDue = ds.reduce((a, x) => a + x.due, 0);
  const rv = state.closings.reduce((a, c) => a + c.rec, 0);
  const vl = state.closings.reduce((a, c) => a + c.val, 0);
  const ov = vl ? (rv / vl) * 100 : 0;

  const shRows = useMemo(() => {
    const byDate: Record<string, { n: number; u: number }> = {};
    state.entries.forEach((e) => {
      if ((e.show || 0) > 0 || (e.dir === "cr" && e.type === "Clinic" && (e.usd || 0) > 0)) {
        const k = e.d;
        byDate[k] = byDate[k] || { n: 0, u: 0 };
        byDate[k].n += e.show || 0;
        byDate[k].u += e.usd || 0;
      }
    });
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return Object.keys(byDate)
      .sort()
      .map((d) => {
        const p = d.split("-");
        const fmt = p.length === 3 ? `${p[2]}-${months[+p[1] - 1]}` : d;
        return [fmt, byDate[d].n, `$${f(byDate[d].u)}`];
      });
  }, [state.entries]);

  return (
    <>
      <Card>
        <SectionTitle>Clinic deals · decided vs received</SectionTitle>
        {totalDue > 0 ? (
          <p className="alert-banner">
            Total due: <strong className="tone-bad">${f(totalDue)}</strong>
          </p>
        ) : null}
        {!viewerMode && (
          <FormGrid
            onSubmit={() => {
              setState((s) => ({
                ...s,
                id: s.id + 1,
                deals: [
                  ...s.deals,
                  { id: s.id, clinic: dc, amt: +da || 0, d: dt, by: db, note: dn },
                ],
              }));
              save();
              setDc("");
              setDa("");
            }}
          >
            <Field label="Clinic">
              <Input required value={dc} onChange={(e) => setDc(e.target.value)} />
            </Field>
            <Field label="Decided USD">
              <Input type="number" step="any" required value={da} onChange={(e) => setDa(e.target.value)} />
            </Field>
            <Field label="Date">
              <Input type="date" value={dt} onChange={(e) => setDt(e.target.value)} />
            </Field>
            <Field label="Decided by">
              <Select value={db} onChange={setDb} options={PARTNERS} />
            </Field>
            <Field label="Note">
              <Input value={dn} onChange={(e) => setDn(e.target.value)} />
            </Field>
            <Button type="submit" variant="secondary">
              Add deal
            </Button>
          </FormGrid>
        )}
        <DataTable
          headers={["Clinic", "Decided", "Received", "Due", "Status", "Progress"]}
          rows={ds.map((x) => [
            x.d.clinic,
            `$${f(x.d.amt)}`,
            <span key="r" className="tone-good strong">
              ${f(x.r)}
            </span>,
            x.due ? (
              <span key="d" className="tone-bad strong">
                ${f(x.due)}
              </span>
            ) : (
              "$0"
            ),
            <Pill key="s" tone={x.st === "Paid" ? "good" : x.st === "Unpaid" ? "bad" : "neutral"}>
              {x.st}
            </Pill>,
            <motionBar key="p" pct={Math.min(100, (x.r / x.d.amt) * 100)} />,
          ])}
          empty="No deals yet."
        />
      </Card>

      <Card>
        <SectionTitle>Closings · verify clinic %</SectionTitle>
        <p className="prose subtle">
          Claimed 5% (unverified). Overall implied: <strong>{f(ov, 2)}%</strong>
        </p>
        {!viewerMode && (
          <FormGrid
            onSubmit={() => {
              setState((s) => ({
                ...s,
                closings: [
                  ...s.closings,
                  { d: cd, n: cn, val: +cv || 0, rec: +cr || 0, x: cx },
                ],
              }));
              save();
            }}
          >
            <Field label="Date">
              <Input type="date" value={cd} onChange={(e) => setCd(e.target.value)} />
            </Field>
            <Field label="Deal / patient">
              <Input required value={cn} onChange={(e) => setCn(e.target.value)} />
            </Field>
            <Field label="Treatment value USD">
              <Input type="number" step="any" required value={cv} onChange={(e) => setCv(e.target.value)} />
            </Field>
            <Field label="Received USD">
              <Input type="number" step="any" required value={cr} onChange={(e) => setCr(e.target.value)} />
            </Field>
            <Field label="Note">
              <Input value={cx} onChange={(e) => setCx(e.target.value)} />
            </Field>
            <Button type="submit" variant="secondary">
              Log closing
            </Button>
          </FormGrid>
        )}
        <DataTable
          headers={["Date", "Deal", "Value", "Received", "Implied %", "Note"]}
          rows={state.closings.map((c) => {
            const p = (c.rec / c.val) * 100;
            const off = Math.abs(p - 5) > 0.25;
            return [
              c.d,
              c.n,
              `$${f(c.val)}`,
              `$${f(c.rec)}`,
              <>
                <strong className={off ? "tone-bad" : ""}>{f(p, 2)}%</strong>{" "}
                {off ? <Pill tone="bad">≠ 5%</Pill> : null}
              </>,
              c.x || "",
            ];
          })}
          empty="No closings logged."
        />
      </Card>

      <Card>
        <SectionTitle>Clinic communication log</SectionTitle>
        {!viewerMode && (
          <FormGrid
            onSubmit={() => {
              setState((s) => ({
                ...s,
                comms: [...s.comms, { d: md, w: mw, c: mc, x: mx, a: +ma || undefined }],
              }));
              save();
            }}
          >
            <Field label="Date">
              <Input type="date" value={md} onChange={(e) => setMd(e.target.value)} />
            </Field>
            <Field label="Who spoke">
              <Select value={mw} onChange={setMw} options={PARTNERS} />
            </Field>
            <Field label="Clinic">
              <Input value={mc} onChange={(e) => setMc(e.target.value)} />
            </Field>
            <Field label="Decided">
              <Input value={mx} onChange={(e) => setMx(e.target.value)} />
            </Field>
            <Field label="Amount USD">
              <Input type="number" step="any" value={ma} onChange={(e) => setMa(e.target.value)} />
            </Field>
            <Button type="submit" variant="secondary">
              Log
            </Button>
          </FormGrid>
        )}
        <DataTable
          headers={["Date", "Who", "Clinic", "Decided", "Amount"]}
          rows={state.comms.map((c) => [c.d, c.w, c.c, c.x, c.a ? `$${f(c.a)}` : ""])}
          empty="No conversations logged."
        />
      </Card>

      <Card>
        <SectionTitle>Weekly show-ups</SectionTitle>
        <DataTable
          headers={["Date", "Show-ups", "Accrued"]}
          rows={[
            ...state.sales.map((s) => [
              s.d,
              s.n || "0 leads (Zee research fee)",
              `$${f(s.u)}`,
            ]),
            ...shRows,
            [<strong key="t">Total</strong>, <strong key="n">{showups(state)}</strong>, <strong key="u">${f(accr(state))}</strong>],
          ]}
          empty=""
        />
      </Card>
    </>
  );
}

function motionBar({ pct }: { pct: number }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${pct}%` }} />
    </div>
  );
}