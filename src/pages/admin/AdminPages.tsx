import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { readProblem } from "@/lib/session";
import { formatMoney } from "@/lib/study";
import {
  useActivityQuery, useAnswerCaseMutation, useAppealsQuery, useCasesQuery, useChecksQuery, useClientsQuery, useDecideAppealMutation,
  useDecideCheckMutation, useDecideOrganisationMutation, useDecideStudyMutation, useFindParticipantsQuery, useInvoicePaidMutation,
  useInvoicesQuery, useOrganisationsQuery, useOverviewQuery, usePayoutsQuery, useReleaseStudyMutation, useRenameParticipantMutation,
  useSettlePayoutMutation, useStudiesQuery, useSwitchAiMutation, useSwitchLabMutation,
  type AdminAction, type CaseRow, type OrgRow, type ParticipantRow,
} from "@/redux/api/adminApi";
import { Decide, KV, Loading, Page, Status } from "./ui";
import { TEXTAREA, ago, when } from "./format";
import { QuickFind } from "./QuickFind";

/** The admin dashboard's pages: one per queue that used to need `npm run review-*`. */

// ---------------------------------------------------------------- overview

const QUEUES: { key: string; to: string; label: string; what: string }[] = [
  { key: "organisations", to: "/admin/organisations", label: "Organisations to verify", what: "Researchers waiting for the academic rate. Answer within 1 working day." },
  { key: "participantChecks", to: "/admin/participants", label: "Identity checks", what: "Participants Didit or NIMC couldn't decide on." },
  { key: "studies", to: "/admin/studies", label: "Studies to review", what: "Paid studies waiting for us before they can go live." },
  { key: "invoices", to: "/admin/studies", label: "Unpaid invoices", what: "Bank transfers to match in the bank account." },
  { key: "cases", to: "/admin/cases", label: "Help and reports", what: "Messages from Help and reports about studies." },
  { key: "appeals", to: "/admin/appeals", label: "Disputed decisions", what: "Declined work the researcher didn't settle." },
  { key: "payouts", to: "/admin/payouts", label: "Payouts to confirm", what: "Transfers Flutterwave didn't confirm." },
];

export function Overview() {
  const { data, isLoading, error } = useOverviewQuery();
  const counts = (data?.data.counts || {}) as Record<string, number>;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <Page title="Overview" lede={data ? (total ? `${total} thing${total === 1 ? "" : "s"} waiting for the team.` : "Nothing waiting. Everything is up to date.") : undefined}>
      <QuickFind />
      <Loading isLoading={isLoading} error={error}>
        <div className="ja-tiles light">
          {QUEUES.map((q) => (
            <Link key={q.key} to={q.to} className="ja-tile" style={{ textDecoration: "none" }}>
              <span className="t">{q.label}<span style={{ fontFamily: "var(--display)", fontSize: 26 }}>{counts[q.key] ?? 0}</span></span>
              <span className="n">{q.what}</span>
            </Link>
          ))}
        </div>
        <section className="ja-card">
          <h2 className="ja-h3">Latest actions</h2>
          <ActionList rows={data?.data.recent || []} />
          <Link className="ja-link" to="/admin/activity">See the full record</Link>
        </section>
      </Loading>
    </Page>
  );
}

function ActionList({ rows }: { rows: AdminAction[] }) {
  if (!rows.length) return <p className="ja-muted">Nothing yet.</p>;
  return (
    <div>
      {rows.map((a) => (
        <div key={a._id} className="jr-kv" style={{ alignItems: "flex-start" }}>
          <span style={{ display: "grid", gap: 2 }}>
            <b style={{ fontWeight: 600 }}>{a.action.replace(/-/g, " ")}</b>
            <span className="ja-small">{[a.target, a.note].filter(Boolean).join(" · ")}</span>
          </span>
          <span className="ja-small" style={{ textAlign: "right", overflowWrap: "anywhere", minWidth: 0, maxWidth: "45%" }}>{a.admin}<br />{when(a.createdAt)}</span>
        </div>
      ))}
    </div>
  );
}

export function Activity() {
  const { data, isLoading, error } = useActivityQuery();
  return (
    <Page title="Activity" lede="Everything done in the admin dashboard: who, what and why. Kept for the record.">
      <Loading isLoading={isLoading} error={error}>
        <section className="ja-card"><ActionList rows={data?.data || []} /></section>
      </Loading>
    </Page>
  );
}

