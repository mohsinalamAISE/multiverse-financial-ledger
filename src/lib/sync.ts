import type { LedgerEntry, LedgerState, Loan } from "./types";
import { SECRET_KEY } from "./defaultState";
import { verLabel } from "./format";

export const SYNC_URL =
  import.meta.env.VITE_SYNC_URL ??
  "https://script.google.com/macros/s/AKfycbz64T7vZCuCI3LjWlWjDpfmyLKho5Ai5QE0-tsHPuUVFefNagVfvxnGuE9vElDe8nQ-1w/exec";

export function getSecret(): string {
  try {
    return localStorage.getItem(SECRET_KEY) || "";
  } catch {
    return "";
  }
}

export function setSecret(value: string) {
  localStorage.setItem(SECRET_KEY, value.trim());
}

const entryRow = (e: LedgerEntry) => [
  e.d,
  e.type,
  e.note || "",
  e.usd || "",
  e.rate || "",
  e.pkr || "",
  e.by || "",
  verLabel(e.ver),
  `Dashboard #${e.id}`,
];

const loanRow = (l: Loan) => [
  l.d,
  l.who,
  l.why || "",
  l.amt,
  l.st ? "Settled" : "Outstanding",
  "Dashboard",
];

async function postSheet(action: string, row: unknown[]) {
  const s = getSecret();
  if (!s) return false;
  try {
    const r = await fetch(SYNC_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ secret: s, action, row }),
    });
    const j = await r.json();
    return j?.ok === true;
  } catch {
    return false;
  }
}

export async function syncEntry(e: LedgerEntry) {
  if (e.synced) return true;
  return postSheet("entry", entryRow(e));
}

export async function syncLoan(l: Loan) {
  if (l.synced) return true;
  return postSheet("loan", loanRow(l));
}

export async function testSheet(): Promise<{ ok: boolean; message: string }> {
  const s = getSecret();
  if (!s) return { ok: false, message: "No secret set" };
  try {
    const r = await fetch(
      `${SYNC_URL}?secret=${encodeURIComponent(s)}&read=summary`
    );
    const j = await r.json();
    if (j?.ok) return { ok: true, message: "Connected — secret works" };
    return { ok: false, message: "Secret rejected — check Apps Script SECRET" };
  } catch {
    return { ok: false, message: "Could not reach the sheet" };
  }
}

export async function pullRemoteState(): Promise<{
  state?: string;
  rev?: number;
} | null> {
  const s = getSecret();
  try {
    const url = s
      ? `${SYNC_URL}?secret=${encodeURIComponent(s)}&read=state`
      : `${SYNC_URL}?read=state`;
    const r = await fetch(url);
    const j = await r.json();
    if (j?.ok && typeof j.state === "string") return { state: j.state, rev: j.rev };
  } catch {
    /* ignore */
  }
  return null;
}

export async function pushRemoteState(body: string, rev: number) {
  const s = getSecret();
  if (!s) return false;
  try {
    const r = await fetch(SYNC_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ secret: s, action: "push", rev, state: body }),
    });
    const j = await r.json();
    return j?.ok === true;
  } catch {
    return false;
  }
}

export async function pinStatus(): Promise<boolean> {
  try {
    const r = await fetch(`${SYNC_URL}?action=pinStatus`);
    const j = await r.json();
    return !!j?.pinSet;
  } catch {
    return false;
  }
}

export async function pinHash(pin: string) {
  const salt = "mvg-pin-v1";
  try {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(salt + pin)
    );
    return [...new Uint8Array(buf)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    const str = salt + pin;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 =
      Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
      Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    return `f${(h2 >>> 0).toString(16)}${(h1 >>> 0).toString(16)}`;
  }
}

export async function postPin(action: "checkPin" | "setPin", hash: string) {
  const body: Record<string, string> = { action, hash };
  if (action === "setPin") body.secret = getSecret();
  const r = await fetch(SYNC_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(body),
  });
  return r.json();
}

export function parseLedgerState(raw: string): LedgerState | null {
  try {
    const ns = JSON.parse(raw) as LedgerState;
    if (ns && Array.isArray(ns.entries) && Array.isArray(ns.loans)) return ns;
  } catch {
    /* ignore */
  }
  return null;
}