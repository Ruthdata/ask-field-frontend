import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { readProblem } from "@/lib/session";
import { formatMoney } from "@/lib/study";
import {
  useAddNoteMutation, useDeleteNoteMutation, useMeQuery, usePersonActionMutation, usePersonQuery, useRenameParticipantMutation, useSetTagsMutation,
  type Money, type PersonDetail, type PersonType,
} from "@/redux/api/adminApi";
import { KV, Loading, Page, Status } from "./ui";
import { TEXTAREA, when } from "./format";
import { CHANNEL, IDENTITY, ORG, STAGE, STUDY, TABLE, TAKE, TD, TH, day, label, sinceText } from "./labels";
import { TAG } from "./AdminDirectory";

/**
 * One participant or researcher, everything in one place: who they are, where they came from, what they've done,
 * money, help requests, emails we've sent, the team's notes and tags, and what the team has done to the account.
 * ID numbers, bank account numbers and selfies are never shown (joinStudy doesn't keep them).
 */
export default function AdminPerson() {
  const { type: t, id = "" } = useParams();
  const type: PersonType = t === "researcher" ? "researcher" : "participant";
  const { data, isLoading, error } = usePersonQuery({ type, id });
  const p = data?.data;
  return (
    <Page title={p ? p.name || "No name" : type === "participant" ? "Participant" : "Researcher"} lede={<Link to={`/admin/people/${type}s`}>← All {type}s</Link>}>
      <Loading isLoading={isLoading} error={error}>{p && <Body type={type} p={p} />}</Loading>
    </Page>
  );
}