// ---------------------------------------------------------------- organisations

export function Organisations() {
  const { data, isLoading, error } = useOrganisationsQuery();
  const [decide, state] = useDecideOrganisationMutation();
  const pending = data?.data.pending || [];
  return (
    <Page
      title="Organisations to verify"
      lede="Verified organisations pay the academic fee and get the Verified badge on their studies. Students need a supervisor at the same university. Check that the organisation is real and that this person belongs to it."
    >
      <Loading isLoading={isLoading} error={error} empty={!pending.length}>
        {pending.map((r) => (
          <section key={r.id} className="ja-card">
            <OrgDetails r={r} />
            <Decide
              noteLabel="Note (the researcher reads it if you decline)"
              placeholder="For example: The staff page doesn't list this person."
              busy={state.isLoading}
              actions={[
                { value: "verified", label: "Verify", tone: "ink" },
                { value: "rejected", label: "Decline", tone: "danger", note: "required" },
              ]}
              onAct={(decision, note) => decide({ id: r.id, decision, note: note || undefined }).unwrap()}
            />
          </section>
        ))}
      </Loading>
      {!!data?.data.recent.length && (
        <section className="ja-card">
          <h2 className="ja-h3">Recently decided</h2>
          <p className="ja-small">To take the academic rate off (a supervisor said it isn't their student, say), decline with the reason.</p>
          {data.data.recent.map((r) => (
            <details key={r.id} style={{ borderBottom: "1px solid var(--line)", padding: "10px 0" }}>
              <summary style={{ cursor: "pointer" }}>
                <b>{r.organizationName || "No organisation"}</b> · {r.name} · <Status tone={r.status === "verified" ? "ok" : "bad"}>{r.status}</Status>{" "}
                <span className="ja-small">{r.decidedBy === "automatic" ? "automatic" : r.decidedBy || ""}</span>
              </summary>
              <div style={{ display: "grid", gap: 12, paddingTop: 10 }}>
                <OrgDetails r={r} />
                {r.status === "verified" && (
                  <Decide
                    noteLabel="Why (the researcher reads it)"
                    busy={state.isLoading}
                    actions={[{ value: "rejected", label: "Remove verification", tone: "danger", note: "required" }]}
                    onAct={(decision, note) => decide({ id: r.id, decision, note }).unwrap()}
                  />
                )}
              </div>
            </details>
          ))}
        </section>
      )}
    </Page>
  );
}

const METHOD: Record<string, string> = { "sign-in-email": "Sign-in email", "work-email": "Work email (code confirmed)", link: "Staff or student page" };
function OrgDetails({ r }: { r: OrgRow }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div className="ja-row">
        <h2 className="ja-h3" style={{ margin: 0 }}>{r.organizationName || "No organisation named"}</h2>
        <span className="ja-small">{r.requestedAt ? `asked ${ago(r.requestedAt)}` : ""}</span>
      </div>
      {r.hint && <div className="jr-alert" style={{ padding: "10px 14px" }}><span>{r.hint}</span></div>}
      <KV
        rows={[
          ["Researcher", `${r.name} · ${r.email}`],
          ["Type · country", `${r.organizationType} · ${r.country}`],
          ["Role", `${r.role || "not given"} (${r.academicRole})`],
          ["Supervisor", r.supervisorEmail ? `${r.supervisorName || ""} · ${r.supervisorEmail}` : null],
          ["How", r.method ? METHOD[r.method] : null],
          ["Email checked", r.checkedEmail],
          ["Domain says", r.domainUniversity ? `${r.domainUniversity}${r.nameFitsDomain === false ? " (doesn't fit the name they gave)" : ""}` : `${r.domain}: not a university we know`],
          ["Page to check", r.url ? <a className="ja-link" href={r.url} target="_blank" rel="noreferrer noopener">{r.url}</a> : null],
          ["Last note", r.note],
        ]}
      />
    </div>
  );
}

// ---------------------------------------------------------------- participants

