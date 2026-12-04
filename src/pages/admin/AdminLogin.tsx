import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { CardPage } from "@components/auth/AuthShell";
import TextField from "@components/auth/TextField";
import { EMAIL_RE, readProblem } from "@/lib/session";
import { adminApi, adminSession, useAskCodeMutation, useVerifyCodeMutation } from "@/redux/api/adminApi";
import { useDispatch } from "react-redux";

/** Admin sign-in: an email on the team's list, then the 6-digit code we email to it. */
export default function AdminLogin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState("");
  const [problem, setProblem] = useState("");
  const [ask, asking] = useAskCodeMutation();
  const [verify, verifying] = useVerifyCodeMutation();
  if (adminSession.get()) return <Navigate to="/admin" replace />;

  const sendCode = async (e: FormEvent) => {
    e.preventDefault();
    setProblem("");
    if (!EMAIL_RE.test(email.trim())) return setProblem("Enter your email.");
    try {
      setSent((await ask({ email: email.trim() }).unwrap()).data.message);
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setProblem("");
    if (!/^\d{6}$/.test(code.trim())) return setProblem("Enter the 6-digit code.");
    try {
      const r = await verify({ email: email.trim(), code: code.trim() }).unwrap();
      adminSession.set(r.data.token);
      dispatch(adminApi.util.resetApiState());
      navigate("/admin", { replace: true });
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };

  return (
    <CardPage>
      <div style={{ display: "grid", gap: 10 }}>
        <span className="label">joinStudy team</span>
        <h1>Admin sign-in</h1>
        <p className="lede" style={{ fontSize: 16 }}>For the joinStudy team only. We email a code each time you sign in.</p>
      </div>
      {!sent ? (
        <form onSubmit={sendCode} noValidate style={{ display: "grid", gap: 14 }}>
          <TextField id="adm-email" label="Team email" type="email" value={email} onChange={setEmail} autoComplete="email" placeholder="you@joinstudy.io" />
          <button type="submit" className="btn btn-ink btn-block" disabled={asking.isLoading}>{asking.isLoading ? "Sending…" : "Email me a code"}</button>
        </form>
      ) : (
        <form onSubmit={signIn} noValidate style={{ display: "grid", gap: 14 }}>
          <div className="alert plain" role="status"><span>{sent}</span></div>
          <div className="field">
            <label htmlFor="adm-code">Code</label>
            <input id="adm-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          </div>
          <button type="submit" className="btn btn-ink btn-block" disabled={verifying.isLoading}>{verifying.isLoading ? "Checking…" : "Sign in"}</button>
          <button type="button" className="linkbtn" onClick={() => { setSent(""); setCode(""); }}>Use another email</button>
        </form>
      )}
      {problem && <div className="alert warn" role="alert"><span>{problem}</span></div>}
    </CardPage>
  );
}
