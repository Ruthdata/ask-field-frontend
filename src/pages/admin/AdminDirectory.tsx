import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { readProblem } from "@/lib/session";
import {
  useDirectoryOptionsQuery, useDirectoryQuery, useLazyExportDirectoryQuery,
  type ParticipantListRow, type PersonType, type ResearcherListRow,
} from "@/redux/api/adminApi";
import { Loading, Page, Status } from "./ui";
import { CHANNEL, IDENTITY, ORG, SELECT, TABLE, TD, TH, download, label, sinceText, day } from "./labels";

/**
 * Admin → Participants / Researchers: every account, with filters the team can combine, sorting, paging,
 * ticking people, emailing them (or everyone matching), and exporting to a spreadsheet.
 * The filters live in the address, so a view can be bookmarked or sent to a teammate.
 */
type Opt = [string, string];
const ANY: Opt = ["", "Any"];
const STATUS: Opt[] = [["", "Open accounts"], ["suspended", "Suspended"], ["closed", "Closed"], ["all", "All"]];
const YESNO: Opt[] = [ANY, ["yes", "Yes"], ["no", "No"]];
const ACTIVE: Opt[] = [ANY, ["a7", "Active in the last 7 days"], ["a30", "Active in the last 30 days"], ["a90", "Active in the last 90 days"], ["i30", "Inactive 30+ days"], ["i90", "Inactive 90+ days"]];
const SORT: Opt[] = [["joined", "Newest first"], ["joined-asc", "Oldest first"], ["active", "Recently active"], ["name", "Name"]];
const channels: Opt[] = [ANY, ...Object.entries(CHANNEL)];
const KEYS = ["q", "status", "country", "channel", "heardFrom", "emailConfirmed", "profileComplete", "news", "tag", "joinedFrom", "joinedTo", "activeWithin", "inactiveFor", "verification", "studies", "access", "studyId", "studyStatus", "orgCheck", "orgType", "published"];

export default function AdminDirectory() {
  const { type: raw } = useParams();
  const type = raw === "researchers" ? "researcher" : raw === "participants" ? "participant" : null;
  if (!type) return <Navigate to="/admin/people/participants" replace />;
  return <Directory key={type} type={type} />;
}

