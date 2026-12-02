import { useCallback, useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { Button, Field, Input } from "./ui";
import { IconBadge } from "./finance-cards";
import { getSecret, pinHash, pinStatus, postPin } from "../lib/sync";
import { isUnlocked, setUnlocked } from "../lib/LedgerContext";

type GateMode = "enter" | "set" | "wait";

export function PinGate({
  open,
  onUnlock,
}: {
  open: boolean;
  onUnlock: () => void;
}) {
  const [mode, setMode] = useState<GateMode>("enter");
  const [pin, setPin] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [error, setError] = useState("");

  const refreshMode = useCallback(async () => {
    if (isUnlocked()) {
      onUnlock();
      return;
    }
    const ps = await pinStatus();
    if (!ps && getSecret()) setMode("set");
    else if (!ps) setMode("wait");
    else setMode("enter");
  }, [onUnlock]);

  useEffect(() => {
    if (open) void refreshMode();
  }, [open, refreshMode]);

  if (!open) return null;

  async function unlock() {
    const v = pin.trim();
    if (!/^\d{4,6}$/.test(v)) {
      setError("PIN must be 4–6 digits.");
      return;
    }
    try {
      const j = await postPin("checkPin", await pinHash(v));
      if (j?.ok) {
        setUnlocked(true);
        setPin("");
        setError("");
        onUnlock();
      } else {
        setError("Wrong PIN. Try again.");
        setPin("");
      }
    } catch {
      setError("Could not reach the PIN service — retry.");
    }
  }

  async function submitPin() {
    const a = pin.trim();
    const b = pinConfirm.trim();
    if (!/^\d{4,6}$/.test(a)) {
      setError("PIN must be 4–6 digits.");
      return;
    }
    if (a !== b) {
      setError("PINs do not match.");
      return;
    }
    if (!getSecret()) {
      setError("Owner secret needed to set the PIN.");
      return;
    }
    try {
      const j = await postPin("setPin", await pinHash(a));
      if (j?.ok) {
        setUnlocked(true);
        onUnlock();
      } else {
        setError("Could not save the PIN — check the secret and retry.");
      }
    } catch {
      setError("Could not reach the PIN service — retry.");
    }
  }

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="gate__panel gate__panel--glass">
        <div className="gate__icon">
          <IconBadge icon={Lock} accent="green" size="lg" />
        </div>
        <p className="gate__brand" id="gate-title">
          Multiverse Group
        </p>
        <p className="gate__tag">Internal finance — PIN locked</p>

        {mode === "enter" && (
          <>
            <p className="gate__copy">Enter the shared PIN to open the dashboard.</p>
            <Field label="PIN" htmlFor="gate-pin">
              <Input
                id="gate-pin"
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && void unlock()}
                className="gate__pin"
                aria-invalid={!!error}
              />
            </Field>
            <Button className="gate__submit" onClick={() => void unlock()}>
              Unlock
            </Button>
            {getSecret() ? (
              <button
                type="button"
                className="gate__link"
                onClick={() => {
                  setMode("set");
                  setError("");
                }}
              >
                Reset PIN (owner only)
              </button>
            ) : null}
          </>
        )}

        {mode === "set" && (
          <>
            <p className="gate__copy">
              Set the shared PIN (4–6 digits). Share it with your partner.
            </p>
            <Field label="New PIN" htmlFor="gate-pin1">
              <Input
                id="gate-pin1"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="gate__pin"
              />
            </Field>
            <Field label="Confirm PIN" htmlFor="gate-pin2">
              <Input
                id="gate-pin2"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinConfirm}
                onChange={(e) => setPinConfirm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && void submitPin()}
                className="gate__pin"
              />
            </Field>
            <Button className="gate__submit" onClick={() => void submitPin()}>
              Set PIN &amp; Open
            </Button>
          </>
        )}

        {mode === "wait" && (
          <>
            <p className="gate__copy">The owner hasn&apos;t set a PIN yet.</p>
            <p className="gate__hint">
              Numbers appear here once the owner sets the shared PIN and publishes
              from the main dashboard.
            </p>
          </>
        )}

        {error ? (
          <p className="gate__error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function usePinGate() {
  const [unlocked, setLocalUnlocked] = useState(isUnlocked);

  const lock = useCallback(() => {
    setUnlocked(false);
    setLocalUnlocked(false);
  }, []);

  const unlock = useCallback(() => {
    setLocalUnlocked(true);
  }, []);

  return { unlocked, lock, unlock, showGate: !unlocked };
}