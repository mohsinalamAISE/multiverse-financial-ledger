import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { migrateLoans } from "./calc";
import { defaultState, STORAGE_KEY, UNLOCK_KEY } from "./defaultState";
import {
  getSecret,
  parseLedgerState,
  pullRemoteState,
  pushRemoteState,
  setSecret as persistSecret,
  syncEntry,
  syncLoan,
} from "./sync";
import type { LedgerState } from "./types";

type SyncStatus = { text: string; ok: boolean };

type LedgerContextValue = {
  state: LedgerState;
  setState: (fn: (prev: LedgerState) => LedgerState) => void;
  save: () => void;
  syncStatus: SyncStatus;
  viewerMode: boolean;
  dataReady: boolean;
  setSyncStatus: (text: string, ok: boolean) => void;
  setSecret: (value: string) => void;
  secret: string;
  exportBackup: () => void;
  importBackup: (file: File) => Promise<void>;
};

const LedgerContext = createContext<LedgerContextValue | null>(null);

function loadLocal(): LedgerState | null {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) raw = localStorage.getItem("mvg_local_v1");
    if (!raw) return null;
    return parseLedgerState(raw);
  } catch {
    return null;
  }
}

export function LedgerProvider({ children }: { children: ReactNode }) {
  const [state, setStateRaw] = useState<LedgerState>(() => {
    const local = loadLocal();
    const base = local ?? defaultState();
    migrateLoans(base);
    return base;
  });
  const [syncStatus, setSyncRaw] = useState<SyncStatus>({
    text: "Connecting…",
    ok: true,
  });
  const [dataReady, setDataReady] = useState(false);
  const [secret, setSecretState] = useState(getSecret);

  const stateRef = useRef(state);
  stateRef.current = state;
  const lastJson = useRef(JSON.stringify(state));
  const dirty = useRef(false);
  const pushing = useRef(false);
  const pulling = useRef(false);
  const suppressPush = useRef(false);
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const viewerMode = !getSecret();

  const setSyncStatus = useCallback((text: string, ok: boolean) => {
    setSyncRaw({ text, ok });
  }, []);

  const setState = useCallback((fn: (prev: LedgerState) => LedgerState) => {
    setStateRaw((prev) => {
      const next = fn(prev);
      stateRef.current = next;
      return next;
    });
  }, []);

  const persistLocal = useCallback((body: string) => {
    lastJson.current = body;
    try {
      localStorage.setItem(STORAGE_KEY, body);
      return true;
    } catch {
      return false;
    }
  }, []);

  const schedulePush = useCallback(() => {
    if (!getSecret() || suppressPush.current) return;
    if (pushTimer.current) clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(() => void doPush(), 900);
  }, []);

  const doPush = useCallback(async () => {
    const s = getSecret();
    if (!s || pushing.current) return;
    pushing.current = true;
    const prev = stateRef.current;
    const rev = (prev._rev || 0) + 1;
    const next = { ...prev, _rev: rev };
    const body = JSON.stringify(next);
    setStateRaw(next);
    lastJson.current = body;
    persistLocal(body);
    try {
      const ok = await pushRemoteState(body, rev);
      if (ok) {
        dirty.current = false;
        setSyncStatus("Shared · synced", true);
      } else {
        setSyncStatus("Shared · push failed — will retry", false);
      }
    } catch {
      setSyncStatus("Shared · offline — saved locally", false);
    }
    pushing.current = false;
  }, [persistLocal, setSyncStatus]);

  const save = useCallback(() => {
    const body = JSON.stringify(stateRef.current);
    const lok = persistLocal(body);
    if (!suppressPush.current) {
      dirty.current = true;
      schedulePush();
    }
    if (getSecret()) {
      setSyncStatus(lok ? "Shared · syncing…" : "Storage full — export backup", lok);
    } else {
      setSyncStatus(lok ? "Saved locally" : "Storage full — export backup", lok);
    }
  }, [persistLocal, schedulePush, setSyncStatus]);

  useEffect(() => {
    const body = JSON.stringify(state);
    if (body !== lastJson.current) {
      lastJson.current = body;
    }
  }, [state]);

  const pull = useCallback(async () => {
    const s = getSecret();
    if (!s || pulling.current || dirty.current) return;
    pulling.current = true;
    try {
      const remote = await pullRemoteState();
      if (!remote?.state) return;
      const rs = remote.state;
      const rrev = remote.rev || 0;
      const current = parseLedgerState(lastJson.current);
      const lrev = current?._rev || 0;
      if (
        rrev > lrev ||
        (rrev === lrev && rs !== lastJson.current)
      ) {
        const ns = parseLedgerState(rs);
        if (ns) {
          suppressPush.current = true;
          migrateLoans(ns);
          setStateRaw(ns);
          persistLocal(rs);
          suppressPush.current = false;
          setDataReady(true);
          setSyncStatus("Shared · synced", true);
        }
      }
    } finally {
      pulling.current = false;
    }
  }, [persistLocal, setSyncStatus]);

  useEffect(() => {
    (async () => {
      const remote = await pullRemoteState();
      const local = loadLocal();
      const cacheReal =
        !!local &&
        ((local._rev || 0) >= 1 || local.entries.length > 0);

      if (remote?.state) {
        const ns = parseLedgerState(remote.state);
        if (ns) {
          migrateLoans(ns);
          setStateRaw(ns);
          persistLocal(remote.state);
          setDataReady(true);
          setSyncStatus("Shared · live", true);
        }
      } else if (cacheReal) {
        setDataReady(true);
        setSyncStatus("Offline — saved copy", false);
      } else {
        setDataReady(true);
        setSyncStatus("Local ledger ready", true);
      }

      state.loans.forEach((l) => {
        if (!l.synced && l.d <= "2026-10-28") l.synced = 1;
      });
    })();
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      if (!getSecret()) return;
      if (dirty.current) void doPush();
      else void pull();
    }, 25000);
    return () => clearInterval(id);
  }, [doPush, pull]);

  useEffect(() => {
    const onVis = () => {
      if (!document.hidden && getSecret()) void pull();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [pull]);

  const exportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `multiverse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, [state]);

  const importBackup = useCallback(
    async (file: File) => {
      const text = await file.text();
      const j = parseLedgerState(text);
      if (!j) throw new Error("Invalid backup");
      migrateLoans(j);
      setStateRaw(j);
      persistLocal(text);
      save();
    },
    [persistLocal, save]
  );

  const setSecret = useCallback((value: string) => {
    persistSecret(value);
    setSecretState(value);
  }, []);

  const value = useMemo(
    () => ({
      state,
      setState,
      save,
      syncStatus,
      viewerMode,
      dataReady,
      setSyncStatus,
      setSecret,
      secret,
      exportBackup,
      importBackup,
    }),
    [
      state,
      setState,
      save,
      syncStatus,
      viewerMode,
      dataReady,
      setSyncStatus,
      setSecret,
      secret,
      exportBackup,
      importBackup,
    ]
  );

  return (
    <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>
  );
}

export function useLedger() {
  const ctx = useContext(LedgerContext);
  if (!ctx) throw new Error("useLedger outside provider");
  return ctx;
}

export function useLedgerActions() {
  const { state, setState, save } = useLedger();

  const pushEntry = useCallback(
    (entry: (typeof state.entries)[0]) => {
      setState((s) => ({ ...s, entries: [...s.entries, entry] }));
      save();
      void syncEntry(entry).then((ok) => {
        if (ok) {
          setState((s) => ({
            ...s,
            entries: s.entries.map((e) =>
              e.id === entry.id ? { ...e, synced: 1 } : e
            ),
          }));
          save();
        }
      });
    },
    [setState, save]
  );

  const pushLoan = useCallback(
    (loan: (typeof state.loans)[0], entry?: (typeof state.entries)[0]) => {
      setState((s) => ({
        ...s,
        loans: [...s.loans, loan],
        entries: entry ? [...s.entries, entry] : s.entries,
      }));
      save();
      void syncLoan(loan).then((ok) => {
        if (ok) {
          setState((s) => ({
            ...s,
            loans: s.loans.map((l) => (l === loan ? { ...l, synced: 1 } : l)),
          }));
          save();
        }
      });
      if (entry) void syncEntry(entry);
    },
    [setState, save]
  );

  return { state, setState, save, pushEntry, pushLoan };
}

export function isUnlocked() {
  try {
    return sessionStorage.getItem(UNLOCK_KEY) === "1";
  } catch {
    return false;
  }
}

export function setUnlocked(on: boolean) {
  try {
    if (on) sessionStorage.setItem(UNLOCK_KEY, "1");
    else sessionStorage.removeItem(UNLOCK_KEY);
  } catch {
    /* ignore */
  }
}