function Directory({ type }: { type: PersonType }) {
  const [sp, setSp] = useSearchParams();
  const navigate = useNavigate();
  const filters = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, sp.get(k) || ""]).filter(([, v]) => v)), [sp]);
  const page = Number(sp.get("page")) || 1;
  const sort = sp.get("sort") || "joined";
  const params = useMemo(() => ({ ...filters, page: String(page), sort, pageSize: "50" }), [filters, page, sort]);
  const { data, isFetching, error } = useDirectoryQuery({ type, params });
  const options = useDirectoryOptionsQuery().data?.data;
  const [runExport, exporting] = useLazyExportDirectoryQuery();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [problem, setProblem] = useState("");
  const [q, setQ] = useState(filters.q || "");

  const res = data?.data;
  const rows = res?.rows || [];
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set(k, v);
    else next.delete(k);
    next.delete("page");
    setSp(next, { replace: true });
    setPicked(new Set());
  };
  const setActive = (v: string) => {
    const next = new URLSearchParams(sp);
    next.delete("activeWithin");
    next.delete("inactiveFor");
    if (v) next.set(v[0] === "a" ? "activeWithin" : "inactiveFor", v.slice(1));
    next.delete("page");
    setSp(next, { replace: true });
  };
  const goTo = (n: number) => {
    const next = new URLSearchParams(sp);
    if (n > 1) next.set("page", String(n));
    else next.delete("page");
    setSp(next, { replace: true });
  };
  const activeValue = filters.activeWithin ? `a${filters.activeWithin}` : filters.inactiveFor ? `i${filters.inactiveFor}` : "";
  const clear = () => {
    setSp(new URLSearchParams(), { replace: true });
    setQ("");
    setPicked(new Set());
  };
  const filtered = Object.keys(filters).length > 0;
  const toggle = (id: string) => setPicked((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  });
  const allOnPage = rows.length > 0 && rows.every((r) => picked.has(r.id));
  const pickPage = () => setPicked((s) => {
    const n = new Set(s);
    rows.forEach((r) => (allOnPage ? n.delete(r.id) : n.add(r.id)));
    return n;
  });

  const exportCsv = async () => {
    setProblem("");
    try {
      const out = (await runExport({ type, params: { ...filters, sort } }).unwrap()).data;
      download(`joinstudy-${type}s-${new Date().toISOString().slice(0, 10)}.csv`, out.csv);
      if (out.capped) setProblem(`Only the first ${out.count.toLocaleString()} rows were exported. Narrow the filters for the rest.`);
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };
  const emailPicked = () => navigate("/admin/messages/new", { state: { audience: { type, ids: [...picked] }, description: `${picked.size} ${type}${picked.size === 1 ? "" : "s"} you ticked` } });
  const emailAll = () => navigate("/admin/messages/new", { state: { audience: { type, filters }, description: res?.description } });

  const o = type === "participant" ? options?.participant : options?.researcher;
  const pages = res ? Math.max(1, Math.ceil(res.total / res.pageSize)) : 1;

  return (
    <Page
      title={type === "participant" ? "Participants" : "Researchers"}
      lede={type === "participant" ? "Every participant. Filter, open anyone's full record, email them, or export the list." : "Every researcher and their organisation. Filter, open anyone's full record, email them, or export the list."}
    >
      <div className="ja-row" style={{ justifyContent: "flex-start", gap: 8 }}>
        <Link to="/admin/people/participants" className="jr-btn sm" aria-current={type === "participant" ? "page" : undefined} style={type === "participant" ? ON : undefined}>Participants</Link>
        <Link to="/admin/people/researchers" className="jr-btn sm" aria-current={type === "researcher" ? "page" : undefined} style={type === "researcher" ? ON : undefined}>Researchers</Link>
      </div>

      <section className="ja-card" style={{ gap: 12 }}>
        <form onSubmit={(e) => { e.preventDefault(); set("q", q.trim()); }} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input type="search" aria-label="Search" placeholder={type === "participant" ? "Name, email or account id" : "Name, email, organisation or account id"} value={q} onChange={(e) => setQ(e.target.value)} style={{ ...SELECT, flex: "1 1 260px", height: 40 }} />
          <button type="submit" className="jr-btn ink sm">Search</button>
          {filtered && <button type="button" className="jr-btn sm" onClick={clear}>Clear filters</button>}
        </form>
        <div style={FILTERS}>
          <Pick label="Accounts" value={filters.status || ""} options={STATUS} onChange={(v) => set("status", v)} />
          <Pick label="Country" value={filters.country || ""} options={[ANY, ...(o?.countries || []).map((c): Opt => [c, c])]} onChange={(v) => set("country", v)} />
          {type === "participant" ? (
            <>
              <Pick label="Identity" value={filters.verification || ""} options={[ANY, ...Object.entries(IDENTITY)]} onChange={(v) => set("verification", v)} />
              <Pick label="Studies finished" value={filters.studies || ""} options={[ANY, ["none", "None yet"], ["1+", "1 or more"], ["2+", "2 or more"], ["5+", "5 or more"]]} onChange={(v) => set("studies", v)} />
              <Pick label="Waitlist" value={filters.access || ""} options={[ANY, ["waiting", "On the waitlist"], ["active", "Not waiting"]]} onChange={(v) => set("access", v)} />
            </>
          ) : (
            <>
              <Pick label="Organisation check" value={filters.orgCheck || ""} options={[ANY, ...Object.entries(ORG)]} onChange={(v) => set("orgCheck", v)} />
              <Pick label="Organisation type" value={filters.orgType || ""} options={[ANY, ...((options?.researcher.orgTypes || []).map((c): Opt => [c, c]))]} onChange={(v) => set("orgType", v)} />
              <Pick label="Published a study" value={filters.published || ""} options={YESNO} onChange={(v) => set("published", v)} />
            </>
          )}
          <Pick label="Email confirmed" value={filters.emailConfirmed || ""} options={YESNO} onChange={(v) => set("emailConfirmed", v)} />
          <Pick label={type === "participant" ? "Profile done" : "Setup done"} value={filters.profileComplete || ""} options={YESNO} onChange={(v) => set("profileComplete", v)} />
          <Pick label="Activity" value={activeValue} options={ACTIVE} onChange={setActive} />
          <Pick label="Came via" value={filters.channel || ""} options={channels} onChange={(v) => set("channel", v)} />
          <Pick label="Said how they heard" value={filters.heardFrom || ""} options={[ANY, ["answered", "Yes"], ["not-answered", "No"]]} onChange={(v) => set("heardFrom", v)} />
          <Pick label="News emails" value={filters.news || ""} options={[ANY, ["yes", "Chose news"], ["no", "Didn't choose news"]]} onChange={(v) => set("news", v)} />
          <Pick label="Tag" value={filters.tag || ""} options={[ANY, ...((o?.tags || []).map((t): Opt => [t, t]))]} onChange={(v) => set("tag", v)} />
          <label style={FIELD}>
            <span>Joined from</span>
            <input type="date" value={filters.joinedFrom || ""} onChange={(e) => set("joinedFrom", e.target.value)} style={SELECT} />
          </label>
          <label style={FIELD}>
            <span>Joined to</span>
            <input type="date" value={filters.joinedTo || ""} onChange={(e) => set("joinedTo", e.target.value)} style={SELECT} />
          </label>
          <Pick label="Sort" value={sort} options={SORT} onChange={(v) => set("sort", v === "joined" ? "" : v)} />
        </div>
        {filters.studyId && (
          <div className="jr-alert" style={{ padding: "8px 12px" }}>
            <span>Showing people from one study{filters.studyStatus && filters.studyStatus !== "any" ? ` (${filters.studyStatus})` : ""}. <Link to={`/admin/study/${filters.studyId}`}>Open the study</Link></span>
          </div>
        )}
      </section>

      <div className="ja-row" style={{ gap: 10, flexWrap: "wrap" }}>
        <span className="ja-small" style={{ fontWeight: 600 }} data-testid="dir-total">
          {res ? `${res.total.toLocaleString()} ${res.total === 1 ? type : `${type}s`}` : " "}
          {res && filtered ? <span style={{ fontWeight: 400 }}> · {res.description}</span> : null}
        </span>
        <span style={{ display: "inline-flex", gap: 8, flexWrap: "wrap", marginLeft: "auto" }}>
          {picked.size > 0 && <button type="button" className="jr-btn ink sm" onClick={emailPicked}>Email {picked.size} ticked</button>}
          <button type="button" className="jr-btn sm" disabled={!res?.total} onClick={emailAll}>Email all {res ? res.total.toLocaleString() : ""}</button>
          <button type="button" className="jr-btn sm" disabled={!res?.total || exporting.isFetching} onClick={exportCsv}>{exporting.isFetching ? "Exporting…" : "Export CSV"}</button>
        </span>
      </div>
      {problem && <div className="jr-error" role="alert">{problem}</div>}

      <Loading isLoading={isFetching && !res} error={error}>
        <section className="ja-card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={TABLE}>
              <thead>
                <tr>
                  <th style={{ ...TH, width: 36 }}><input type="checkbox" aria-label="Tick everyone on this page" checked={allOnPage} onChange={pickPage} /></th>
                  <th style={TH}>Name</th>
                  {type === "participant" ? (
                    <>
                      <th style={TH}>Country</th><th style={TH}>Identity</th><th style={TH}>Studies</th><th style={TH}>Earned</th>
                    </>
                  ) : (
                    <>
                      <th style={TH}>Organisation</th><th style={TH}>Studies</th><th style={TH}>Paid in</th>
                    </>
                  )}
                  <th style={TH}>Joined</th><th style={TH}>Last active</th><th style={TH}>Came via</th><th style={TH}>Tags</th>
                </tr>
              </thead>
              <tbody style={{ opacity: isFetching ? 0.6 : 1 }}>
                {!rows.length && (
                  <tr><td style={TD} colSpan={10}><span className="ja-muted">No one matches these filters.</span></td></tr>
                )}
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td style={TD}><input type="checkbox" aria-label={`Tick ${r.name}`} checked={picked.has(r.id)} onChange={() => toggle(r.id)} /></td>
                    <td style={{ ...TD, minWidth: 200 }}>
                      <Link to={`/admin/people/${type}/${r.id}`} style={{ fontWeight: 600, color: "var(--ink)" }}>{r.name || "No name"}</Link>
                      {r.status !== "open" && <> <Status tone="bad">{r.status}</Status></>}
                      <div className="ja-small" style={{ wordBreak: "break-all" }}>{r.email}{!r.emailConfirmed && " · not confirmed"}</div>
                    </td>
                    {r.type === "participant" ? <ParticipantCells r={r} /> : <ResearcherCells r={r} />}
                    <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(r.joinedAt)}</td>
                    <td style={{ ...TD, whiteSpace: "nowrap" }}>{sinceText(r.lastActiveAt)}</td>
                    <td style={TD}>{label(CHANNEL, r.channel) || <span className="ja-muted">–</span>}</td>
                    <td style={TD}>{r.tags.map((t) => <span key={t} style={TAG}>{t}</span>)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        {pages > 1 && (
          <div className="ja-row" style={{ justifyContent: "center", gap: 10 }}>
            <button type="button" className="jr-btn sm" disabled={page <= 1} onClick={() => goTo(page - 1)}>Previous</button>
            <span className="ja-small">Page {page} of {pages}</span>
            <button type="button" className="jr-btn sm" disabled={page >= pages} onClick={() => goTo(page + 1)}>Next</button>
          </div>
        )}
      </Loading>
    </Page>
  );
}

