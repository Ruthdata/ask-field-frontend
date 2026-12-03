import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { readProblem } from "@/lib/session";
import { SUPPORT_EMAIL } from "@/lib/site";
import { useSendResearcherHelpMutation, type ResearcherHelpTopic } from "@/redux/api/accountApi";
import "@/styles/app.css";
import "@/styles/run.css";

/**
 * Researcher Help: answers to common questions (searchable) and a message to the joinStudy team, answered by email
 * within 1 working day. No live chat: we don't staff one, so we don't offer one.
 */
type QA = { group: string; q: string; text: string; a: ReactNode };
const R = "/dashboard/researcher";
const qa = (group: string, q: string, text: string, a?: ReactNode): QA => ({ group, q, text, a: a ?? text });

const ANSWERS: QA[] = [
  qa("Studies", "How do I create and publish a study?",
    "Click New study, choose a method and fill in the four steps: basics, who you need, setup and pay. Check everything once, then pay. A paid study waits as a draft until you click Publish now, unless you chose to publish it as soon as the payment arrives.",
    <>Click <Link className="ja-link" to={`${R}/new`}>New study</Link>, choose a method and fill in the four steps: basics, who you need, setup and pay. Check everything once, then pay. A paid study waits as a draft until you click <b>Publish now</b>, unless you chose to publish it as soon as the payment arrives.</>),
  qa("Studies", "Who sees my study?",
    "Only participants who fit your audience (country, age and the profile filters you choose) and who answer your screening questions the right way. Each person can take a study once."),
  qa("Studies", "How are participants verified?",
    "Every participant is verified once, before their first study. In Nigeria their NIN is checked with NIMC, with a live selfie only if something doesn't match. Elsewhere they show an ID and take a live selfie. One person, one account."),
  qa("Studies", "How do I close a study early or add places?",
    "Open the study from Studies and use Close early or Add places. Closing early stops new people joining; people already taking part get 2 hours to finish and are paid for approved work. Unused money comes back to you."),
  qa("Payments", "How do I pay?",
    "By card on Flutterwave's secure page, or by invoice and bank transfer for universities and companies. You pay participant pay plus our fee before a study goes live."),
  qa("Payments", "What is the fee, and is there an academic rate?",
    "The fee is a percentage of participant pay, shown on the pricing page and at checkout. Verified universities, research institutes, non-profits and government teams pay the lower academic rate."),
  qa("Payments", "How do refunds and unused money work?",
    "Cancel a paid study before publishing it and everything comes back. When a study closes, unused participant pay comes back too. Card payments go back to the card; invoice payments and credit come back as joinStudy credit. Receipts and invoices are in Payments.",
    <>Cancel a paid study before publishing it and everything comes back. When a study closes, unused participant pay comes back too. Card payments go back to the card; invoice payments and credit come back as joinStudy credit. Receipts and invoices are in <Link className="ja-link" to={`${R}/wallet`}>Payments</Link>.</>),
  qa("Reviewing work", "How do I approve or decline work?",
    "Open To review. Approve good work; decline only with a clear reason (failed attention checks, no real effort, a wrong finish code). Work you don't decide on within 7 days is approved and paid automatically.",
    <>Open <Link className="ja-link" to={`${R}/survey-actions`}>To review</Link>. Approve good work; decline only with a clear reason (failed attention checks, no real effort, a wrong finish code). Work you don't decide on within 7 days is approved and paid automatically.</>),
  qa("Organisation verification", "How does organisation verification work?",
    "If you signed up with a university email we recognise, you're verified at once. Otherwise confirm a work email with a 6-digit code (university domains are verified at once; other organisations are checked by our team), or share a staff or student page that shows you. We check within 1 working day and email you the result. Verified organisations pay the academic fee.",
    <>If you signed up with a university email we recognise, you're verified at once. Otherwise, in <Link className="ja-link" to={`${R}/settings`}>Settings</Link>, confirm a work email with a 6-digit code (university domains are verified at once; other organisations are checked by our team), or share a staff or student page that shows you. We check within 1 working day and email you the result. Verified organisations pay the academic fee.</>),
  qa("Account", "How do I add my team?",
    "Open Team and invite people by email with a role: admin, researcher or viewer. They join your workspace and see its studies.",
    <>Open <Link className="ja-link" to={`${R}/workspace-team`}>Team</Link> and invite people by email with a role: admin, researcher or viewer. They join your workspace and see its studies.</>),
  qa("Account", "How do I close (delete) my account?",
    "Go to Settings, then Close your account. First close any live study (people already taking part get 2 hours to finish, and their work is reviewed and paid) and cancel any paid study you haven't published, for a refund. Closing then deletes your name, email and unpaid drafts, and nothing of yours stays live. Statements of finished studies are kept for 7 years for finance law, without your name.",
    <>Go to <Link className="ja-link" to={`${R}/settings`}>Settings</Link>, then <b>Close your account</b>. First close any live study (people already taking part get 2 hours to finish, and their work is reviewed and paid) and cancel any paid study you haven't published, for a refund. Closing then deletes your name, email and unpaid drafts, and nothing of yours stays live. Statements of finished studies are kept for 7 years for finance law, without your name.</>),
  qa("AI evaluation", "Can I run AI data and evaluation work?",
    "Yes, as a managed service: our team sets up and runs each project with you. Start from the AI evaluation pilot page and we reply within 1 working day.",
    <>Yes, as a managed service: our team sets up and runs each project with you. Start from the <Link className="ja-link" to="/ai-pilot">AI evaluation pilot</Link> page and we reply within 1 working day.</>),
];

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
