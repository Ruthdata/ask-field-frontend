import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { CardPage } from "@components/auth/AuthShell";
import TextField from "@components/auth/TextField";
import SetupHeader from "./SetupHeader";
import { useGetResearcherQuery } from "@/redux/api/slices/userSlice";
import { VERIFIABLE, useConfirmWorkEmailMutation, useGetPricingQuery, useSendWorkEmailCodeMutation, useSetAcademicRoleMutation, useSubmitStaffLinkMutation } from "@/redux/api/setupApi";
import { EMAIL_RE, readProblem } from "@/lib/session";

const GAP = 60;
const pct = (n?: number) => (typeof n === "number" ? `${Math.round(n * 1000) / 10}%` : "");

const Tick = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f0c93a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/**
 * Canvas 2.2: optional. A university email that fits the organisation is verified already; otherwise a work-email code
 * or a staff page. Students verify too, naming a supervisor at the same university (who we let know).
 */
export default function SetupVerify() {
  const { data, isLoading, isFetching } = useGetResearcherQuery();
  const me = data?.data;
  const pricing = useGetPricingQuery().data?.data;
  const [way, setWay] = useState<"email" | "link">("email");
  const [workEmail, setWorkEmail] = useState("");
  const [codeSentTo, setCodeSentTo] = useState("");
  const [code, setCode] = useState("");
  const [url, setUrl] = useState("");
  const [wait, setWait] = useState(0);
  const [error, setError] = useState("");
  const [send, { isLoading: sending }] = useSendWorkEmailCodeMutation();
  const [confirm, { isLoading: confirming }] = useConfirmWorkEmailMutation();
  const [submitLink, { isLoading: linking }] = useSubmitStaffLinkMutation();
  const [saveRole, { isLoading: savingRole }] = useSetAcademicRoleMutation();
  const [roleChoice, setRoleChoice] = useState<"staff" | "student" | null>(null);
  const [supName, setSupName] = useState("");
  const [supEmail, setSupEmail] = useState("");

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  // Wait for fresh data: the copy cached before setup was saved still says setup isn't done.
  if (isLoading || isFetching || !me) {
    return (
      <CardPage>
        <div role="status" style={{ display: "flex", gap: 12, alignItems: "center" }}><span className="spin" aria-hidden="true" />Loading…</div>
      </CardPage>
    );
  }
  if (!me.isCompleteProfile) return <Navigate to="/setup" replace />;
  if (!VERIFIABLE.includes(me.organizationType)) return <Navigate to="/dashboard/researcher" replace />;

  const status = me.institutionVerification?.status ?? "none";
  const academic = me.organizationType === "university" || me.organizationType === "institute";
  const savedRole = me.institutionVerification?.academicRole ?? (/student/i.test(me.role || "") ? "student" : "staff");
  const role = roleChoice ?? savedRole;
  // A student shows where they work only after naming a supervisor.
  const needsSupervisor = academic && role === "student" && !me.institutionVerification?.supervisorEmail;

  const pickRole = async (r: "staff" | "student") => {
    setRoleChoice(r);
    setError("");
    if (r === "staff" && savedRole !== "staff") {
      try {
        await saveRole({ academicRole: "staff" }).unwrap();
      } catch (err) {
        setError(readProblem(err).message);
      }
    }
  };
  const sendSupervisor = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!supName.trim()) return setError("Add your supervisor's name.");
    if (!EMAIL_RE.test(supEmail.trim())) return setError("Add your supervisor's university email.");
    try {
      await saveRole({ academicRole: "student", supervisorName: supName.trim(), supervisorEmail: supEmail.trim() }).unwrap();
    } catch (err) {
      setError(readProblem(err).message);
    }
  };

  const sendCode = async (e?: FormEvent) => {
    e?.preventDefault();
    setError("");
    if (!EMAIL_RE.test(workEmail.trim())) return setError("Enter your work email.");
    try {
      const res = await send({ email: workEmail.trim() }).unwrap();
      if (!res.data.alreadyVerified) {
        setCodeSentTo(res.data.email ?? workEmail.trim());
        setCode("");
        setWait(GAP);
      }
    } catch (err) {
      const p = readProblem(err);
      if (p.code === "too_soon") setWait(Number(p.data?.retryAfter) || GAP);
      setError(p.message);
    }
  };

  const confirmCode = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(code.trim())) return setError("Enter the 6-digit code.");
    try {
      await confirm({ code: code.trim() }).unwrap();
    } catch (err) {
      setError(readProblem(err).message);
    }
  };

  const sendLink = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^https?:\/\/\S+\.\S+/i.test(url.trim())) return setError("Enter the full link, starting with https://");
    try {
      await submitLink({ url: url.trim() }).unwrap();
    } catch (err) {
      setError(readProblem(err).message);
    }
  };

  const header = <SetupHeader name={`${me.firstName} ${me.lastName}`.trim()} email={me.email} />;
  const dashboard = (
    <Link className="btn btn-sun btn-block" to="/dashboard/researcher">Go to my dashboard</Link>
  );

  return (
    <CardPage right={header}>
      <div style={{ display: "grid", gap: 10 }}>
        <div className="bars" aria-hidden="true"><span className="on" /><span className="on" /><span className="on" /></div>
        <span className="label">Step 3 of 3 · optional</span>
        <h1>Verify your institution</h1>
      </div>

      <ul className="perks">
        <li><i><Tick /></i><span>A verified badge on your studies, so participants know the research is real.</span></li>
        <li>
          <i><Tick /></i>
          <span>
            The academic fee{pricing ? `: ${pct(pricing.academicFeeRate)} instead of ${pct(pricing.platformFeeRate)}` : ""}, added to what you pay participants.
          </span>
        </li>
      </ul>

      {status === "verified" && (
        <>
          <div className="done-box" role="status">
            <span className="tick"><Tick /></span>
            <div>
              <b>You're verified</b>
              <span>
                {me.institutionVerification?.method === "sign-in-email"
                  ? `${me.email} is a ${me.institutionVerification?.organization || "recognised university"} email, so there's nothing more to do.`
                  : "Thanks. Your badge and the academic fee are on."}
                {me.institutionVerification?.academicRole === "student" && me.institutionVerification?.supervisorEmail ? ` We've let ${me.institutionVerification.supervisorName || "your supervisor"} know.` : ""}
              </span>
            </div>
          </div>
          {dashboard}
        </>
      )}

      {status === "pending" && (
        <>
          <div className="alert plain" role="status">
            <b>Sent for review</b>
            <span>We'll check it and email you within 1 working day. You can build and launch studies in the meantime.</span>
          </div>
          {dashboard}
        </>
      )}

      {(status === "none" || status === "rejected") && (
        <>
          {status === "rejected" && (
            <div className="alert warn" role="alert">
              <span>We couldn't verify your last request{me.institutionVerification?.note ? `: ${me.institutionVerification.note}` : "."} Try another way.</span>
            </div>
          )}
          {academic && (
            <div style={{ display: "grid", gap: 10 }}>
              <span style={{ fontWeight: 600 }} id="vf-role">Are you staff or a student at {me.organizationName || "your institution"}?</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }} role="radiogroup" aria-labelledby="vf-role">
                <button type="button" role="radio" aria-checked={role === "staff"} className="opt-card" disabled={savingRole} onClick={() => pickRole("staff")}>
                  <b>Staff</b>
                  <span>Faculty, researchers, postdocs</span>
                </button>
                <button type="button" role="radio" aria-checked={role === "student"} className="opt-card" disabled={savingRole} onClick={() => pickRole("student")}>
                  <b>Student</b>
                  <span>With a supervisor</span>
                </button>
              </div>
              {role === "student" && (
                me.institutionVerification?.supervisorEmail ? (
                  <span style={{ fontSize: 14.5, color: "var(--mute)" }}>Supervisor: {me.institutionVerification.supervisorName} ({me.institutionVerification.supervisorEmail}). We'll let them know once you're verified.</span>
                ) : (
                  <form onSubmit={sendSupervisor} noValidate style={{ display: "grid", gap: 10 }}>
                    <span style={{ fontSize: 14.5, color: "var(--mute)" }}>Students get the academic fee too, with a supervisor at the same university. We'll email them to let them know.</span>
                    <TextField id="vf-sup-name" label="Supervisor's name" value={supName} onChange={setSupName} autoComplete="off" />
                    <TextField id="vf-sup-email" label="Supervisor's university email" type="email" value={supEmail} onChange={setSupEmail} autoComplete="off" placeholder="name@university.edu.ng" />
                    <button type="submit" className="btn btn-ink" disabled={savingRole}>{savingRole ? "Saving…" : "Save and continue"}</button>
                  </form>
                )
              )}
            </div>
          )}

          {!needsSupervisor && <>
          <p className="lede" style={{ fontSize: 16 }}>We couldn't tell from your sign-in email. Choose one way to show where you work:</p>

          <div style={{ display: "grid", gap: 10 }} role="radiogroup" aria-label="How to verify">
            <button type="button" role="radio" aria-checked={way === "email"} className="opt-card" onClick={() => { setWay("email"); setError(""); }}>
              <b>Confirm your work email</b>
              <span>We'll send a 6-digit code to your university or organisation address.</span>
            </button>
            {way === "email" &&
              (codeSentTo ? (
                <form className="inline-form" onSubmit={confirmCode} noValidate>
                  <div className="field">
                    <label htmlFor="vf-code">Code sent to {codeSentTo}</label>
                    <input id="vf-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} aria-invalid={!!error} />
                  </div>
                  <button type="submit" className="btn btn-ink" disabled={confirming}>{confirming ? "Checking…" : "Confirm"}</button>
                  <button type="button" className="linkbtn" style={{ fontSize: 14.5, flexBasis: "100%" }} onClick={() => sendCode()} disabled={wait > 0 || sending}>
                    {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
                  </button>
                </form>
              ) : (
                <form className="inline-form" onSubmit={sendCode} noValidate>
                  <TextField id="vf-email" label="Work email" type="email" value={workEmail} onChange={setWorkEmail} autoComplete="email" placeholder="you@institution.ac.ng" />
                  <button type="submit" className="btn btn-ink" disabled={sending || wait > 0}>{sending ? "Sending…" : wait > 0 ? `Wait ${wait}s` : "Send code"}</button>
                </form>
              ))}

            <button type="button" role="radio" aria-checked={way === "link"} className="opt-card" onClick={() => { setWay("link"); setError(""); }}>
              <b>Share a staff or student page</b>
              <span>A page on your institution's website that shows your name. We check it within 1 working day.</span>
            </button>
            {way === "link" && (
              <form className="inline-form" onSubmit={sendLink} noValidate>
                <TextField id="vf-link" label="Page link" value={url} onChange={setUrl} placeholder="https://" />
                <button type="submit" className="btn btn-ink" disabled={linking}>{linking ? "Sending…" : "Send for review"}</button>
              </form>
            )}
          </div>
          </>}

          {error && <div className="alert warn" role="alert"><span>{error}</span></div>}

          <div className="actions">
            <Link to="/dashboard/researcher" style={{ fontWeight: 600 }}>Skip for now</Link>
            <span style={{ fontSize: 14, color: "var(--mute)" }}>You can come back to this any time. Until then you pay the standard fee.</span>
          </div>
        </>
      )}
    </CardPage>
  );
}
