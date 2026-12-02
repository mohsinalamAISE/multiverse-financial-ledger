import { Download, RefreshCw, Upload } from "lucide-react";
import { Button } from "../components/ui";
import {
  BalanceHeroCard,
  FinanceStatCard,
  PanelCard,
} from "../components/finance-cards";
import { FINANCE_ICONS } from "../components/sectionIcons";
import { accr, cash, lastDeduction, loanOut, showups } from "../lib/calc";
import { useLedger, useLedgerActions } from "../lib/LedgerContext";
import { f } from "../lib/format";
import { getSecret, testSheet } from "../lib/sync";
import { syncNow } from "../lib/actions";

export function OverviewView({
  onLock,
  onChangePin,
}: {
  onLock: () => void;
  onChangePin: () => void;
}) {
  const {
    state,
    exportBackup,
    importBackup,
    secret,
    setSecret: saveSecret,
    setSyncStatus,
  } = useLedger();
  const { setState, save } = useLedgerActions();
  const balance = cash(state);
  const ld = lastDeduction(state.entries);
  const kb = Math.round(JSON.stringify(state).length / 1024);

  async function handleTest() {
    const r = await testSheet();
    setSyncStatus(r.message, r.ok);
  }

  async function handleSetSecret() {
    const s = window.prompt(
      "Paste the SECRET from your Apps Script project (Code.gs SECRET line):"
    );
    if (s === null) return;
    const v = s.trim();
    if (!v) return;
    saveSecret(v);
    await handleTest();
  }

  return (
    <>
      <BalanceHeroCard
        icon={FINANCE_ICONS.balance}
        label="Company balance"
        amount={<>PKR {f(balance)}</>}
        caption="Cash in the company right now"
        delay={0}
      >
        <p className="balance-detail">
          <span className="balance-detail__row">
            <span>Opening</span>
            <strong>PKR {f(state.open)}</strong>
          </span>
          <span className="balance-detail__row">
            <span>Ledger net</span>
            <strong className={balance >= state.open ? "tone-good" : "tone-bad"}>
              {balance >= state.open ? "+" : "−"}PKR {f(Math.abs(balance - state.open))}
            </strong>
          </span>
          {ld ? (
            <span className="balance-detail__note">
              Last deduction: <span className="tone-bad">−PKR {f(ld.pkr)}</span> ·{" "}
              {ld.note || ld.type} · {ld.d}
            </span>
          ) : (
            <span className="balance-detail__note">
              Last deduction (before this book): Mira share PKR 44,010 · Oct 30
            </span>
          )}
        </p>
      </BalanceHeroCard>

      <div className="metric-grid">
        <FinanceStatCard
          icon={FINANCE_ICONS.showups}
          label="Show-ups"
          value={f(showups(state))}
          hint="October + new entries"
          accent="green"
          delay={40}
        />
        <FinanceStatCard
          icon={FINANCE_ICONS.sales}
          label="Accrued sales"
          value={`$${f(accr(state))}`}
          hint="October + new entries"
          accent="blue"
          delay={80}
        />
        <FinanceStatCard
          icon={FINANCE_ICONS.agents}
          label="Agent payouts"
          value={`PKR ${f(162620)}`}
          hint="Recorded"
          accent="amber"
          delay={120}
        />
        <FinanceStatCard
          icon={FINANCE_ICONS.expenses}
          label="Operating expenses"
          value={`PKR ${f(436173.51, 2)}`}
          hint="Recorded"
          accent="rose"
          delay={160}
        />
        <FinanceStatCard
          icon={FINANCE_ICONS.loans}
          label="Personal loans out"
          value={`PKR ${f(loanOut(state))}`}
          hint={`James ${f(loanOut(state, "James"))} · Umair ${f(loanOut(state, "Umair"))}`}
          tone="bad"
          accent="rose"
          delay={200}
        />
        <FinanceStatCard
          icon={FINANCE_ICONS.payroll}
          label="Monthly team cost"
          value={`PKR ${f(260000)}`}
          hint="80,000 + 180,000"
          accent="violet"
          delay={240}
        />
      </div>

      <div className="split-grid">
        <PanelCard icon={FINANCE_ICONS.backup} title="Backup &amp; storage">
          <p className="prose">
            Every entry saves in this browser. Export a JSON backup regularly for long-term
            keeping.
          </p>
          <div className="btn-row">
            <Button variant="secondary" onClick={exportBackup}>
              <Download size={16} strokeWidth={1.75} aria-hidden="true" />
              Export backup
            </Button>
            <label className="btn btn--secondary file-label">
              <Upload size={16} strokeWidth={1.75} aria-hidden="true" />
              Import backup
              <input
                type="file"
                accept=".json"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void importBackup(file).catch(() => alert("Invalid backup file"));
                }}
              />
            </label>
            <Button variant="ghost" onClick={onChangePin}>
              Change PIN
            </Button>
            <Button variant="ghost" onClick={onLock}>
              Lock now
            </Button>
          </div>
          <div className="stat-chips">
            <span className="stat-chip">
              <strong>{state.entries.length}</strong> entries
            </span>
            <span className="stat-chip">
              <strong>{state.loans.length}</strong> loans
            </span>
            <span className="stat-chip">
              <strong>{kb}</strong> KB
            </span>
          </div>
        </PanelCard>

        <PanelCard icon={FINANCE_ICONS.sync} title="Shared live">
          <p className="prose">
            One live state through your Google Sheet bridge. Set the secret once per browser.
          </p>
          <div className="btn-row">
            <Button variant="secondary" onClick={handleSetSecret}>
              {secret ? "Update secret" : "Set secret"}
            </Button>
            <Button variant="ghost" onClick={() => void handleTest()}>
              Test connection
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                void syncNow(state, setState, save).then((msg) => {
                  if (msg) setSyncStatus(msg, true);
                });
              }}
            >
              <RefreshCw size={16} strokeWidth={1.75} aria-hidden="true" />
              Sync rows
            </Button>
          </div>
          <div className="stat-chips">
            <span className="stat-chip">
              Secret: <strong>{getSecret() ? "saved" : "not set"}</strong>
            </span>
            <span className="stat-chip">
              <strong>{state.entries.filter((e) => !e.synced).length}</strong> entries waiting
            </span>
            <span className="stat-chip">
              <strong>{state.loans.filter((l) => !l.synced).length}</strong> loans waiting
            </span>
          </div>
        </PanelCard>
      </div>
    </>
  );
}