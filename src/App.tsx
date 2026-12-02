import { useCallback, useEffect, useMemo, useState } from "react";
import { PinGate, usePinGate } from "./components/PinGate";
import type { TabId } from "./lib/types";
import { TABS } from "./lib/types";
import { LedgerProvider, useLedger } from "./lib/LedgerContext";
import { greeting } from "./lib/format";
import { OverviewView } from "./views/Overview";
import { EntriesView } from "./views/Entries";
import { LedgerView } from "./views/Ledger";
import { DealsView } from "./views/Deals";
import { TeamView } from "./views/Team";
import { SalariesView } from "./views/Salaries";
import { SettlementView } from "./views/Settlement";
import { CfoView } from "./views/Cfo";
import { HistoryView } from "./views/History";
import { SECTION_ICONS } from "./components/sectionIcons";

const TAB_COPY: Record<TabId, { title: string; subtitle: string }> = {
  overview: {
    title: `${greeting()}, partners.`,
    subtitle: "Here is where the business stands today.",
  },
  entries: {
    title: "Entries",
    subtitle: "Record what came in and what went out.",
  },
  ledger: {
    title: "Ledger",
    subtitle: "Every rupee, with who entered it and how it is verified.",
  },
  deals: {
    title: "Deals",
    subtitle: "What clinics decided, and what has actually arrived.",
  },
  team: {
    title: "Team",
    subtitle: "Loans and monthly team costs.",
  },
  salaries: {
    title: "Salaries",
    subtitle: "Dedicated people on monthly salary — released on the 10th.",
  },
  settlement: {
    title: "Settlement",
    subtitle: "Split the company's cash in three.",
  },
  cfo: {
    title: "CFO Review",
    subtitle: "The numbers behind the numbers.",
  },
  history: {
    title: "History",
    subtitle: "Old books, closed on Oct 30, 2026.",
  },
};

function Dashboard() {
  const { syncStatus, dataReady, viewerMode } = useLedger();
  const { unlocked, lock, unlock, showGate } = usePinGate();
  const [tab, setTab] = useState<TabId>("overview");
  const [clock, setClock] = useState("");

  useEffect(() => {
    const tick = () =>
      setClock(`Live · ${new Date().toTimeString().slice(0, 8)}`);
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("viewer", viewerMode);
    return () => document.body.classList.remove("viewer");
  }, [viewerMode]);

  const onUnlock = useCallback(() => unlock(), [unlock]);

  const view = useMemo(() => {
    switch (tab) {
      case "overview":
        return (
          <OverviewView onLock={lock} onChangePin={lock} />
        );
      case "entries":
        return <EntriesView />;
      case "ledger":
        return <LedgerView />;
      case "deals":
        return <DealsView />;
      case "team":
        return <TeamView />;
      case "salaries":
        return <SalariesView />;
      case "settlement":
        return <SettlementView />;
      case "cfo":
        return <CfoView />;
      case "history":
        return <HistoryView />;
      default:
        return null;
    }
  }, [tab, lock]);

  const copy = TAB_COPY[tab];

  return (
    <>
      <PinGate open={showGate} onUnlock={onUnlock} />
      <div className={`app${showGate ? " app--locked" : ""}`}>
        <header className="topbar">
          <div className="topbar__brand">
            <span className="mark" aria-hidden="true">
              M
            </span>
            <div>
              <p className="topbar__name">MultiVerse Group</p>
              <p className="topbar__meta">Internal finance</p>
            </div>
          </div>
          <div className="topbar__status" role="status" aria-live="polite">
            <span style={{ color: syncStatus.ok ? "var(--good)" : "var(--warn)" }}>
              {syncStatus.text}
            </span>
            <span className="pulse" aria-hidden="true" />
            <span className="topbar__clock">{clock}</span>
          </div>
        </header>

        <div className="app-body">
          <aside className="sidenav-glass sidenav-rail">
            <nav className="sidenav" aria-label="Finance sections">
              {TABS.map((t) => {
                const Icon = SECTION_ICONS[t.id];
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`sidenav__item${tab === t.id ? " is-active" : ""}`}
                    aria-current={tab === t.id ? "page" : undefined}
                    aria-label={t.label}
                    title={t.label}
                    onClick={() => setTab(t.id)}
                  >
                    <Icon className="sidenav__icon" size={18} strokeWidth={1.75} aria-hidden="true" />
                    <span className="sidenav__label">{t.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <div className="main-wrap">
          <main className="content" id="main">
            <div className="ambient-glow" aria-hidden="true">
              <span className="ambient-glow__blob ambient-glow__blob--1" />
              <span className="ambient-glow__blob ambient-glow__blob--2" />
              <span className="ambient-glow__blob ambient-glow__blob--3" />
            </div>
            <header className="page-header page-header--glass">
              {(() => {
                const Icon = SECTION_ICONS[tab];
                return (
                  <span className="page-header__icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.75} />
                  </span>
                );
              })()}
              <div>
                <h1 className="page-header__title">{copy.title}</h1>
                <p className="page-header__sub">{copy.subtitle}</p>
              </div>
            </header>

            {!dataReady && unlocked ? (
              <div className="card">
                <p className="empty">Waiting for first shared update…</p>
              </div>
            ) : (
              <div key={tab} className="page-panel">
                {view}
              </div>
            )}
          </main>

          <footer className="footer">
            MultiVerse Group — Architects of Global Healthcare Access
          </footer>
          </div>
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <LedgerProvider>
      <Dashboard />
    </LedgerProvider>
  );
}