export function Participants() {
  const { data, isLoading, error } = useChecksQuery();
  const [decide, state] = useDecideCheckMutation();
  const rows = data?.data || [];
  return (
    <Page title="Identity checks" lede="Identity checks a person has to decide, and name corrections. To browse or email participants, use People → Participants.">
      <h2 className="ja-h2" style={{ fontSize: 24 }}>Identity checks</h2>
      <p className="ja-small">Open the session in the Didit console (Verifications → search the session id) before deciding. If the only problem is a misspelt name, correct the name below, then approve.</p>
      <Loading isLoading={isLoading} error={error} empty={!rows.length}>
        {rows.map((p) => (
          <section key={p.id} className="ja-card">
            <ParticipantDetails p={p} />
            <Decide
              noteLabel="Note for the record (what you saw)"
              busy={state.isLoading}
              actions={[
                { value: "approve", label: "Approve", tone: "ink" },
                { value: "duplicate", label: "Duplicate account", note: "required" },
                { value: "reject", label: "Reject", tone: "danger", note: "required" },
              ]}
              onAct={(decision, note) => decide({ id: p.id, decision, note: note || undefined }).unwrap()}
            />
          </section>
        ))}
      </Loading>
      <NameFix />
    </Page>
  );
}

function ParticipantDetails({ p }: { p: ParticipantRow }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div className="ja-row">
        <h3 className="ja-h3" style={{ margin: 0 }}>{p.name || "No name"}</h3>
        <Status tone={p.status === "verified" ? "ok" : p.status === "review" ? undefined : "bad"}>{p.status}</Status>
      </div>
      {p.reviewNote && <div className="jr-alert" style={{ padding: "10px 14px" }}><span>{p.reviewNote}</span></div>}
      <KV
        rows={[
          ["Email", p.email],
          ["Country", p.country],
          ["Checked with", p.method === "nin" ? "NIN (NIMC)" : p.method === "document" ? "ID and selfie" : null],
          ["Didit session", p.diditSession],
          ["ID ends in", p.idLast2],
          ["Tries", p.attempts ? String(p.attempts) : null],
          ["Why a selfie was asked", p.selfieReason],
          ["Joined", when(p.joinedAt)],
          ["Account", p.closed ? "Closed" : null],
        ]}
      />
    </div>
  );
}

/** Find a participant and correct their name (it can't be changed in Settings: it's matched to their ID and bank). */
function NameFix() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const found = useFindParticipantsQuery(search, { skip: search.length < 2 });
  return (
    <section className="ja-card">
      <h2 className="ja-h3">Correct a participant's name</h2>
      <p className="ja-small">Only for a spelling mistake or a legal name change, after seeing proof (their ID, or the NIN record in Didit). The name must match their bank account for payouts. They're emailed, and the old name is kept in Activity.</p>
      <form onSubmit={(e) => { e.preventDefault(); setSearch(q.trim()); }} style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div className="jr-field" style={{ flex: "1 1 260px" }}>
          <label htmlFor="pq">Email, name or account id</label>
          <input id="pq" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button type="submit" className="jr-btn">Find</button>
      </form>
      {search.length >= 2 && (
        <Loading isLoading={found.isFetching && found.originalArgs !== search} error={found.error}>
          {!found.data?.data.length ? <p className="ja-muted">No participant matches.</p> : found.data.data.map((p) => <Rename key={p.id} p={p} />)}
        </Loading>
      )}
    </section>
  );
}

