import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { formatMoney } from "@/lib/study";
import { useAllStudiesQuery, useStudyQuery } from "@/redux/api/adminApi";
import { KV, Loading, Page, Status } from "./ui";
import { when } from "./format";
import { ORG, SELECT, STAGE, STUDY, TABLE, TAKE, TD, TH, day, label } from "./labels";

/** Admin → All studies: every study on joinStudy, searchable, each opening to its full picture. */
export function AdminAllStudies() {
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState(sp.get("q") || "");
  const page = Number(sp.get("page")) || 1;
  const params = useMemo(() => Object.fromEntries([...sp.entries()].filter(([, v]) => v)), [sp]);
  const { data, isFetching, error } = useAllStudiesQuery(params);
  const res = data?.data;
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    if (k !== "page") n.delete("page");
    setSp(n, { replace: true });
  };
  const pages = res ? Math.max(1, Math.ceil(res.total / res.pageSize)) : 1;
  return (
    <Page title="All studies" lede="Every study, live or not. Studies waiting for a decision are under Study reviews.">
      <section className="ja-card">
        <form onSubmit={(e) => { e.preventDefault(); set("q", q.trim()); }} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input type="search" aria-label="Search studies" placeholder="Study title, researcher, organisation or id" value={q} onChange={(e) => setQ(e.target.value)} style={{ ...SELECT, flex: "1 1 260px", height: 40 }} />
          <select aria-label="Status" value={sp.get("status") || ""} onChange={(e) => set("status", e.target.value)} style={SELECT}>
            <option value="">Any status</option><option value="published">Live</option><option value="paused">Paused</option><option value="draft">Draft</option><option value="closed">Closed</option>
          </select>
          <select aria-label="Stage" value={sp.get("stage") || ""} onChange={(e) => set("stage", e.target.value)} style={SELECT}>
            <option value="">Any stage</option>
            {Object.entries(STAGE).filter(([k]) => k !== "none").map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button type="submit" className="jr-btn ink sm">Search</button>
        </form>
      </section>
      <Loading isLoading={isFetching && !res} error={error}>
        <span className="ja-small" style={{ fontWeight: 600 }}>{res ? `${res.total.toLocaleString()} ${res.total === 1 ? "study" : "studies"}` : ""}</span>
        <section className="ja-card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={TABLE}>
              <thead><tr><th style={TH}>Study</th><th style={TH}>Researcher</th><th style={TH}>Status</th><th style={TH}>Finished / places</th><th style={TH}>Approved</th><th style={TH}>Created</th><th style={TH}>Went live</th></tr></thead>
              <tbody style={{ opacity: isFetching ? 0.6 : 1 }}>
                {!res?.rows.length && <tr><td style={TD} colSpan={7}><span className="ja-muted">No studies match.</span></td></tr>}
                {res?.rows.map((s) => (
                  <tr key={s.id}>
                    <td style={{ ...TD, minWidth: 200 }}><Link to={`/admin/study/${s.id}`} style={{ fontWeight: 600, color: "var(--ink)" }}>{s.title}</Link><div className="ja-small">{s.method}</div></td>
                    <td style={{ ...TD, minWidth: 160 }}>{s.researcher ? <Link to={`/admin/people/researcher/${s.researcher.id}`}>{s.researcher.name || s.researcher.email}</Link> : "–"}<div className="ja-small">{s.researcher?.organization || ""}</div></td>
                    <td style={TD}>{label(STUDY, s.status)}{label(STAGE, s.stage) ? <div className="ja-small">{label(STAGE, s.stage)}</div> : null}</td>
                    <td style={TD} className="ja-mono">{s.finished} / {s.places ?? "?"}</td>
                    <td style={TD} className="ja-mono">{s.approved}</td>
                    <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(s.createdAt)}</td>
                    <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(s.publishedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        {pages > 1 && (
          <div className="ja-row" style={{ justifyContent: "center", gap: 10 }}>
            <button type="button" className="jr-btn sm" disabled={page <= 1} onClick={() => set("page", page - 1 > 1 ? String(page - 1) : "")}>Previous</button>
            <span className="ja-small">Page {page} of {pages}</span>
            <button type="button" className="jr-btn sm" disabled={page >= pages} onClick={() => set("page", String(page + 1))}>Next</button>
          </div>
        )}
      </Loading>
    </Page>
  );
}

const GROUPS: [string, string][] = [["any", "Everyone who started"], ["finished", "Finished"], ["approved", "Approved"], ["declined", "Declined"], ["started", "Started, not finished"], ["left", "Left or ran out of time"]];

/** One study: the plan, the researcher, the money, and every participant, with "email these participants". */
export function AdminStudy() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, error } = useStudyQuery(id);
  const s = data?.data;
  const [group, setGroup] = useState("any");
  const emailParticipants = () =>
    navigate("/admin/messages/new", { state: { audience: { type: "participant", filters: { studyId: id, studyStatus: group } }, description: `Participants in "${s?.title}" (${GROUPS.find((g) => g[0] === group)?.[1].toLowerCase()})` } });
  const emailResearcher = () => s?.researcher && navigate("/admin/messages/new", { state: { audience: { type: "researcher", ids: [s.researcher.id] }, description: `${s.researcher.name} (${s.researcher.email})` } });

  return (
    <Page title={s?.title || "Study"} lede={<Link to="/admin/all-studies">← All studies</Link>}>
      <Loading isLoading={isLoading} error={error}>
        {s && (
          <>
            <section className="ja-card" style={{ gap: 10 }}>
              <div className="ja-row" style={{ gap: 8, flexWrap: "wrap" }}>
                <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <Status tone={s.status === "published" ? "ok" : undefined}>{label(STUDY, s.status)}</Status>
                  {label(STAGE, s.stage) && <span className="ja-small">{label(STAGE, s.stage)}</span>}
                </span>
                <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {s.researcher && <button type="button" className="jr-btn sm" onClick={emailResearcher}>Email the researcher</button>}
                  <Link className="jr-btn sm" to={`/admin/people/participants?studyId=${s.id}`}>See participants in the list</Link>
                </span>
              </div>
              {s.description && <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{s.description}</p>}
              <KV
                rows={[
                  ["Researcher", s.researcher ? <Link key="r" to={`/admin/people/researcher/${s.researcher.id}`}>{s.researcher.name} · {s.researcher.email}</Link> : null],
                  ["Organisation", s.researcher?.organization ? `${s.researcher.organization} (${label(ORG, s.researcher.orgCheck)})` : null],
                  ["Method", s.method],
                  ["Countries", s.audience.countries.join(", ") || null],
                  ["Ages", s.audience.ages],
                  ["Genders", s.audience.genders.join(", ") || null],
                  ["Places", s.places != null ? String(s.places) : null],
                  ["Pay per person", s.payPerPerson != null && s.currency ? formatMoney(s.payPerPerson, s.currency) : null],
                  ["Minutes", s.minutes != null ? String(s.minutes) : null],
                  ["Paid in", s.paidIn.length ? s.paidIn.map((m) => formatMoney(m.total, m.currency)).join(" + ") : "Nothing yet"],
                  ["Study link", s.link ? <a key="l" href={s.link} target="_blank" rel="noreferrer" style={{ wordBreak: "break-all" }}>{s.link}</a> : null],
                  ["Created", when(s.dates.created)],
                  ["Went live", s.dates.published ? when(s.dates.published) : null],
                  ["Closed", s.dates.closed ? `${when(s.dates.closed)}${s.dates.closedReason ? ` (${s.dates.closedReason})` : ""}` : null],
                  ["Help and reports", s.cases.length ? s.cases.map((c) => `${c.reference} (${c.status})`).join(", ") : null],
                ]}
              />
            </section>

            <section className="ja-card" style={{ gap: 10 }}>
              <h2 className="ja-h3">Participants ({s.participants.length})</h2>
              <span className="ja-small">{Object.entries(s.counts).map(([k, n]) => `${n} ${label(TAKE, k).toLowerCase()}`).join(" · ") || "Nobody yet."}</span>
              {s.participants.length > 0 && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <select aria-label="Which participants" value={group} onChange={(e) => setGroup(e.target.value)} style={SELECT}>
                    {GROUPS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  <button type="button" className="jr-btn ink sm" onClick={emailParticipants}>Email these participants</button>
                </div>
              )}
              {s.participants.length > 0 && (
                <div style={{ overflowX: "auto" }}>
                  <table style={TABLE}>
                    <thead><tr><th style={TH}>Code</th><th style={TH}>Participant</th><th style={TH}>Country</th><th style={TH}>What happened</th><th style={TH}>Started</th><th style={TH}>Finished</th><th style={TH}>Minutes</th></tr></thead>
                    <tbody>
                      {s.participants.map((p, i) => (
                        <tr key={i}>
                          <td style={TD} className="ja-mono">{p.code || ""}</td>
                          <td style={{ ...TD, minWidth: 180 }}><Link to={`/admin/people/participant/${p.id}`}>{p.name}</Link><div className="ja-small" style={{ wordBreak: "break-all" }}>{p.email || ""}</div></td>
                          <td style={TD}>{p.country || ""}</td>
                          <td style={TD}>{label(TAKE, p.status)}</td>
                          <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(p.startedAt)}</td>
                          <td style={{ ...TD, whiteSpace: "nowrap" }}>{day(p.submittedAt)}</td>
                          <td style={TD}>{p.minutes ?? ""}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </Loading>
    </Page>
  );
}
