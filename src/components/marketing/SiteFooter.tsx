import { Link } from "react-router-dom";
import { LogoMark } from "./Logo";
import { ROUTES, SOCIAL, SUPPORT_EMAIL } from "@/lib/site";
import { analyticsOn, reopenConsent } from "@/lib/analytics";

export default function SiteFooter() {
  return (
    <div className="mk mk-foot">
      <footer>
        <div className="wrap">
          <Link className="logo" to="/">
            <LogoMark />
            joinStudy
          </Link>
          <nav aria-label="Footer">
            <a href="/#pricing">Pricing</a>
            <Link to={ROUTES.requestCountry}>Request a country</Link>
            <Link to={ROUTES.foundingLabs}>Founding labs</Link>
            <Link to={ROUTES.help}>Help</Link>
            <Link to={ROUTES.guides}>Guides</Link>
            <Link to={ROUTES.privacy}>Privacy</Link>
            <Link to={ROUTES.terms}>Terms</Link>
            {analyticsOn() && (
              <button type="button" onClick={reopenConsent} style={{ background: "none", border: 0, padding: 0, font: "inherit", color: "inherit", cursor: "pointer" }}>
                Privacy choices
              </button>
            )}
          </nav>
          <ul className="social" aria-label="joinStudy on social media">
            {SOCIAL.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer me" aria-label={`joinStudy on ${s.name} (opens in a new tab)`}>
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
          <a className="mail" href={`mailto:${SUPPORT_EMAIL}`}>
            {SUPPORT_EMAIL}
          </a>
          <span>© {new Date().getFullYear()} joinStudy Inc.</span>
        </div>
      </footer>
    </div>
  );
}