function Rename({ p }: { p: ParticipantRow }) {
  const [first, setFirst] = useState(p.firstName);
  const [last, setLast] = useState(p.lastName);
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState(false);
  const [rename, state] = useRenameParticipantMutation();
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setProblem("");
    if (!reason.trim()) return setProblem("Say why, and what proof you saw.");
    try {
      await rename({ id: p.id, firstName: first.trim(), lastName: last.trim(), reason: reason.trim() }).unwrap();
      setDone(true);
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  return (
    <form onSubmit={save} style={{ display: "grid", gap: 10, borderTop: "1px solid var(--line)", paddingTop: 14 }}>
      <b>{p.name} · <span className="ja-small">{p.email} · {p.country} · {p.status}</span></b>
      {done ? (
        <span role="status" className="ja-small" style={{ fontWeight: 600, color: "var(--ink)" }}>✓ Name updated to {first} {last}. They've been emailed.</span>
      ) : (
        <>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <div className="jr-field" style={{ flex: "1 1 180px" }}><label htmlFor={`f-${p.id}`}>First name</label><input id={`f-${p.id}`} value={first} onChange={(e) => setFirst(e.target.value)} /></div>
            <div className="jr-field" style={{ flex: "1 1 180px" }}><label htmlFor={`l-${p.id}`}>Last name</label><input id={`l-${p.id}`} value={last} onChange={(e) => setLast(e.target.value)} /></div>
          </div>
          <div className="jr-field"><label htmlFor={`r-${p.id}`}>Why, and what proof you saw</label><textarea id={`r-${p.id}`} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="NIN record shows Chukwuemeka; they typed Chukwemeka." style={TEXTAREA} /></div>
          {problem && <div className="jr-error" role="alert">{problem}</div>}
          <div className="jr-btns"><button type="submit" className="jr-btn ink" disabled={state.isLoading || (first === p.firstName && last === p.lastName)}>Save the name</button></div>
        </>
      )}
    </form>
  );
}

// ---------------------------------------------------------------- studies and invoices

export function Studies() {
  const { data, isLoading, error } = useStudiesQuery();
  const [decide, state] = useDecideStudyMutation();
  const rows = data?.data || [];
  return (
    <Page title="Studies to review" lede="Paid studies wait here before going live. Approve, ask for one change, or reject (everything paid is refunded).">
      <Loading isLoading={isLoading} error={error} empty={!rows.length}>
        {rows.map((s) => (
          <section key={s.id} className="ja-card">
            <div className="ja-row"><h2 className="ja-h3" style={{ margin: 0 }}>{s.title}</h2><span className="ja-small">{s.requestedAt ? `sent ${ago(s.requestedAt)}` : ""}</span></div>
            {s.description && <p style={{ color: "var(--ink-2)" }}>{s.description}</p>}
            {s.checks.some((c) => !c.ok) && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{s.checks.filter((c) => !c.ok).map((c) => <span key={c.label} className="jr-flag" title={c.note}>{c.label}{c.note ? `: ${c.note}` : ""}</span>)}</div>
            )}
            <KV
              rows={[
                ["Researcher", `${s.researcher.name} · ${s.researcher.email}`],
                ["Organisation", `${s.researcher.organization || "Independent"}${s.researcher.verified ? " · ✓ verified" : ""}`],
                ["Who", s.countries.join(", ")],
                ["Length", s.minutes ? `${s.minutes} min` : null],
                ["Pay", s.perPerson != null ? `${formatMoney(s.perPerson, s.currency)} × ${s.places ?? "?"} places` : null],
                ["Study link", s.url ? <a className="ja-link" href={s.url} target="_blank" rel="noreferrer noopener">{s.url}</a> : null],
              ]}
            />
            <Decide
              noteLabel="Note for the researcher (needed to ask for a change or reject)"
              placeholder="For example: Remove the question asking for phone numbers."
              busy={state.isLoading}
              actions={[
                { value: "approve", label: "Approve", tone: "ink" },
                { value: "changes", label: "Ask for a change", note: "required" },
                { value: "reject", label: "Reject and refund", tone: "danger", note: "required" },
              ]}
              onAct={(decision, note) => decide({ id: s.id, decision, note: note || undefined }).unwrap()}
            />
          </section>
        ))}
      </Loading>
      <Invoices />
    </Page>
  );
}