function Body({ type, p }: { type: PersonType; p: PersonDetail }) {
  const navigate = useNavigate();
  const a = p.acquisition;
  const email = () => navigate("/admin/messages/new", { state: { audience: { type, ids: [p.id] }, description: `${p.name || p.email} (${p.email})` } });
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(p.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* the address is on screen */
    }
  };

  return (
    <>
      <section className="ja-card" style={{ gap: 12 }}>
        <div className="ja-row" style={{ gap: 10, flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <Status tone={p.status === "open" ? "ok" : "bad"}>{p.status === "open" ? "Open account" : p.status === "suspended" ? "Suspended" : "Closed"}</Status>
            <span className="ja-small">{type === "participant" ? "Participant" : "Researcher"} · joined {day(p.joinedAt)} · last active {sinceText(p.lastActiveAt).toLowerCase()}</span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {p.status !== "closed" && <button type="button" className="jr-btn ink sm" onClick={email}>Email</button>}
            <button type="button" className="jr-btn sm" onClick={copy}>{copied ? "Copied" : "Copy email"}</button>
            <a className="jr-btn sm" href={`mailto:${p.email}`}>Open in my email</a>
          </div>
        </div>
        {p.suspension && (
          <div className="jr-alert" role="status" style={{ padding: "10px 14px" }}>
            <span><b>Suspended</b> {when(p.suspension.at)} by {p.suspension.by}: {p.suspension.reason}</span>
          </div>
        )}
        <Tags type={type} id={p.id} tags={p.tags} />
      </section>

      <div style={GRID2}>
        <section className="ja-card">
          <h2 className="ja-h3">Details</h2>
          <KV
            rows={[
              ["Email", <span key="e" style={{ wordBreak: "break-all" }}>{p.email}{p.emails.pendingEmail ? ` (changing to ${p.emails.pendingEmail})` : ""}</span>],
              ["Email confirmed", p.emailConfirmed ? "Yes" : "No"],
              ["Account id", <code key="i">{p.id}</code>],
              ["Country", p.country],
              ["Signed up with", p.signedUpWith === "google" ? "Google" : "Email and password"],
              ["Joined", when(p.joinedAt)],
              ["Last active", p.lastActiveAt ? when(p.lastActiveAt) : "Not recorded"],
              ...(p.type === "participant"
                ? ([
                    ["Identity", `${label(IDENTITY, p.verification)}${p.verifiedWith ? ` (${p.verifiedWith === "nin" ? "NIN" : "ID and selfie"})` : ""}`],
                    ["Profile", p.profileComplete ? "Done" : "Not done"],
                  ] as [string, ReactNode][])
                : ([
                    ["Organisation", [p.organization, p.organizationType].filter(Boolean).join(" · ") || null],
                    ["Organisation check", label(ORG, p.organisationCheck)],
                    ["Role", p.academicRole],
                    ["Setup", p.profileComplete ? "Done" : "Not done"],
                  ] as [string, ReactNode][])),
              ["News emails", p.emails.news ? "Chose news" : "No news"],
              ...(type === "participant" ? ([["Study alerts", p.emails.studyAlerts ? "On" : "Off"]] as [string, ReactNode][]) : []),
            ]}
          />
        </section>
        <section className="ja-card">
          <h2 className="ja-h3">How they found joinStudy</h2>
          <KV
            rows={[
              ["Came via", a ? label(CHANNEL, a.channel) : "Not recorded (signed up before tracking)"],
              ["Source", a?.source || null],
              ["Campaign", a?.campaign || null],
              ["From website", a?.referrer || null],
              ["First page", a?.landingPath || null],
              ["They said", p.heardFrom || "Not answered yet"],
              ["Invited by", p.invitedBy],
              ["People they invited", String(p.invited)],
            ]}
          />
          <h2 className="ja-h3" style={{ marginTop: 8 }}>About them</h2>
          {(() => {
            const rows = Object.entries(p.about)
              .map(([k, v]): [string, ReactNode] => [ABOUT[k] || k, Array.isArray(v) ? v.join(", ") || null : typeof v === "boolean" ? (v ? "Yes" : null) : v])
              .filter(([, v]) => v !== null && v !== "");
            return rows.length ? <KV rows={rows} /> : <span className="ja-small">{type === "participant" ? "Profile not filled in yet." : "Nothing filled in yet."}</span>;
          })()}
        </section>
      </div>

      <Activity type={type} p={p} />
      <MoneyCard p={p} />

      <div style={GRID2}>
        <Notes type={type} id={p.id} notes={p.notes} />
        <section className="ja-card">
          <h2 className="ja-h3">Emails from the team</h2>
          {!p.messages.length ? <span className="ja-small">None yet.</span> : (
            <ul style={LIST}>
              {p.messages.map((m) => (
                <li key={m.id}><b>{m.subject.replace(/\{\s*first\s*name\s*\}/gi, p.firstName || "there")}</b><div className="ja-small">{when(m.at)} · {m.kind === "news" ? "News" : "Service"} · by {m.by}</div></li>
              ))}
            </ul>
          )}
          <h2 className="ja-h3" style={{ marginTop: 8 }}>Help and reports</h2>
          {!p.cases.length ? <span className="ja-small">None.</span> : (
            <ul style={LIST}>
              {p.cases.map((c) => (
                <li key={c.reference}>
                  <b>{c.reference}</b> · {c.kind === "report" ? "Report" : "Help"}{c.topic ? `: ${c.topic}` : ""} · <Status tone={c.status === "open" ? undefined : "ok"}>{c.status}</Status>
                  <div className="ja-small">{when(c.at)}{c.message ? ` · "${c.message}"` : ""}</div>
                  {c.resolution && <div className="ja-small">Answer: {c.resolution}</div>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Actions type={type} p={p} />

      <section className="ja-card">
        <h2 className="ja-h3">What the team has done</h2>
        {!p.history.length ? <span className="ja-small">Nothing yet.</span> : (
          <ul style={LIST}>
            {p.history.map((h, i) => <li key={i}><b>{h.action.replace(/-/g, " ")}</b> · {h.admin}<div className="ja-small">{when(h.at)}{h.note ? ` · ${h.note}` : ""}</div></li>)}
          </ul>
        )}
      </section>
    </>
  );
}

const ABOUT: Record<string, string> = {
  region: "Region", birthYear: "Born", gender: "Gender", education: "Education", employment: "Work", student: "Student", languages: "Languages", devices: "Devices",
  payoutMethod: "Payout method", waitlist: "Waitlist", linkedin: "LinkedIn", role: "Role", jobTitle: "Job title", researchAreas: "Research areas", firstMethod: "First method",
  supervisor: "Supervisor", aiEvaluation: "AI evaluation switched on", foundingLab: "Founding lab",
};

function Activity({ type, p }: { type: PersonType; p: PersonDetail }) {
  return (
    <section className="ja-card" style={{ gap: 10 }}>
      <h2 className="ja-h3">{type === "participant" ? "Studies they took part in" : "Their studies"}</h2>
      {p.type === "participant" && (
        <span className="ja-small">{p.studies.started} started · {p.studies.finished} finished · {p.studies.approved} approved · {p.studies.declined} declined · {p.studies.left} left · {p.studies.screenedOut} screened out</span>
      )}
      {!p.activity.length ? <span className="ja-small">None yet.</span> : (
        <div style={{ overflowX: "auto" }}>
          <table style={TABLE}>
            <thead>
              {type === "participant" ? (
                <tr><th style={TH}>Study</th><th style={TH}>What happened</th><th style={TH}>Started</th><th style={TH}>Finished</th><th style={TH}>Minutes</th><th style={TH}>Pay</th></tr>
              ) : (
                <tr><th style={TH}>Study</th><th style={TH}>Status</th><th style={TH}>Finished / places</th><th style={TH}>Approved</th><th style={TH}>Created</th><th style={TH}>Went live</th></tr>
              )}
            </thead>
            <tbody>
              {p.activity.map((s, i) =>
                type === "participant" ? (
                  <tr key={i}>
                    <td style={TD}><Link to={`/admin/study/${s.studyId}`}>{s.study}</Link></td>
                    <td style={TD}>{label(TAKE, s.status)}{s.declineReason ? ` (${s.declineReason})` : ""}{s.appeal ? <div className="ja-small">Disputed: {s.appeal}</div> : null}</td>
                    <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(s.startedAt)}</td>
                    <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(s.submittedAt)}</td>
                    <td style={TD}>{s.minutes ?? ""}</td>
                    <td style={{ ...TD, whiteSpace: "nowrap" }}>{s.amount != null && s.currency ? formatMoney(s.amount, s.currency) : ""}</td>
                  </tr>
                ) : (
                  <tr key={i}>
                    <td style={TD}><Link to={`/admin/study/${s.studyId}`}>{s.study}</Link><div className="ja-small">{s.method}</div></td>
                    <td style={TD}>{label(STUDY, s.status)}{s.stage && label(STAGE, s.stage) ? <div className="ja-small">{label(STAGE, s.stage)}</div> : null}</td>
                    <td style={TD} className="ja-mono">{s.finished} / {s.places ?? "?"}</td>
                    <td style={TD} className="ja-mono">{s.approved}</td>
                    <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(s.createdAt)}</td>
                    <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(s.publishedAt)}</td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

const sumText = (m: Money) => (m.length ? m.map((x) => formatMoney(x.total, x.currency)).join(" + ") : "None");
const KIND: Record<string, string> = { payout: "Payout", earning: "Earning", forfeit: "Given up on closing", funding: "Paid for a study", charge: "Participant pay", refund: "Refund to card", credit: "Credit" };

function MoneyCard({ p }: { p: PersonDetail }) {
  return (
    <section className="ja-card" style={{ gap: 10 }}>
      <h2 className="ja-h3">Money</h2>
      <span className="ja-small">{p.type === "participant" ? `Earned (approved): ${sumText(p.money.earned)} · Paid out: ${sumText(p.money.paidOut)}` : `Paid in: ${sumText(p.money.paidIn)}`}</span>
      {!p.transactions.length ? <span className="ja-small">No transactions.</span> : (
        <div style={{ overflowX: "auto" }}>
          <table style={TABLE}>
            <thead><tr><th style={TH}>When</th><th style={TH}>What</th><th style={TH}>Amount</th><th style={TH}>Status</th><th style={TH}>Reference</th></tr></thead>
            <tbody>
              {p.transactions.map((t, i) => (
                <tr key={i}>
                  <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(t.at)}</td>
                  <td style={TD}>{KIND[t.kind] || t.kind}{t.note ? <div className="ja-small">{t.note}</div> : null}</td>
                  <td style={{ ...TD, whiteSpace: "nowrap" }}>{formatMoney(t.amount, t.currency)}</td>
                  <td style={TD}>{t.status}</td>
                  <td style={TD} className="ja-mono">{t.reference || ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Tags({ type, id, tags }: { type: PersonType; id: string; tags: string[] }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(tags.join(", "));
  const [save, state] = useSetTagsMutation();
  const [problem, setProblem] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setProblem("");
    try {
      await save({ type, id, tags: text.split(",").map((t) => t.trim()).filter(Boolean) }).unwrap();
      setEditing(false);
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  if (!editing)
    return (
      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <span className="ja-small" style={{ fontWeight: 600 }}>Tags:</span>
        {tags.length ? tags.map((t) => <span key={t} style={TAG}>{t}</span>) : <span className="ja-small">none</span>}
        <button type="button" className="jr-btn sm" onClick={() => { setText(tags.join(", ")); setEditing(true); }}>Edit tags</button>
      </div>
    );
  return (
    <form onSubmit={submit} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
      <div className="jr-field" style={{ flex: "1 1 280px" }}>
        <label htmlFor="tags">Tags, separated by commas (only the team sees them)</label>
        <input id="tags" value={text} onChange={(e) => setText(e.target.value)} placeholder="interviewed, ambassador, unilag" />
      </div>
      <button type="submit" className="jr-btn ink sm" disabled={state.isLoading}>Save tags</button>
      <button type="button" className="jr-btn sm" onClick={() => setEditing(false)}>Cancel</button>
      {problem && <div className="jr-error" role="alert">{problem}</div>}
    </form>
  );
}

function Notes({ type, id, notes }: { type: PersonType; id: string; notes: PersonDetail["notes"] }) {
  const me = useMeQuery().data?.data.email;
  const [text, setText] = useState("");
  const [add, adding] = useAddNoteMutation();
  const [del] = useDeleteNoteMutation();
  const [problem, setProblem] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setProblem("");
    try {
      await add({ type, id, text }).unwrap();
      setText("");
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  return (
    <section className="ja-card" style={{ gap: 10 }}>
      <h2 className="ja-h3">Team notes</h2>
      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        <label htmlFor="note" className="sr-only">Add a note</label>
        <textarea id="note" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Calls, promises, context the next person should know. Only the team sees notes." style={TEXTAREA} />
        {problem && <div className="jr-error" role="alert">{problem}</div>}
        <div><button type="submit" className="jr-btn ink sm" disabled={!text.trim() || adding.isLoading}>Add note</button></div>
      </form>
      {!notes.length ? <span className="ja-small">No notes yet.</span> : (
        <ul style={LIST}>
          {notes.map((n) => (
            <li key={n.id}>
              <div style={{ whiteSpace: "pre-wrap" }}>{n.text}</div>
              <div className="ja-small">
                {n.by} · {when(n.at)}
                {n.by === me && <> · <button type="button" className="ja-linkbtn" style={LINKBTN} onClick={() => del({ type, id, noteId: n.id })}>Delete</button></>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Account actions. Each asks for a reason, which is kept in the record. */
function Actions({ type, p }: { type: PersonType; p: PersonDetail }) {
  const [act, state] = usePersonActionMutation();
  const [rename, renaming] = useRenameParticipantMutation();
  const [open, setOpen] = useState<"" | "suspend" | "unsuspend" | "confirm" | "rename">("");
  const [text, setText] = useState("");
  const [first, setFirst] = useState(p.firstName);
  const [last, setLast] = useState(p.lastName);
  const [msg, setMsg] = useState("");
  const [problem, setProblem] = useState("");
  const run = async (fn: () => Promise<unknown>, done: string) => {
    setProblem("");
    setMsg("");
    try {
      await fn();
      setMsg(done);
      setOpen("");
      setText("");
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  if (p.status === "closed") return null;
  return (
    <section className="ja-card" style={{ gap: 10 }}>
      <h2 className="ja-h3">Account actions</h2>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {!p.emailConfirmed && (
          <>
            <button type="button" className="jr-btn sm" disabled={state.isLoading} onClick={() => run(() => act({ type, id: p.id, action: "resend-confirmation" }).unwrap(), "A new confirmation link is on its way to them.")}>Resend confirmation email</button>
            <button type="button" className="jr-btn sm" onClick={() => setOpen("confirm")}>Mark email confirmed</button>
          </>
        )}
        {type === "participant" && <button type="button" className="jr-btn sm" onClick={() => setOpen("rename")}>Correct their name</button>}
        {p.status === "suspended" ? (
          <button type="button" className="jr-btn sm" onClick={() => setOpen("unsuspend")}>Lift the hold</button>
        ) : (
          <button type="button" className="jr-btn danger sm" onClick={() => setOpen("suspend")}>Suspend account</button>
        )}
      </div>
      {msg && <div role="status" className="ja-small" style={{ fontWeight: 600, color: "var(--ink)" }}>✓ {msg}</div>}
      {open === "rename" && (
        <form onSubmit={(e) => { e.preventDefault(); void run(() => rename({ id: p.id, firstName: first.trim(), lastName: last.trim(), reason: text.trim() }).unwrap(), "Name updated. They've been emailed."); }} style={FORM}>
          <span className="ja-small">Only for a spelling mistake or a legal name change, after seeing proof. The name must match their ID and bank account.</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <div className="jr-field" style={{ flex: "1 1 160px" }}><label htmlFor="rf">First name</label><input id="rf" value={first} onChange={(e) => setFirst(e.target.value)} /></div>
            <div className="jr-field" style={{ flex: "1 1 160px" }}><label htmlFor="rl">Last name</label><input id="rl" value={last} onChange={(e) => setLast(e.target.value)} /></div>
          </div>
          <Reason value={text} onChange={setText} label="Why, and what proof you saw" />
          <div className="jr-btns"><button type="submit" className="jr-btn ink sm" disabled={renaming.isLoading || !text.trim()}>Save the name</button><button type="button" className="jr-btn sm" onClick={() => setOpen("")}>Cancel</button></div>
        </form>
      )}
      {(open === "suspend" || open === "unsuspend" || open === "confirm") && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (open === "suspend") void run(() => act({ type, id: p.id, action: "suspend", reason: text.trim() }).unwrap(), "Suspended. They can't sign in, and any open session has ended.");
            if (open === "unsuspend") void run(() => act({ type, id: p.id, action: "unsuspend", note: text.trim() }).unwrap(), "Hold lifted. They can sign in again.");
            if (open === "confirm") void run(() => act({ type, id: p.id, action: "confirm-email", note: text.trim() }).unwrap(), "Email marked as confirmed.");
          }}
          style={FORM}
        >
          {open === "suspend" && <span className="ja-small">They won't be able to sign in until the hold is lifted, and they aren't told why automatically. Email them yourself if they should know.</span>}
          {open === "confirm" && <span className="ja-small">Only after confirming the address another way, for example they replied from it.</span>}
          <Reason value={text} onChange={setText} label={open === "suspend" ? "Why (kept for the team, never shown to them)" : open === "unsuspend" ? "Why the hold is lifted" : "How you confirmed it"} />
          <div className="jr-btns">
            <button type="submit" className={`jr-btn sm ${open === "suspend" ? "danger" : "ink"}`} disabled={state.isLoading || !text.trim()}>
              {open === "suspend" ? "Suspend" : open === "unsuspend" ? "Lift the hold" : "Mark confirmed"}
            </button>
            <button type="button" className="jr-btn sm" onClick={() => setOpen("")}>Cancel</button>
          </div>
        </form>
      )}
      {problem && <div className="jr-error" role="alert">{problem}</div>}
    </section>
  );
}

function Reason({ value, onChange, label: l }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="jr-field">
      <label htmlFor="reason">{l}</label>
      <textarea id="reason" rows={2} value={value} onChange={(e) => onChange(e.target.value)} style={TEXTAREA} />
    </div>
  );
}

const GRID2 = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 16 } as const;
const LIST = { listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 } as const;
const FORM = { display: "grid", gap: 10, borderTop: "1px solid var(--line)", paddingTop: 12 } as const;
const LINKBTN = { background: "none", border: 0, padding: 0, color: "var(--ink)", textDecoration: "underline", cursor: "pointer", font: "inherit" } as const;
