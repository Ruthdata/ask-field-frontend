import { Fragment, useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Menu, X } from "lucide-react";
import { LogoMark } from "@components/marketing/Logo";
import { adminApi, adminSession, useMeQuery, useOverviewQuery, type Counts } from "@/redux/api/adminApi";
import "@/styles/app.css";
import "@/styles/run.css";

/** The admin dashboard shell: people and studies, the queues (each with how many are waiting), and the record. */
const NAV: { to: string; label: string; count?: keyof Counts; end?: boolean; group?: string }[] = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/metrics", label: "Metrics" },
  { to: "/admin/people/participants", label: "Participants", group: "People" },
  { to: "/admin/people/researchers", label: "Researchers" },
  { to: "/admin/all-studies", label: "All studies" },
  { to: "/admin/messages", label: "Messages" },
  { to: "/admin/organisations", label: "Organisations", count: "organisations", group: "To do" },
  { to: "/admin/participants", label: "Identity checks", count: "participantChecks", end: true },
  { to: "/admin/studies", label: "Study reviews", count: "studies" },
  { to: "/admin/cases", label: "Help and reports", count: "cases" },
  { to: "/admin/appeals", label: "Disputed decisions", count: "appeals" },
  { to: "/admin/payouts", label: "Payouts", count: "payouts" },
  { to: "/admin/clients", label: "Clients", group: "Settings" },
  { to: "/admin/activity", label: "Activity" },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const signedIn = Boolean(adminSession.get());
  const me = useMeQuery(undefined, { skip: !signedIn });
  const overview = useOverviewQuery(undefined, { skip: !signedIn, pollingInterval: 120000 });
  const counts = overview.data?.data.counts;

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  const signOut = () => {
    adminSession.clear();
    dispatch(adminApi.util.resetApiState());
    navigate("/admin/login", { replace: true });
  };
  // The session ended (8 hours) or the email was taken off the list: back to sign-in.
  const status = (me.error as { status?: number } | undefined)?.status;
  useEffect(() => {
    if (status === 401) signOut();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  if (!signedIn) return <Navigate to="/admin/login" replace />;
  return (
    <div className="ja">
      <div className={`ja-scrim${open ? " open" : ""}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside id="ja-side" className={`ja-side${open ? " open" : ""}`} aria-label="Admin menu">
        <Link to="/admin" className="ja-logo"><LogoMark className="h-6 w-6 flex-none" />Admin</Link>
        <nav aria-label="Queues" className="ja-navlist">
          {NAV.map((n) => (
            <Fragment key={n.to}>
            {n.group && <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "#8a86a3", padding: "14px 12px 4px" }}>{n.group}</div>}
            <NavLink to={n.to} end={n.end} className={({ isActive }) => `ja-nv${isActive ? " on" : ""}`}>
              {n.label}
              {n.count && counts && counts[n.count] > 0 ? (
                <span className="count" style={{ background: "var(--sun)", color: "var(--sun-ink)", borderRadius: 999, padding: "1px 8px" }}>
                  {counts[n.count]}
                  <span className="sr-only"> waiting</span>
                </span>
              ) : null}
            </NavLink>
            </Fragment>
          ))}
        </nav>
        <div className="ja-acct">
          <div className="who">
            <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
              <span className="name">{me.data?.data.email || " "}</span>
              <span className="org">joinStudy team</span>
            </div>
          </div>
          <div className="links">
            <Link to="/">joinstudy.io</Link>
            <button type="button" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </aside>
      <div className="ja-main">
        <header className="ja-top">
          <button type="button" className="ja-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="ja-side" onClick={() => setOpen((o) => !o)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link to="/admin" className="ja-logo"><LogoMark className="h-6 w-6 flex-none" />Admin</Link>
          <span />
        </header>
        <main className="ja-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