function Invoices() {
  const { data, isLoading, error } = useInvoicesQuery();
  const [paid, state] = useInvoicePaidMutation();
  const rows = data?.data || [];
  return (
    <section className="ja-card">
      <h2 className="ja-h3">Unpaid invoices</h2>
      <p className="ja-small">When the bank transfer arrives (match the invoice number in the reference), mark it paid. The study then goes to review or live.</p>
      <Loading isLoading={isLoading} error={error} empty={!rows.length}>
        {rows.map((f) => (
          <div key={f.number} style={{ display: "grid", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
            <div className="ja-row"><b>{f.number} · {formatMoney(f.amount, f.currency)}</b><span className="ja-small">{when(f.at)}</span></div>
            <span className="ja-small">{f.study} · {f.researcher}{f.organization ? ` · ${f.organization}` : ""}</span>
            <Decide noteLabel="Bank reference (optional)" busy={state.isLoading} actions={[{ value: "paid", label: "Mark paid", tone: "ink" }]} onAct={(_v, note) => paid({ number: f.number, note: note || undefined }).unwrap()} />
          </div>
        ))}
      </Loading>
    </section>
  );
}

// ---------------------------------------------------------------- help and reports

export function Cases() {
  const { data, isLoading, error } = useCasesQuery();
  const rows = data?.data || [];
  return (
    <Page title="Help and reports" lede="Messages from Help (participants and researchers) and reports about studies. Reply here; it's emailed from our inbox, and their answer comes back there.">
      <Loading isLoading={isLoading} error={error} empty={!rows.length}>
        {rows.map((c) => <Case key={c.reference} c={c} />)}
      </Loading>
    </Page>
  );
}

function Case({ c }: { c: CaseRow }) {
  const [reply, setReply] = useState("");
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState("");
  const [answer, state] = useAnswerCaseMutation();
  const [release, releasing] = useReleaseStudyMutation();
  const go = async (e: FormEvent) => {
    e.preventDefault();
    setProblem("");
    if (!note.trim()) return setProblem("Add a note for the record: what you did.");
    try {
      await answer({ reference: c.reference, reply: reply.trim() || undefined, note: note.trim() }).unwrap();
      setDone(reply.trim() ? "Replied and closed." : "Closed.");
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  const lift = async () => {
    setProblem("");
    if (!note.trim()) return setProblem("Add a note: what you found when you checked the study.");
    try {
      await release({ id: c.study!.id, note: note.trim() }).unwrap();
      setDone("Pause lifted; its reports are closed.");
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  return (
    <section className="ja-card">
      <div className="ja-row">
        <h2 className="ja-h3" style={{ margin: 0 }}>{c.reference} · {c.what}</h2>
        <span className="ja-small">{ago(c.at)}</span>
      </div>
      <KV
        rows={[
          ["From", `${c.name || "?"} (${c.from})${c.email ? ` · ${c.email}` : ""}`],
          ["Study", c.study ? `${c.study.title}${c.study.paused ? " · PAUSED after reports" : ""}` : null],
        ]}
      />
      {c.message && <blockquote style={{ margin: 0, padding: "12px 16px", borderRadius: 14, background: "var(--mist)", whiteSpace: "pre-wrap", lineHeight: 1.55 }}>{c.message}</blockquote>}
      {done ? (
        <span role="status" className="ja-small" style={{ fontWeight: 600, color: "var(--ink)" }}>✓ {done}</span>
      ) : (
        <form onSubmit={go} style={{ display: "grid", gap: 10 }}>
          {c.email && (
            <div className="jr-field"><label htmlFor={`rp-${c.reference}`}>Reply by email (optional)</label><textarea id={`rp-${c.reference}`} rows={4} value={reply} onChange={(e) => setReply(e.target.value)} style={TEXTAREA} /></div>
          )}
          <div className="jr-field"><label htmlFor={`nt-${c.reference}`}>Note for the record</label><input id={`nt-${c.reference}`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What you did" /></div>
          {problem && <div className="jr-error" role="alert">{problem}</div>}
          <div className="jr-btns" style={{ flexWrap: "wrap" }}>
            <button type="submit" className="jr-btn ink" disabled={state.isLoading}>{reply.trim() ? "Send and close" : "Close"}</button>
            {c.study?.paused && <button type="button" className="jr-btn" disabled={releasing.isLoading} onClick={lift}>Lift the pause on the study</button>}
          </div>
        </form>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- disputed decisions

const WHY: Record<string, string> = { "did-tasks": "I did the tasks", "did-checks": "I passed the checks", eligible: "I was eligible", other: "Something else" };
export function Appeals() {
  const { data, isLoading, error } = useAppealsQuery();
  const [decide, state] = useDecideAppealMutation();
  const rows = data?.data || [];
  return (
    <Page title="Disputed decisions" lede="A participant questioned declined work and the researcher didn't settle it. Overturning approves and pays the work (charged to the study); upholding keeps the decision. Both sides read your note.">
      <Loading isLoading={isLoading} error={error} empty={!rows.length}>
        {rows.map((a) => (
          <section key={a.id} className="ja-card">
            <div className="ja-row"><h2 className="ja-h3" style={{ margin: 0 }}>{a.study.title} · {a.code}</h2><span className="ja-small">{a.appeal.escalatedAt ? `sent to us ${ago(a.appeal.escalatedAt)}` : ""}</span></div>
            <KV
              rows={[
                ["Researcher's decision", [a.decision.reason, a.decision.note].filter(Boolean).join(": ")],
                ["Participant says", `${WHY[a.appeal.why] || a.appeal.why}${a.appeal.message ? `: "${a.appeal.message}"` : ""}`],
                ["Researcher answered", a.appeal.researcherAnswer || "Nothing"],
              ]}
            />
            <Decide
              noteLabel="What you found (both sides read it)"
              busy={state.isLoading}
              actions={[
                { value: "overturn", label: "Overturn: approve and pay", tone: "ink", note: "required" },
                { value: "uphold", label: "Keep the decision", note: "required" },
              ]}
              onAct={(outcome, note) => decide({ id: a.id, outcome, note }).unwrap()}
            />
          </section>
        ))}
      </Loading>
    </Page>
  );
}

// ---------------------------------------------------------------- payouts

export function Payouts() {
  const { data, isLoading, error } = usePayoutsQuery();
  const [settle, state] = useSettlePayoutMutation();
  const rows = data?.data || [];
  return (
    <Page title="Payouts to confirm" lede="Transfers Flutterwave didn't confirm. Look each reference up in Flutterwave → Transfers first, then say what happened.">
      <Loading isLoading={isLoading} error={error} empty={!rows.length}>
        {rows.map((t) => (
          <section key={t.reference} className="ja-card">
            <div className="ja-row"><h2 className="ja-h3" style={{ margin: 0 }}>{t.reference}</h2><span className="ja-small">{t.startedAt ? `started ${ago(t.startedAt)}` : ""}</span></div>
            <KV rows={[["Participant", t.participant], ["Amount", `${formatMoney(t.amount, t.currency)}${t.local ? ` (${t.local})` : ""}`], ["Bank", t.bank], ["Flutterwave batch", t.batchId]]} />
            <Decide
              noteLabel="What Flutterwave shows"
              busy={state.isLoading}
              actions={[
                { value: "sent", label: "It went out", tone: "ink", note: "required" },
                { value: "requeue", label: "It didn't: send next Friday", note: "required" },
                { value: "fail", label: "Give the money back", tone: "danger", note: "required" },
              ]}
              onAct={(decision, note) => settle({ reference: t.reference, decision, note }).unwrap()}
            />
          </section>
        ))}
      </Loading>
    </Page>
  );
}

// ---------------------------------------------------------------- clients

export function Clients() {
  const { data, isLoading, error } = useClientsQuery();
  const [ai, aiState] = useSwitchAiMutation();
  const [lab, labState] = useSwitchLabMutation();
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");
  const run = async (p: Promise<unknown>) => {
    setProblem("");
    try {
      await p;
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  return (
    <Page title="Clients" lede="AI evaluation is a managed service: switch it on for a client's workspace. Founding labs show the Founding lab badge on their studies.">
      <Loading isLoading={isLoading} error={error}>
        <section className="ja-card">
          <h2 className="ja-h3">AI evaluation</h2>
          <form onSubmit={(e) => { e.preventDefault(); run(ai({ email: email.trim(), enabled: true }).unwrap().then(() => setEmail(""))); }} style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
            <div className="jr-field" style={{ flex: "1 1 260px" }}><label htmlFor="ai-email">Researcher's email</label><input id="ai-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <button type="submit" className="jr-btn ink" disabled={aiState.isLoading}>Switch on</button>
          </form>
          {problem && <div className="jr-error" role="alert">{problem}</div>}
          {!data?.data.ai.length ? <p className="ja-muted">No workspaces have it yet.</p> : data.data.ai.map((r) => (
            <div key={r.email} className="jr-kv" style={{ alignItems: "center" }}>
              <span>{r.organization || r.name} · <span className="ja-small">{r.email}{r.since ? ` · since ${when(r.since)}` : ""}</span></span>
              <button type="button" className="jr-btn sm danger" disabled={aiState.isLoading} onClick={() => run(ai({ email: r.email, enabled: false }).unwrap())}>Switch off</button>
            </div>
          ))}
        </section>
        <section className="ja-card">
          <h2 className="ja-h3">Founding labs</h2>
          {!data?.data.labs.length ? <p className="ja-muted">No requests yet.</p> : data.data.labs.map((l) => (
            <div key={l.email} className="jr-kv" style={{ alignItems: "center" }}>
              <span>{l.organization || l.name || l.email} · <span className="ja-small">{l.email} · {when(l.at)}</span></span>
              {l.status === "joined" ? (
                <button type="button" className="jr-btn sm" disabled={labState.isLoading} onClick={() => run(lab({ email: l.email, accepted: false }).unwrap())}>Remove badge</button>
              ) : (
                <button type="button" className="jr-btn sm ink" disabled={labState.isLoading} onClick={() => run(lab({ email: l.email, accepted: true }).unwrap())}>Accept</button>
              )}
            </div>
          ))}
        </section>
      </Loading>
    </Page>
  );
}
