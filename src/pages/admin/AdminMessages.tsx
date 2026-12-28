import { Fragment, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { readProblem } from "@/lib/session";
import {
  useMeQuery, useMessagesQuery, usePreviewMessageMutation, useSendMessageMutation, useTestMessageMutation,
  type Audience, type MessageKind, type MessagePreview,
} from "@/redux/api/adminApi";
import { Loading, Page, Status } from "./ui";
import { TEXTAREA, when } from "./format";
import { TABLE, TD, TH } from "./labels";

/**
 * Admin → Messages: emails the team has sent from the dashboard, and the composer.
 * You pick who from Participants or Researchers (ticked people, or everyone matching the filters),
 * or from a study ("email these participants"), then write, test and send.
 */
export function AdminMessages() {
  const { data, isLoading, error } = useMessagesQuery(undefined, { pollingInterval: 15000 });
  const rows = data?.data || [];
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Page title="Messages" lede="Emails the team sent from the dashboard. To write one, choose who first: tick people (or filter) in Participants or Researchers, or open a study.">
      <div className="ja-row" style={{ justifyContent: "flex-start", gap: 8, flexWrap: "wrap" }}>
        <Link to="/admin/people/participants" className="jr-btn ink sm">Email participants</Link>
        <Link to="/admin/people/researchers" className="jr-btn ink sm">Email researchers</Link>
      </div>
      <Loading isLoading={isLoading} error={error}>
        {!rows.length ? <div className="jr-empty">No emails sent from the dashboard yet.</div> : (
          <section className="ja-card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={TABLE}>
                <thead><tr><th style={TH}>Subject</th><th style={TH}>To</th><th style={TH}>Kind</th><th style={TH}>Sent</th><th style={TH}>By</th><th style={TH}>When</th></tr></thead>
                <tbody>
                  {rows.map((m) => (
                    <Fragment key={m.id}>
                      <tr>
                        <td style={{ ...TD, minWidth: 200 }}>
                          <button type="button" onClick={() => setOpen(open === m.id ? null : m.id)} style={LINKBTN} aria-expanded={open === m.id}>{m.subject}</button>
                        </td>
                        <td style={{ ...TD, minWidth: 180 }}>{m.audience}</td>
                        <td style={TD}>{m.kind === "news" ? "News" : "Service"}</td>
                        <td style={{ ...TD, whiteSpace: "nowrap" }}>
                          {m.sent.toLocaleString()} of {m.total.toLocaleString()}{" "}
                          <Status tone={m.status === "sent" ? "ok" : m.status === "sending" ? undefined : "bad"}>{m.status}</Status>
                          {m.failed ? <div className="ja-small">{m.failed} failed</div> : null}
                        </td>
                        <td style={TD}>{m.by}</td>
                        <td style={{ ...TD, whiteSpace: "nowrap" }}>{when(m.at)}</td>
                      </tr>
                      {open === m.id && (
                        <tr>
                          <td style={TD} colSpan={6}><div style={{ whiteSpace: "pre-wrap", fontSize: 14, background: "var(--line-2, #f1eff6)", borderRadius: 12, padding: 12 }}>{m.body}</div></td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </Loading>
    </Page>
  );
}

type State = { audience?: Audience; description?: string } | null;

export function AdminCompose() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as State;
  const audience = state?.audience;
  const me = useMeQuery().data?.data.email;
  const [kind, setKind] = useState<MessageKind>("service");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("Hi {firstName},\n\n");
  const [confirm, setConfirm] = useState("");
  const [preview, setPreview] = useState<MessagePreview | null>(null);
  const [problem, setProblem] = useState("");
  const [note, setNote] = useState("");
  const [runPreview] = usePreviewMessageMutation();
  const [runTest, testing] = useTestMessageMutation();
  const [runSend, sending] = useSendMessageMutation();

  useEffect(() => {
    if (!audience) return;
    let live = true;
    runPreview({ audience, kind })
      .unwrap()
      .then((r) => live && setPreview(r.data))
      .catch((err) => live && setProblem(readProblem(err).message));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, JSON.stringify(audience)]);

  if (!audience)
    return (
      <Page title="New email">
        <div className="jr-empty">Choose who it's for first: tick people (or filter) in <Link to="/admin/people/participants">Participants</Link> or <Link to="/admin/people/researchers">Researchers</Link>, then press Email.</div>
      </Page>
    );

  const n = preview?.recipients ?? 0;
  const ready = subject.trim() && body.trim().replace(/^Hi \{firstName\},\s*$/, "").length > 0;
  const test = async () => {
    setProblem("");
    setNote("");
    try {
      const r = await runTest({ audience, kind, subject, body }).unwrap();
      setNote(`Test sent to ${r.data.sentTo}. Check how it looks before sending.`);
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  const send = async () => {
    setProblem("");
    try {
      await runSend({ audience, kind, subject, body, confirmCount: Number(confirm) }).unwrap();
      navigate("/admin/messages", { replace: true });
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };

  return (
    <Page title="New email" lede={<button type="button" onClick={() => navigate(-1)} style={LINKBTN}>← Back</button>}>
      <section className="ja-card" style={{ gap: 8 }}>
        <h2 className="ja-h3">To</h2>
        <b>{state?.description || preview?.description || "…"}</b>
        {preview && (
          <span className="ja-small" data-testid="recipients">
            Goes to <b>{n.toLocaleString()}</b> {audience.type}{n === 1 ? "" : "s"}.
            {preview.leftOutNoNews ? ` ${preview.leftOutNoNews.toLocaleString()} more match but didn't choose news emails, so they're left out.` : ""}
            {preview.matching > n && !preview.leftOutNoNews ? " Closed and suspended accounts are left out." : ""}
            {preview.sample.length ? ` For example: ${preview.sample.map((s) => s.name || s.email).join(", ")}.` : ""}
          </span>
        )}
        {preview?.tooMany && <div className="jr-error" role="alert">That's more than {preview.max.toLocaleString()} people. Narrow the filters and send in parts.</div>}
      </section>

      <section className="ja-card" style={{ gap: 12 }}>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 8 }}>
          <legend className="ja-h3" style={{ marginBottom: 6 }}>What kind of email</legend>
          <label style={RADIO}>
            <input type="radio" name="kind" checked={kind === "service"} onChange={() => setKind("service")} />
            <span><b>About their account, studies or money</b><br /><span className="ja-small">Payout changes, a verification step, a study they're in, a change to the rules. Goes to everyone selected.</span></span>
          </label>
          <label style={RADIO}>
            <input type="radio" name="kind" checked={kind === "news"} onChange={() => setKind("news")} />
            <span><b>News or an announcement</b><br /><span className="ja-small">Launches, new countries, newsletters, promotions. Only goes to people who switched on news emails in Settings, so we respect what they chose.</span></span>
          </label>
        </fieldset>
        <div className="jr-field">
          <label htmlFor="subject">Subject</label>
          <input id="subject" value={subject} maxLength={200} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div className="jr-field">
          <label htmlFor="body">Message</label>
          <textarea id="body" rows={12} value={body} onChange={(e) => setBody(e.target.value)} style={TEXTAREA} />
          <span className="ja-small">Plain text. Write {"{firstName}"} for each person's first name. Web addresses become links. The joinStudy header and a footer saying why they got it are added for you.</span>
        </div>
      </section>

      <section className="ja-card" style={{ gap: 10 }}>
        <h2 className="ja-h3">Send</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button type="button" className="jr-btn sm" disabled={!ready || testing.isLoading} onClick={test}>Send me a test{me ? ` (${me})` : ""}</button>
          {note && <span role="status" className="ja-small" style={{ fontWeight: 600 }}>✓ {note}</span>}
        </div>
        <div className="jr-field" style={{ maxWidth: 360 }}>
          <label htmlFor="confirm">To confirm, type the number of people: {n.toLocaleString()}</label>
          <input id="confirm" inputMode="numeric" value={confirm} onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ""))} />
        </div>
        {problem && <div className="jr-error" role="alert">{problem}</div>}
        <div>
          <button type="button" className="jr-btn ink" disabled={!ready || !n || Number(confirm) !== n || sending.isLoading || preview?.tooMany} onClick={send}>
            {sending.isLoading ? "Sending…" : `Send to ${n.toLocaleString()} ${n === 1 ? "person" : "people"}`}
          </button>
        </div>
        <span className="ja-small">Large groups go out in the background, about 8 a second. Progress shows on the Messages page, and each person's page lists the emails they got.</span>
      </section>
    </Page>
  );
}

const RADIO = { display: "grid", gridTemplateColumns: "auto 1fr", gap: 10, alignItems: "start", cursor: "pointer" } as const;
const LINKBTN = { background: "none", border: 0, padding: 0, color: "var(--ink)", fontWeight: 600, textAlign: "left", cursor: "pointer", font: "inherit" } as const;
