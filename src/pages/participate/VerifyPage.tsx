import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CardPage } from "@components/auth/AuthShell";
import { formatMoney } from "@/lib/study";
import { readProblem } from "@/lib/session";
import {
  useCheckNinMutation,
  useConsentToVerificationMutation,
  useFinishTestVerificationMutation,
  useGetVerificationQuery,
  useRefreshVerificationMutation,
  useStartVerificationMutation,
  type Verification,
} from "@/redux/api/participantApi";

/**
 * Participant verification, once, before the first study.
 * Nigerians type their NIN right here; it's checked with NIMC at once (through Didit) and that's it. Only when
 * something looks off (the name or birth date only partly matches) do they also take a selfie on Didit.
 * Everyone else shows an ID and takes a selfie on Didit: intro and consent → Didit's page → back here → result.
 */
export default function VerifyPage() {
  const { data, isLoading, isError, refetch } = useGetVerificationQuery(undefined, { refetchOnMountOrArgChange: true });
  const [params, setParams] = useSearchParams();
  const [refresh] = useRefreshVerificationMutation();
  const back = params.get("back") === "1";
  const [returning, setReturning] = useState(back);
  const ran = useRef(false);

  // Back from Didit: ask the server for the result straight away (the webhook may still be on its way).
  useEffect(() => {
    if (!back || ran.current) return;
    ran.current = true;
    refresh()
      .unwrap()
      .catch(() => undefined)
      .finally(() => {
        setReturning(false);
        const next = new URLSearchParams(params);
        next.delete("back");
        setParams(next, { replace: true });
      });
  }, [back, params, setParams, refresh]);

  const v = data?.data;
  const home = <Link to="/dashboard/participant">Home</Link>;

  if (isLoading || returning) {
    return (
      <CardPage right={home}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }} role="status">
          <span className="spin" aria-hidden="true" />
          <span>{returning ? "Getting your result…" : "Loading…"}</span>
        </div>
      </CardPage>
    );
  }
  if (isError || !v) {
    return (
      <CardPage right={home}>
        <div className="alert warn" role="alert">
          <span>
            We couldn't load this page.{" "}
            <button type="button" className="linkbtn" onClick={() => refetch()}>
              Try again
            </button>
          </span>
        </div>
      </CardPage>
    );
  }
  return (
    <CardPage right={home}>
      <Steps v={v} />
    </CardPage>
  );
}

function Steps({ v }: { v: Verification }) {
  if (v.status === "verified") return <Done v={v} />;
  if (v.status === "duplicate") return <Duplicate />;
  if (v.status === "checking") return <Checking />;
  if (v.status === "review") return <Review />;
  if (v.status === "rejected") return <Rejected />;
  if (isNin(v) && v.nextStep === "nin") return <NinCheck v={v} />;
  return <Start v={v} />;
}

const isNin = (v: Verification) => v.method === "nin";

/* ---------- Nigeria: type the NIN, checked with NIMC at once ---------- */

