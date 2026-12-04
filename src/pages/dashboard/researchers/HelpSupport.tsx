import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { readProblem } from "@/lib/session";
import { SUPPORT_EMAIL } from "@/lib/site";
import { useSendResearcherHelpMutation, type ResearcherHelpTopic } from "@/redux/api/accountApi";
import { RESEARCHER_HELP, plainText } from "@/content/help";
import Rich from "@/content/Rich";
import "@/styles/app.css";
import "@/styles/run.css";

/**
 * Researcher Help: answers to common questions (searchable) and a message to the joinStudy team, answered by email
 * within 1 working day. No live chat: we don't staff one, so we don't offer one.
 */
type QA = { group: string; q: string; text: string; a: ReactNode };

// The answers live in src/content/help.ts (shared with the public page /help/researchers).
const ANSWERS: QA[] = RESEARCHER_HELP.flatMap((g) =>
  g.items.map((i) => ({ group: g.title, q: i.q, text: plainText(i.a), a: <Rich text={i.a} linkClass="ja-link" /> }))
);

const TOPICS: { value: ResearcherHelpTopic; label: string }[] = [
  { value: "study", label: "A study" },
  { value: "money", label: "Payments, invoices and refunds" },
  { value: "verification", label: "Organisation verification" },
  { value: "account", label: "Account or team" },
  { value: "other", label: "Something else" },
];

export default function HelpSupport() {
  const [search, setSearch] = useState("");
  const shown = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return ANSWERS;
    return ANSWERS.filter((x) => words.every((w) => `${x.group} ${x.q} ${x.text}`.toLowerCase().includes(w)));
  }, [search]);
  const groups = [...new Set(shown.map((x) => x.group))];

  return (
    <div className="ja-page">
      <h1 className="ja-h1">Help</h1>
      <p className="ja-lede">Answers to common questions. Can't find yours? Write to us below; we answer by email within 1 working day.</p>

      <section className="ja-card" aria-labelledby="help-answers">
        <h2 id="help-answers" className="ja-h3">Answers</h2>
        <div className="jr-field">
          <label htmlFor="help-search">Search</label>
          <input id="help-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="For example: refund, verification, close account" />
        </div>
        {shown.length === 0 && <p className="ja-muted">Nothing matches that. Try other words, or write to us below.</p>}
        {groups.map((g) => (
          <div key={g} style={{ display: "grid", marginTop: 8 }}>
            <span style={{ fontFamily: "var(--mono)", fontSize: 12.5, color: "var(--mute)", textTransform: "uppercase", letterSpacing: ".04em" }}>{g}</span>
            {shown.filter((x) => x.group === g).map((x) => (
              <details key={x.q} open={search.trim().length > 0} style={{ borderBottom: "1px solid var(--line)", padding: "12px 0" }}>
                <summary style={{ cursor: "pointer", fontWeight: 600, color: "var(--ink)" }}>{x.q}</summary>
                <p style={{ margin: "8px 0 0", color: "var(--ink-2)", lineHeight: 1.6 }}>{x.a}</p>
              </details>
            ))}
          </div>
        ))}
      </section>

      <Contact />
    </div>
  );
}

function Contact() {
  const [topic, setTopic] = useState<ResearcherHelpTopic>("study");
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [send, state] = useSendResearcherHelpMutation();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setProblem("");
    if (message.trim().length < 10) return setProblem("Tell us a little more (at least 10 characters).");
    try {
      const r = await send({ topic, message: message.trim() }).unwrap();
      setSent(r.data.reference);
      setMessage("");
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };

  return (
    <section className="ja-card" aria-labelledby="help-contact">
      <h2 id="help-contact" className="ja-h3">Write to us</h2>
      {sent ? (
        <div role="status" style={{ display: "grid", gap: 8 }}>
          <b>Thanks, we've got it.</b>
          <span className="ja-muted">Your reference is {sent}. We answer by email within 1 working day, and a copy of your message is in your inbox.</span>
          <div className="jr-btns"><button type="button" className="jr-btn" onClick={() => setSent(null)}>Write another</button></div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate style={{ display: "grid", gap: 14 }}>
          <div className="jr-field">
            <label htmlFor="help-topic">What's it about?</label>
            <select id="help-topic" value={topic} onChange={(e) => setTopic(e.target.value as ResearcherHelpTopic)}>
              {TOPICS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div className="jr-field">
            <label htmlFor="help-message">Your message</label>
            <textarea id="help-message" rows={6} maxLength={4000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="If it's about a study, include its name." style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid var(--line)", borderRadius: 14, padding: "12px 14px", font: "inherit", fontSize: 15, color: "var(--ink)", background: "var(--paper)", resize: "vertical" }} />
          </div>
          {problem && <div className="jr-error" role="alert">{problem}</div>}
          <div className="jr-btns">
            <button type="submit" className="jr-btn ink" disabled={state.isLoading}>{state.isLoading ? "Sending…" : "Send"}</button>
          </div>
          <span className="ja-muted">Or email <a className="ja-link" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</span>
        </form>
      )}
    </section>
  );
}
