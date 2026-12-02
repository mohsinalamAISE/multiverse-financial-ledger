import { useMemo, useState } from "react";
import {
  Button,
  Card,
  DataTable,
  Field,
  FormGrid,
  Input,
  SectionTitle,
  Select,
} from "../components/ui";
import { useLedger, useLedgerActions } from "../lib/LedgerContext";
import { f, today } from "../lib/format";

const PAYOUT_SOURCES = ["Clinic", "VA", "SMM", "Other"];
const PARTNERS = ["James", "Umair"];

export function EntriesView() {
  const { state, viewerMode } = useLedger();
  const { setState, save, pushEntry } = useLedgerActions();

  const [pd, setPd] = useState(today());
  const [ps, setPs] = useState("Clinic");
  const [pn, setPn] = useState("");
  const [pu, setPu] = useState("");
  const [pr, setPr] = useState(String(state.rate));
  const [pb, setPb] = useState("James");
  const [pf, setPf] = useState("");
  const [pl, setPl] = useState("");
  const [pt, setPt] = useState("");

  const [gd, setGd] = useState(today());
  const [gt, setGt] = useState(state.types[0]);
  const [gc, setGc] = useState("PKR");
  const [ga, setGa] = useState("");
  const [gr, setGr] = useState(String(state.rate));
  const [gb, setGb] = useState("James");
  const [gf, setGf] = useState("");
  const [gn, setGn] = useState("");

  const pkrPreview = useMemo(() => {
    const usd = +pu || 0;
    const rate = +pr || state.rate;
    return usd * rate;
  }, [pu, pr, state.rate]);

  function autoUsdFromShowups(nextPs: string, show: string) {
    if (nextPs === "Clinic" && show && document.activeElement?.id !== "payout-usd") {
      setPu(String((+show || 0) * 120));
    }
  }

  function recordPayout() {
    const usd = +pu || 0;
    const rate = +pr || state.rate;
    const show = ps === "Clinic" ? +pn || 0 : 0;
    const ne = {
      id: state.id,
      d: pd,
      type: ps,
      dir: "cr" as const,
      usd,
      rate,
      pkr: usd * rate,
      show,
      mira: (show * 70) / 3,
      by: pb,
      ref: pf,
      note: `${ps}${show ? ` · ${show} show-ups` : ""}${pt ? ` · ${pt}` : ""}`,
      deal: +pl || 0,
      ver: 0,
    };
    setState((s) => ({ ...s, id: s.id + 1 }));
    pushEntry(ne);
  }

  function recordGeneral() {
    const rate = +gr || state.rate;
    const a = +ga || 0;
    const usd = gc === "USD" ? a : a / rate;
    const ne = {
      id: state.id,
      d: gd,
      type: gt,
      dir: "dr" as const,
      usd,
      rate,
      pkr: usd * rate,
      by: gb,
      ref: gf,
      note: gn,
      ver: 0,
    };
    setState((s) => ({ ...s, id: s.id + 1 }));
    pushEntry(ne);
  }

  function delEntry(id: number) {
    const e = state.entries.find((x) => x.id === id);
    if (!e || !window.confirm("Delete this entry? Audit trail keeps a record.")) return;
    setState((s) => ({
      ...s,
      audit: [
        ...s.audit,
        {
          t: new Date().toLocaleString(),
          a: `Deleted ${e.type}`,
          x: `${e.d} · PKR ${f(e.pkr)} · by ${e.by} · ${e.note || ""}`,
        },
      ],
      entries: s.entries.filter((x) => x.id !== id),
    }));
    save();
  }

  const types = state.types.map((t) => t[0].toUpperCase() + t.slice(1));

  const entryRows = [...state.entries].reverse().map((e) => [
    e.d,
    e.type,
    e.note || "",
    <span key="amt" className={e.dir === "cr" ? "tone-good" : "tone-bad"}>
      {e.dir === "cr" ? "+" : "−"}
      {f(e.pkr)}
    </span>,
    e.by,
    viewerMode ? null : (
      <Button key="del" variant="ghost" onClick={() => delEntry(e.id)}>
        Delete
      </Button>
    ),
  ]);

  return (
    <>
      {!viewerMode && (
        <>
          <Card>
            <SectionTitle>Payout came</SectionTitle>
            <FormGrid onSubmit={recordPayout}>
              <Field label="Date" htmlFor="payout-date">
                <Input id="payout-date" type="date" value={pd} onChange={(e) => setPd(e.target.value)} />
              </Field>
              <Field label="Source">
                <Select
                  value={ps}
                  onChange={(v) => {
                    setPs(v);
                    autoUsdFromShowups(v, pn);
                  }}
                  options={PAYOUT_SOURCES}
                />
              </Field>
              <Field label="Show-ups (clinic)" htmlFor="payout-show">
                <Input
                  id="payout-show"
                  type="number"
                  min={0}
                  value={pn}
                  onChange={(e) => {
                    setPn(e.target.value);
                    autoUsdFromShowups(ps, e.target.value);
                  }}
                />
              </Field>
              <Field label="Amount USD" htmlFor="payout-usd">
                <Input
                  id="payout-usd"
                  type="number"
                  step="any"
                  required
                  value={pu}
                  onChange={(e) => setPu(e.target.value)}
                />
              </Field>
              <Field label="PKR rate">
                <Input type="number" step="any" value={pr} onChange={(e) => setPr(e.target.value)} />
              </Field>
              <Field label="PKR equivalent">
                <p className="strong">PKR {f(pkrPreview)}</p>
              </Field>
              <Field label="Entered by">
                <Select value={pb} onChange={setPb} options={PARTNERS} />
              </Field>
              <Field label="Claimed ref">
                <Input value={pf} onChange={(e) => setPf(e.target.value)} />
              </Field>
              <Field label="Against deal">
                <Select
                  value={pl}
                  onChange={setPl}
                  options={[
                    { value: "", label: "None" },
                    ...state.deals.map((d) => ({
                      value: String(d.id),
                      label: `${d.clinic} · $${f(d.amt)}`,
                    })),
                  ]}
                />
              </Field>
              <Field label="Note">
                <Input value={pt} onChange={(e) => setPt(e.target.value)} />
              </Field>
              <Button type="submit">Record payout</Button>
            </FormGrid>
          </Card>

          <Card>
            <SectionTitle>General entry</SectionTitle>
            <FormGrid onSubmit={recordGeneral}>
              <Field label="Date">
                <Input type="date" value={gd} onChange={(e) => setGd(e.target.value)} />
              </Field>
              <Field label="Type">
                <Select
                  value={gt}
                  onChange={(v) => {
                    if (v === "__add__") {
                      const t = window.prompt("New entry type?")?.trim().toLowerCase();
                      if (t && !state.types.includes(t)) {
                        setState((s) => ({ ...s, types: [...s.types, t] }));
                        save();
                        setGt(t);
                      }
                    } else setGt(v);
                  }}
                  options={[
                    ...types.map((t) => ({ value: t.toLowerCase(), label: t })),
                    { value: "__add__", label: "+ Add type…" },
                  ]}
                />
              </Field>
              <Field label="Currency">
                <Select value={gc} onChange={setGc} options={["PKR", "USD"]} />
              </Field>
              <Field label="Amount">
                <Input type="number" step="any" required value={ga} onChange={(e) => setGa(e.target.value)} />
              </Field>
              <Field label="PKR rate">
                <Input type="number" step="any" value={gr} onChange={(e) => setGr(e.target.value)} />
              </Field>
              <Field label="Entered by">
                <Select value={gb} onChange={setGb} options={PARTNERS} />
              </Field>
              <Field label="Claimed ref">
                <Input value={gf} onChange={(e) => setGf(e.target.value)} />
              </Field>
              <Field label="Note">
                <Input value={gn} onChange={(e) => setGn(e.target.value)} />
              </Field>
              <Button type="submit" variant="secondary">
                Add entry
              </Button>
            </FormGrid>
          </Card>
        </>
      )}

      <Card>
        <SectionTitle>Entries log</SectionTitle>
        <DataTable
          headers={["Date", "Type", "Detail", "PKR", "By", ""]}
          rows={entryRows}
          empty="No entries yet — record a payout to begin."
        />
      </Card>

      <Card>
        <SectionTitle>Audit trail</SectionTitle>
        <DataTable
          headers={["When", "Action", "Detail"]}
          rows={state.audit.slice().reverse().map((a) => [a.t, a.a, a.x])}
          empty="Nothing deleted yet."
        />
      </Card>
    </>
  );
}