function NinCheck({ v }: { v: Verification }) {
  const [agree, setAgree] = useState(v.consented);
  const [nin, setNin] = useState("");
  const [problem, setProblem] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [consent, consentState] = useConsentToVerificationMutation();
  const [check, checkState] = useCheckNinMutation();
  const q = v.qualifying;
  const digits = nin.replace(/\D/g, "");
  const busy = consentState.isLoading || checkState.isLoading;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProblem("");
    setNotFound(false);
    if (digits.length !== 11) return setProblem("Your NIN is 11 digits. Check it and try again.");
    try {
      if (!v.consented) await consent().unwrap();
      const r = (await check({ nin: digits }).unwrap()).data;
      if (r.result === "not_found") setNotFound(true);
      // Something looked off: straight on to the selfie (test mode stays here and shows the test buttons).
      if (r.result === "selfie_needed" && r.url) window.location.assign(r.url);
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };

  return (
    <>
      {q.count > 0 && (
        <div className="jp-qualify">
          <span className="n" aria-hidden="true">{q.count}</span>
          <span>
            <b>You qualify for {q.count === 1 ? "1 study" : `${q.count} studies`}</b>
            {q.maxPay > 0 && <>, paying {q.minPay === q.maxPay ? formatMoney(q.maxPay, q.currency) : `${formatMoney(q.minPay, q.currency)} to ${formatMoney(q.maxPay, q.currency)}`}</>}. Get verified to start.
          </span>
        </div>
      )}

      <div style={{ display: "grid", gap: 10 }}>
        <span className="label">Once · under a minute</span>
        <h1>Get verified, once</h1>
        <p className="lede">Type your NIN and we check it with NIMC straight away. No card, slip or selfie needed. You do this once and never again, and it's free.</p>
      </div>

      <form onSubmit={submit} noValidate style={{ display: "grid", gap: 14 }}>
        <div className="field">
          <label htmlFor="nin">Your NIN</label>
          <input
            id="nin"
            name="nin"
            inputMode="numeric"
            autoComplete="off"
            maxLength={14}
            placeholder="11 digits"
            value={nin}
            onChange={(e) => setNin(e.target.value.replace(/[^\d ]/g, ""))}
            aria-invalid={Boolean(problem) || notFound}
            aria-describedby="nin-hint"
            style={{ fontFamily: "var(--mono)", letterSpacing: ".08em" }}
          />
          <span id="nin-hint" className="hint">The National Identification Number on your NIN slip or the NIMC app. Dial *346# to see it.</span>
        </div>

        {notFound && (
          <div className="alert warn" role="alert">
            <span>
              NIMC couldn't match that NIN to your name. Check the number, and that your name on joinStudy is the one on your NIN.{" "}
              {v.triesLeft === 1 ? "You have 1 try left" : `You have ${v.triesLeft} tries left`}; after that a person on our team takes a look.
            </span>
          </div>
        )}
        {problem && (
          <div className="alert warn" role="alert">
            <span>{problem}</span>
          </div>
        )}

        <details className="jp-keep">
          <summary>What we keep, and what we don't</summary>
          <ul>
            <li><b>We keep:</b> that you're verified, the date, and the last 2 digits of your NIN.</li>
            <li><b>We don't keep:</b> your NIN or your NIMC record. Our verification partner, Didit, checks the NIN with NIMC under contract.</li>
            <li>Your NIN is stored scrambled, only so it can't be used on a second account.</li>
            <li>Researchers never see your name or NIN.</li>
          </ul>
        </details>

        {!v.consented && (
          <label className="check" style={{ color: "var(--ink)" }}>
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I agree that joinStudy's verification partner, Didit, can check my NIN with NIMC to confirm I'm a real person with one account.</span>
          </label>
        )}

        <button type="submit" className="btn btn-sun btn-block" disabled={!agree || busy || digits.length === 0} aria-busy={busy}>
          {busy ? "Checking with NIMC…" : "Check my NIN"}
        </button>
      </form>

      <p className="fine" style={{ textAlign: "center" }}>
        <Link to="/dashboard/participant">Not now</Link>
      </p>
    </>
  );
}

/* ---------- Intro, consent and the trip to Didit (ID elsewhere; for Nigerians, the selfie step) ---------- */

