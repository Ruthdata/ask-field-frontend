import { useState, type ReactNode } from "react";
import { readProblem } from "@/lib/session";
import { TEXTAREA } from "./format";

/** Small pieces shared by the admin pages. */

export function Page({ title, lede, children }: { title: string; lede?: ReactNode; children: ReactNode }) {
  return (
    <div className="ja-page">
      <div style={{ display: "grid", gap: 8 }}>
        <h1 className="ja-h1">{title}</h1>
        {lede && <p className="ja-lede">{lede}</p>}
      </div>
      {children}
    </div>
  );
}

export function Loading({ isLoading, error, empty, children }: { isLoading: boolean; error?: unknown; empty?: boolean; children: ReactNode }) {
  if (isLoading) return <div className="ja-skeleton" style={{ height: 120, borderRadius: 24 }} aria-label="Loading" />;
  if (error) return <div className="jr-error" role="alert">{readProblem(error).message}</div>;
  if (empty) return <div className="jr-empty">Nothing waiting.</div>;
  return <>{children}</>;
}

export function KV({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <div>
      {rows.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => (
        <div className="jr-kv" key={k}>
          <span>{k}</span>
          <span style={{ wordBreak: "break-word" }}>{v}</span>
        </div>
      ))}
    </div>
  );
}

export type Act<T extends string> = { value: T; label: string; tone?: "ink" | "danger" | "plain"; note?: "required" | "optional" };

/**
 * A decision: a note (sent to the person or kept for the record, as the label says) and one button per choice.
 * Choices marked `note: "required"` won't go without one.
 */
export function Decide<T extends string>({ actions, noteLabel, placeholder, onAct, busy }: { actions: Act<T>[]; noteLabel: string; placeholder?: string; onAct: (value: T, note: string) => Promise<unknown>; busy?: boolean }) {
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState("");
  const id = useState(() => `n-${Math.random().toString(36).slice(2, 8)}`)[0];
  const go = async (a: Act<T>) => {
    setProblem("");
    if (a.note === "required" && !note.trim()) return setProblem(`Add a note to ${a.label.toLowerCase()}.`);
    try {
      await onAct(a.value, note.trim());
      setDone(`${a.label}: done.`);
      setNote("");
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  if (done) return <div role="status" className="ja-small" style={{ fontWeight: 600, color: "var(--ink)" }}>✓ {done}</div>;
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div className="jr-field">
        <label htmlFor={id}>{noteLabel}</label>
        <textarea id={id} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={placeholder} style={TEXTAREA} />
      </div>
      {problem && <div className="jr-error" role="alert">{problem}</div>}
      <div className="jr-btns" style={{ flexWrap: "wrap" }}>
        {actions.map((a) => (
          <button key={a.value} type="button" disabled={busy} className={`jr-btn${a.tone === "ink" ? " ink" : a.tone === "danger" ? " danger" : ""}`} onClick={() => go(a)}>
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}


export function Status({ children, tone }: { children: ReactNode; tone?: "ok" | "bad" }) {
  return <span className={`jr-status${tone ? ` ${tone}` : ""}`}>{children}</span>;
}