function ParticipantCells({ r }: { r: ParticipantListRow }) {
  return (
    <>
      <td style={TD}>{r.country || <span className="ja-muted">–</span>}</td>
      <td style={{ ...TD, whiteSpace: "nowrap" }}>{r.verification === "verified" ? <Status tone="ok">Verified</Status> : label(IDENTITY, r.verification)}{r.waiting && <div className="ja-small">Waitlist</div>}</td>
      <td style={TD} className="ja-mono">{r.studiesFinished}</td>
      <td style={{ ...TD, whiteSpace: "nowrap" }} className="ja-mono">{r.earned || "–"}</td>
    </>
  );
}

function ResearcherCells({ r }: { r: ResearcherListRow }) {
  return (
    <>
      <td style={{ ...TD, minWidth: 180 }}>{r.organization || <span className="ja-muted">–</span>}<div className="ja-small">{r.orgCheck === "verified" ? "✓ Verified" : label(ORG, r.orgCheck)}</div></td>
      <td style={{ ...TD, whiteSpace: "nowrap" }} className="ja-mono">{r.studies.live} live · {r.studies.closed} closed · {r.studies.drafts} drafts</td>
      <td style={{ ...TD, whiteSpace: "nowrap" }} className="ja-mono">{r.paidIn || "–"}</td>
    </>
  );
}

function Pick({ label: l, value, options, onChange }: { label: string; value: string; options: Opt[]; onChange: (v: string) => void }) {
  return (
    <label style={FIELD}>
      <span>{l}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={SELECT}>
        {options.map(([v, t]) => <option key={v || "any"} value={v}>{t}</option>)}
      </select>
    </label>
  );
}

const ON = { background: "var(--night)", color: "#fff", borderColor: "var(--night)" } as const;
const FIELD = { display: "grid", gap: 4, fontSize: 12.5, fontWeight: 600, color: "#646080", minWidth: 0 } as const;
const FILTERS = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 170px), 1fr))", gap: 10 } as const;
export const TAG = { display: "inline-block", fontSize: 12, fontWeight: 600, background: "var(--line-2, #f1eff6)", borderRadius: 999, padding: "2px 9px", margin: "0 4px 4px 0", whiteSpace: "nowrap" } as const;