function Start({ v }: { v: Verification }) {
  const [agree, setAgree] = useState(v.consented);
  const [consent, consentState] = useConsentToVerificationMutation();
  const [start, startState] = useStartVerificationMutation();
  const [finishTest, testState] = useFinishTestVerificationMutation();
  const [refresh, refreshState] = useRefreshVerificationMutation();
  const [testOpen, setTestOpen] = useState(false);
  const [problem, setProblem] = useState("");
  const q = v.qualifying;
  const busy = consentState.isLoading || startState.isLoading;
  const tried = v.triesLeft < 3 && !isNin(v);

  const go = async () => {
    setProblem("");
    try {
      if (!v.consented) await consent().unwrap();
      const r = (await start().unwrap()).data;
      if (r.url) window.location.assign(r.url);
      else setTestOpen(true); // test mode: no Didit page
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  const pretend = async (outcome: "Approved" | "Declined" | "In Review") => {
    setProblem("");
    try {
      await finishTest({ outcome }).unwrap();
      setTestOpen(false);
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };

  return (
    <>
      {q.count > 0 && (
        <div className="jp-qualify">
          <span className="n" aria-hidden="true">{q.count}</span>
          <span>
            <b>You qualify for {q.count === 1 ? "1 study" : `${q.count} studies`}</b>
            {q.maxPay > 0 && <>, paying {q.minPay === q.maxPay ? formatMoney(q.maxPay, q.currency) : `${formatMoney(q.minPay, q.currency)} to ${formatMoney(q.maxPay, q.currency)}`}</>}. Get verified to start.
          </span>
        </div>
      )}

      {isNin(v) ? (
        <div style={{ display: "grid", gap: 10 }}>
          <span className="label">One more step · about 1 minute</span>
          <h1>A quick selfie</h1>
          <p className="lede">Your NIN was found, but not everything on it matched your account. A quick selfie, matched to your NIN photo, confirms it's really you. Then you're done for good.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          <span className="label">Once · about 3 minutes</span>
          <h1>Get verified, once</h1>
          <p className="lede">Researchers trust joinStudy because every answer comes from one real person. You do this once and never again. It's free for you.</p>
        </div>
      )}

      {tried && (
        <div className="alert warn" role="status">
          <span>
            The last check didn't go through. {v.triesLeft === 1 ? "You have 1 try left" : `You have ${v.triesLeft} tries left`}; after that a person on our team takes a look. Use good light, and make sure {isNin(v) ? "the NIN is typed exactly" : "the whole ID is in the picture"}.
          </span>
        </div>
      )}

      {!isNin(v) && (
        <ol className="jp-steps">
          <li>
            <span className="n" aria-hidden="true">1</span>
            <span style={{ display: "grid", gap: 3 }}>
              <b>{isNin(v) ? "Your NIN" : "Your ID"}</b>
              <span style={{ fontSize: 14, color: "var(--ink-2)" }}>
                {isNin(v)
                  ? "Type your 11-digit National Identification Number. It's checked with NIMC. No card or slip needed."
                  : "A photo of your passport, national ID card or driver's licence."}
              </span>
            </span>
          </li>
          <li>
            <span className="n" aria-hidden="true">2</span>
            <span style={{ display: "grid", gap: 3 }}>
              <b>A quick selfie</b>
              <span style={{ fontSize: 14, color: "var(--ink-2)" }}>
                Matched to the photo on your ID, so we know it's really you.
              </span>
            </span>
          </li>
        </ol>
      )}

      <details className="jp-keep" open>
        <summary>What we keep, and what we don't</summary>
        <ul>
          <li><b>We keep:</b> that you're verified, the date, and the last 2 digits of your {isNin(v) ? "NIN" : "ID number"}.</li>
          <li><b>We don't keep:</b> your {isNin(v) ? "NIN record" : "ID photo"} or your selfie. Our verification partner, Didit, checks them and holds them under contract.</li>
          <li>Your {isNin(v) ? "NIN" : "ID number"} is stored scrambled, only so it can't be used on a second account.</li>
          <li>Researchers never see your face, name or ID.</li>
        </ul>
      </details>

      {!v.consented && (
        <label className="check" style={{ color: "var(--ink)" }}>
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>
            I agree that joinStudy's verification partner, Didit, can check my {isNin(v) ? "NIN with NIMC" : "ID"} and my selfie to confirm I'm a real person with one account.
          </span>
        </label>
      )}

      {problem && (
        <div className="alert warn" role="alert">
          <span>{problem}</span>
        </div>
      )}

      {testOpen ? (
        <div className="alert" role="group" aria-label="Test mode" style={{ display: "grid", gap: 10 }}>
          <span><b>Test mode.</b> Didit isn't connected here, so no real check runs. Pick what Didit returns:</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-sun" disabled={testState.isLoading} onClick={() => pretend("Approved")}>Approved</button>
            <button type="button" className="btn btn-line" disabled={testState.isLoading} onClick={() => pretend("Declined")}>Declined</button>
            <button type="button" className="btn btn-line" disabled={testState.isLoading} onClick={() => pretend("In Review")}>In review</button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-sun btn-block" disabled={!agree || busy} aria-busy={busy} onClick={go}>
          {busy ? "Opening…" : isNin(v) ? "Take the selfie" : "Verify with my ID"}
        </button>
      )}

      {v.sessionOpen && !testOpen && (
        <button type="button" className="linkbtn" style={{ justifySelf: "center" }} disabled={refreshState.isLoading} onClick={() => refresh()}>
          {refreshState.isLoading ? "Checking…" : "I've finished on Didit: check my result"}
        </button>
      )}

      <p className="fine" style={{ textAlign: "center" }}>
        You'll go to Didit's secure page, then come straight back here.{" "}
        <Link to="/dashboard/participant">Not now</Link>
      </p>
    </>
  );
}

/* ---------- Results ---------- */

function Done({ v }: { v: Verification }) {
  const navigate = useNavigate();
  const n = v.qualifying.count;
  return (
    <>
      <div className="icon done" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#f0c93a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        <h1>You're verified</h1>
        <p className="lede">That's done for good. {isNin(v) ? "We kept only the result and the last 2 digits of your NIN." : "Your ID and selfie stay with our verification partner; we kept only the result."}</p>
      </div>
      <button type="button" className="btn btn-sun btn-block" onClick={() => navigate("/dashboard/participant")}>
        {n > 0 ? `See your ${n === 1 ? "study" : `${n} studies`}` : "See studies"}
      </button>
    </>
  );
}

/** Didit's reviewer is looking at it (usually minutes). The webhook brings the answer; this page checks too. */
function Checking() {
  const [refresh] = useRefreshVerificationMutation();
  useEffect(() => {
    const t = setInterval(() => refresh(), 15000);
    return () => clearInterval(t);
  }, [refresh]);
  return (
    <>
      <div style={{ display: "grid", gap: 10 }}>
        <h1>Checking your ID</h1>
        <p className="lede">This usually takes a few minutes. You can stay here, or go back home: we'll email you when it's done.</p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }} role="status">
        <span className="spin" aria-hidden="true" />
        <span>Checking…</span>
      </div>
      <Link className="btn btn-line btn-block" to="/dashboard/participant">Back to home</Link>
    </>
  );
}

function Review() {
  return (
    <>
      <div style={{ display: "grid", gap: 10 }}>
        <h1>A person will take a look</h1>
        <p className="lede">The automatic check wasn't sure, so someone on our team will check it within 24 hours. We'll email you either way.</p>
      </div>
      <Link className="btn btn-ink btn-block" to="/dashboard/participant">Back to home</Link>
    </>
  );
}

function Duplicate() {
  return (
    <>
      <div style={{ display: "grid", gap: 10 }}>
        <h1>You already have a joinStudy account</h1>
        <p className="lede">This ID is already on another account. Everyone can have one account, so please use that one. This account can't take studies.</p>
      </div>
      <Link className="btn btn-ink btn-block" to="/sign-in?intent=participant">Sign in to my other account</Link>
      <p className="fine">
        Don't have another account? Email <a href="mailto:hello@joinstudy.io">hello@joinstudy.io</a> and a person will look into it.
      </p>
    </>
  );
}

function Rejected() {
  return (
    <>
      <div style={{ display: "grid", gap: 10 }}>
        <h1>We couldn't verify this account</h1>
        <p className="lede">
          This account can't take studies. If you think that's a mistake, email <a href="mailto:hello@joinstudy.io">hello@joinstudy.io</a>.
        </p>
      </div>
      <Link className="btn btn-ink btn-block" to="/dashboard/participant">Back to home</Link>
    </>
  );
}
