import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { analyticsOn, consent, identify, setConsent, syncRecording } from "@/lib/analytics";
import { storage } from "@/utils/storage";
import { STORAGE_KEYS } from "@/config/constants";

/**
 * On every page change: recordings on or off for this page, and (with consent) the signed-in account id.
 * Renders nothing.
 */
export function AnalyticsRoutes() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!analyticsOn()) return;
    syncRecording(pathname);
    const token = storage.get(STORAGE_KEYS.TOKEN);
    if (!token) return;
    try {
      const p = jwtDecode<{ id?: string; userType?: string }>(String(token).replace(/^Bearer\s+/i, ""));
      if (p.id) identify(p.id, { user_type: p.userType });
    } catch {
      /* not a token we can read */
    }
  }, [pathname]);
  return null;
}

/** The analytics choice, asked once (and again from "Privacy choices" in the footer). Not shown on admin pages. */
export function ConsentBanner() {
  const { pathname } = useLocation();
  const [choice, setChoice] = useState(consent());
  useEffect(() => {
    const again = () => setChoice(consent());
    window.addEventListener("js-consent", again);
    return () => window.removeEventListener("js-consent", again);
  }, []);
  if (!analyticsOn() || choice || pathname.startsWith("/admin")) return null;
  const pick = (c: "granted" | "denied") => {
    setConsent(c);
    setChoice(c);
  };
  return (
    <div role="region" aria-label="Privacy choice" style={WRAP}>
      <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: "#4b4664" }}>
        <b style={{ color: "#120e22" }}>Help us improve joinStudy?</b> With your OK we measure how pages are used and record screens to see where people get stuck. Typed details and text are
        hidden, and we never record identity or bank pages. <Link to="/privacy#analytics" style={{ color: "#120e22", textDecoration: "underline" }}>How we use it</Link>
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" onClick={() => pick("granted")} style={{ ...BTN, background: "#120e22", color: "#fff", borderColor: "#120e22" }}>Allow</button>
        <button type="button" onClick={() => pick("denied")} style={BTN}>No thanks</button>
      </div>
    </div>
  );
}

const WRAP = {
  position: "fixed",
  left: 16,
  right: 16,
  bottom: 16,
  zIndex: 60,
  maxWidth: 560,
  margin: "0 auto",
  display: "grid",
  gap: 12,
  padding: "16px 18px",
  borderRadius: 18,
  background: "#fff",
  border: "1px solid #ebe9f2",
  boxShadow: "0 20px 50px rgba(18,14,34,.18)",
  fontFamily: "inherit",
} as const;
const BTN = { height: 40, padding: "0 18px", borderRadius: 999, border: "1.5px solid #ebe9f2", background: "#fff", color: "#120e22", font: "inherit", fontWeight: 600, fontSize: 14.5, cursor: "pointer" } as const;
