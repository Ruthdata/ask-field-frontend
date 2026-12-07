import { useMemo, useState } from "react";
import { useMetricsQuery, type Count, type Metrics, type Money, type Step } from "@/redux/api/adminApi";
import { CampaignLinks } from "./CampaignLinks";
import { formatMoney } from "@/lib/study";
import { Loading, Page } from "./ui";

/**
 * Metrics: joinStudy's numbers from its own records. Signups and where they come from, how far people get, who the
 * participants are, activity and money. Funnels follow the people who signed up in the chosen period.
 */
const CHANNEL: Record<string, string> = {
  referral: "Invited by a friend",
  paid: "Paid ads",
  search: "Search engines",
  ai: "AI assistants (ChatGPT, Perplexity…)",
  social: "Social media",
  messaging: "WhatsApp and messaging",
  email: "Email",
  "other-site": "Other websites",
  direct: "Typed the address or a bookmark",
  unknown: "Not recorded",
};
const VERIFY: Record<string, string> = { verified: "Verified", none: "Not started", phone: "Not started", checking: "In progress", review: "Waiting for a person", rejected: "Refused", duplicate: "Duplicate account" };
const BEFORE = "Not recorded (before tracking)";
const label = (map: Record<string, string>, k: string | null, none = BEFORE) => (k == null ? none : map[k] || k);

const iso = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => iso(new Date(Date.now() - n * 86400e3));
const tomorrow = () => daysAgo(-1);
type Preset = "all" | "7" | "30" | "90" | "month" | "custom";

function rangeFor(p: Preset, from: string, to: string): { from?: string; to?: string } {
  if (p === "all") return {};
  if (p === "month") {
    const n = new Date();
    return { from: iso(new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), 1))), to: tomorrow() };
  }
  if (p === "custom") return { from: from || undefined, to: to ? iso(new Date(new Date(`${to}T00:00:00Z`).getTime() + 86400e3)) : undefined };
  return { from: daysAgo(Number(p)), to: tomorrow() };
}

export default function AdminMetrics() {
  const [preset, setPreset] = useState<Preset>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const range = useMemo(() => rangeFor(preset, from, to), [preset, from, to]);
  const { data, isFetching, error } = useMetricsQuery(range);
  const m = data?.data;

  return (
    <Page title="Metrics" lede="joinStudy's numbers, from its own records. Funnels follow the people who signed up in the period you choose, to every step they've reached since.">
      <div className="ja-row" style={{ justifyContent: "flex-start", gap: 8 }}>
        {(["all", "7", "30", "90", "month", "custom"] as Preset[]).map((p) => (
          <button key={p} type="button" className="jr-btn sm" aria-pressed={preset === p} style={preset === p ? { background: "var(--night)", color: "#fff", borderColor: "var(--night)" } : undefined} onClick={() => setPreset(p)}>
            {{ all: "All time", "7": "Last 7 days", "30": "Last 30 days", "90": "Last 90 days", month: "This month", custom: "Choose dates" }[p]}
          </button>
        ))}
        {preset === "custom" && (
          <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
            <input type="date" aria-label="From" value={from} onChange={(e) => setFrom(e.target.value)} style={DATE} />
            <span className="ja-small">to</span>
            <input type="date" aria-label="To" value={to} onChange={(e) => setTo(e.target.value)} style={DATE} />
          </span>
        )}
        {m && (
          <span style={{ marginLeft: "auto", display: "inline-flex", gap: 8 }}>
            <button type="button" className="jr-btn sm" onClick={() => copySummary(m)}>Copy summary</button>
            <button type="button" className="jr-btn sm" onClick={() => downloadCsv(m)}>Download CSV</button>
          </span>
        )}
      </div>
      <Loading isLoading={isFetching && !m} error={error}>
        {m && <Body m={m} />}
      </Loading>
    </Page>
  );
}

function Body({ m }: { m: Metrics }) {
  const pf = m.funnels.participants;
  const verified = pf.find((s) => s.label === "Verified identity");
  return (
    <>
      <div className="jr-stats">
        <Stat v={m.signups.participants} l="Participant signups" n="in this period" />
        <Stat v={m.signups.researchers} l="Researcher signups" n="in this period" />
        <Stat v={`${verified?.ofStart ?? 0}%`} l="Verified" n="of those participants" />
        <Stat v={m.activity.activeUsers.participants.month} l="Active participants" n="used joinStudy in the last 30 days" />
        <Stat v={m.activity.studiesPublished} l="Studies published" n="in this period" />
        <Stat v={money(m.money.paidIn)} l="Paid in by researchers" n="in this period" />
      </div>

      <section className="ja-card">
        <h2 className="ja-h3">Signups per week</h2>
        <WeeklyChart p={m.signups.weekly.participants} r={m.signups.weekly.researchers} />
        <span className="ja-small">All time: {m.totals.participants.toLocaleString()} participants ({m.totals.verifiedParticipants.toLocaleString()} verified) and {m.totals.researchers.toLocaleString()} researchers with open accounts.</span>
        <Monthly rows={m.signups.monthly} />
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 16 }}>
        <section className="ja-card"><h2 className="ja-h3">Participant journey</h2><Funnel steps={pf} /></section>
        <section className="ja-card"><h2 className="ja-h3">Researcher journey</h2><Funnel steps={m.funnels.researchers} /></section>
      </div>

      <section className="ja-card">
        <h2 className="ja-h3">Where signups come from</h2>
        <p className="ja-small">
          {m.acquisition.trackingSince
            ? `Recorded for signups since ${new Date(m.acquisition.trackingSince).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. Earlier signups show as "Not recorded"; the "How did you hear about joinStudy?" question on their home page fills this in.`
            : 'Not recorded yet: it starts with the next signup. Earlier signups are asked "How did you hear about joinStudy?" on their home page.'}
        </p>
        <div style={GRID}>
          <Breakdown title="Participants, by channel" rows={m.acquisition.channels.participants} map={CHANNEL} />
          <Breakdown title="Researchers, by channel" rows={m.acquisition.channels.researchers} map={CHANNEL} />
          <Breakdown title="Participants: how they heard" rows={m.acquisition.heardFrom.participants} map={{}} empty="No answer yet" none="Not answered yet" />
          <Breakdown title="Researchers: how they heard" rows={m.acquisition.heardFrom.researchers} map={{}} empty="No answer yet" none="Not answered yet" />
          <Breakdown title="Campaign sources (utm_source)" rows={[...m.acquisition.sources.participants, ...m.acquisition.sources.researchers]} map={{}} />
          <Breakdown title="Campaigns: participants" rows={m.acquisition.campaigns.participants} map={{}} empty="No campaign links used yet" />
          <Breakdown title="Campaigns: researchers" rows={m.acquisition.campaigns.researchers} map={{}} empty="No campaign links used yet" />
          <Breakdown title="Websites that sent participants" rows={m.acquisition.referrers} map={{}} />
          <Breakdown title="Websites that sent researchers" rows={m.acquisition.researcherReferrers} map={{}} />
          <Breakdown title="First page participants landed on" rows={m.acquisition.landingPages} map={{}} />
          <Breakdown title="First page researchers landed on" rows={m.acquisition.researcherLandingPages} map={{}} />
        </div>
        <p className="ja-small" style={{ margin: 0 }}>
          <b>Refer a friend</b> (recorded for every account, including older ones): {m.acquisition.referrals.participants.toLocaleString()} participants and {m.acquisition.referrals.researchers.toLocaleString()} researchers in this period joined through someone's link, invited by {m.acquisition.referrals.referrers.toLocaleString()} {m.acquisition.referrals.referrers === 1 ? "person" : "people"}.
        </p>
      </section>

      <Engagement m={m} />

      <CampaignLinks />

      <section className="ja-card">
        <h2 className="ja-h3">Who the participants are</h2>
        <div style={GRID}>
          <Breakdown title="Country" none="Not given" rows={m.participants.countries} map={{}} />
          <Breakdown title="Identity check" none="Not given" rows={m.participants.verification} map={VERIFY} />
          <Breakdown title="Verified with" none="Not given" rows={m.participants.verificationMethods} map={{ nin: "NIN (NIMC)", document: "ID and selfie" }} />
          <Breakdown title="Age" none="Not given" rows={m.participants.ages} map={{}} empty="No profiles yet" />
          <Breakdown title="Gender" none="Not given" rows={m.participants.genders} map={{ female: "Female", male: "Male" }} />
        </div>
      </section>

      <section className="ja-card">
        <h2 className="ja-h3">Activity and money in this period</h2>
        <div className="jr-stats">
          <Stat v={m.activity.studiesCreated} l="Studies created" />
          <Stat v={m.activity.takesStarted} l="Studies started" n="by participants" />
          <Stat v={m.activity.takesFinished} l="Studies finished" />
          <Stat v={m.activity.takesApproved} l="Submissions approved" />
          <Stat v={money(m.money.participantPay)} l="Participant pay approved" />
          <Stat v={money(m.money.fees)} l="joinStudy fees earned" />
          <Stat v={money(m.money.payoutsSent)} l="Payouts sent" />
          <Stat v={`${m.activity.activeResearchers30d}`} l="Researchers working on studies" n="last 30 days" />
        </div>
        <span className="ja-small">Product analytics (pages, clicks, recordings of where people get stuck) are in PostHog, if it's set up.</span>
      </section>
    </>
  );
}

const num = (v: number | null, unit: string) => (v == null ? "–" : `${v.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${unit}`);
const share = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "–");

/** Coming back and speed: what investors ask after "how many signups?". From the records, so it covers everyone. */
function Engagement({ m }: { m: Metrics }) {
  const e = m.engagement;
  const a = m.activity.activeUsers;
  return (
    <section className="ja-card">
      <h2 className="ja-h3">Coming back, and how fast</h2>
      <p className="ja-small" style={{ marginTop: 0 }}>Repeat use and time to first study follow the people who signed up in this period. Study and submission figures cover this period. Active users are always the last day, 7 days and 30 days.</p>
      <b style={{ fontSize: 14.5 }}>Participants</b>
      <div className="jr-stats">
        <Stat v={e.participants.atLeastOnce} l="Finished a study" n={`${share(e.participants.atLeastOnce, e.participants.ofSignups)} of signups`} />
        <Stat v={e.participants.twiceOrMore} l="Finished 2 or more" n={`${share(e.participants.twiceOrMore, e.participants.atLeastOnce)} of those who finished one`} />
        <Stat v={e.participants.fiveOrMore} l="Finished 5 or more" />
        <Stat v={num(e.participants.firstStudy.medianDays, "days")} l="Signup to first study" n="median" />
        <Stat v={`${a.participants.day} / ${a.participants.week} / ${a.participants.month}`} l="Active participants" n="last day / 7 days / 30 days" />
      </div>
      <b style={{ fontSize: 14.5 }}>Researchers</b>
      <div className="jr-stats">
        <Stat v={e.researchers.published.atLeastOnce} l="Published a study" n={`${share(e.researchers.published.atLeastOnce, e.researchers.ofSignups)} of signups`} />
        <Stat v={e.researchers.published.twiceOrMore} l="Published 2 or more" n={`${share(e.researchers.published.twiceOrMore, e.researchers.published.atLeastOnce)} came back`} />
        <Stat v={e.researchers.paid.twiceOrMore} l="Paid 2 or more times" />
        <Stat v={num(e.researchers.firstPublished.medianDays, "days")} l="Signup to first live study" n="median" />
        <Stat v={`${a.researchers.day} / ${a.researchers.week} / ${a.researchers.month}`} l="Active researchers" n="last day / 7 days / 30 days" />
      </div>
      <b style={{ fontSize: 14.5 }}>Studies and submissions</b>
      <div className="jr-stats">
        <Stat v={num(e.studies.medianHoursToFill, "hours")} l="Time to fill a study" n={`median, ${e.studies.filledInPeriod} filled`} />
        <Stat v={num(e.takes.medianMinutes, "min")} l="Time to finish" n="median per submission" />
        <Stat v={`${e.takes.approvalRate}%`} l="Approved" n="of decided submissions" />
        <Stat v={`${e.takes.screenedOutRate}%`} l="Screened out" n={`of ${e.takes.total.toLocaleString()} attempts`} />
        <Stat v={`${e.takes.droppedRate}%`} l="Left or ran out of time" n="after the screener" />
      </div>
    </section>
  );
}

/** Month by month: signups, the change on the month before, and the running total. */
function Monthly({ rows }: { rows: Metrics["signups"]["monthly"] }) {
  if (rows.length < 2) return null;
  const shown = rows.slice(-12).reverse();
  return (
    <details>
      <summary className="ja-small" style={{ cursor: "pointer", fontWeight: 600 }}>Month by month</summary>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, marginTop: 8 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "#646080" }}>
              <th style={TH}>Month</th><th style={TH}>Participants</th><th style={TH}>Change</th><th style={TH}>Researchers</th><th style={TH}>Running total</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.month} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={TD}>{new Date(`${r.month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</td>
                <td style={TD} className="ja-mono">{r.participants.toLocaleString()}</td>
                <td style={TD} className="ja-mono">{r.participantsChange == null ? "–" : `${r.participantsChange > 0 ? "+" : ""}${r.participantsChange}%`}</td>
                <td style={TD} className="ja-mono">{r.researchers.toLocaleString()}</td>
                <td style={TD} className="ja-mono">{r.participantsTotal.toLocaleString()} / {r.researchersTotal.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <span className="ja-small">Running total counts signups in the period chosen above (participants / researchers), including accounts closed since.</span>
    </details>
  );
}

const TH = { padding: "6px 8px", fontWeight: 600 } as const;
const TD = { padding: "6px 8px" } as const;

const money = (rows: Money) => (rows.length ? rows.map((r) => formatMoney(r.total, r.currency)).join(" + ") : formatMoney(0, "USD"));

function Stat({ v, l, n }: { v: string | number; l: string; n?: string }) {
  return (
    <div className="jr-stat">
      <span className="v">{typeof v === "number" ? v.toLocaleString() : v}</span>
      <span className="l">{l}</span>
      {n && <span className="n">{n}</span>}
    </div>
  );
}

function Funnel({ steps }: { steps: Step[] }) {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
      {steps.map((s, i) => (
        <li key={s.label} style={{ display: "grid", gap: 4 }}>
          <div className="ja-row" style={{ gap: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 14.5 }}>{s.label}</span>
            <span className="ja-mono">{s.count.toLocaleString()} · {s.ofStart}%{i > 0 ? ` · ${s.ofPrevious}% of the step before` : ""}</span>
          </div>
          <div style={{ height: 12, borderRadius: 999, background: "var(--line-2, #f1eff6)", overflow: "hidden" }} aria-hidden="true">
            <div style={{ width: `${Math.max(s.ofStart, s.count ? 1 : 0)}%`, height: "100%", background: i === 0 ? "var(--night)" : "var(--sun)" }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Breakdown({ title, rows, map, empty = "Nothing yet", none = BEFORE }: { title: string; rows: Count[]; map: Record<string, string>; empty?: string; none?: string }) {
  const merged = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(label(map, r.key, none), (m.get(label(map, r.key, none)) || 0) + r.count);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [rows, map, none]);
  const total = merged.reduce((a, [, n]) => a + n, 0);
  return (
    <div style={{ display: "grid", gap: 6, alignContent: "start" }}>
      <b style={{ fontSize: 14.5 }}>{title}</b>
      {!merged.length && <span className="ja-small">{empty}</span>}
      {merged.map(([k, n]) => (
        <div key={k} style={{ display: "grid", gap: 3 }}>
          <div className="ja-row" style={{ gap: 8, fontSize: 14 }}>
            <span>{k}</span>
            <span className="ja-mono">{n.toLocaleString()} · {total ? Math.round((n / total) * 100) : 0}%</span>
          </div>
          <div style={{ height: 6, borderRadius: 999, background: "var(--line-2, #f1eff6)" }} aria-hidden="true">
            <div style={{ width: `${total ? (n / total) * 100 : 0}%`, height: "100%", borderRadius: 999, background: k === none ? "#d4d0e2" : "var(--night)" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Weekly signups: participants and researchers side by side, the last 26 weeks shown. */
function WeeklyChart({ p, r }: { p: { week: string; count: number }[]; r: { week: string; count: number }[] }) {
  const weeks = [...new Set([...p, ...r].map((x) => x.week))].sort().slice(-26);
  if (!weeks.length) return <span className="ja-small">No signups in this period.</span>;
  const pm = new Map(p.map((x) => [x.week, x.count]));
  const rm = new Map(r.map((x) => [x.week, x.count]));
  const max = Math.max(1, ...weeks.map((w) => Math.max(pm.get(w) || 0, rm.get(w) || 0)));
  const W = 760;
  const H = 220;
  const pad = { l: 36, r: 8, t: 10, b: 34 };
  const slot = (W - pad.l - pad.r) / weeks.length;
  const bw = Math.max(3, Math.min(14, slot / 2 - 2));
  const y = (n: number) => pad.t + (H - pad.t - pad.b) * (1 - n / max);
  const ticks = [0, Math.ceil(max / 2), max];
  return (
    <figure style={{ margin: 0, display: "grid", gap: 8 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Signups per week" style={{ width: "100%", height: "auto", maxHeight: 260 }}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#ebe9f2" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#646080">{t}</text>
          </g>
        ))}
        {weeks.map((w, i) => {
          const x = pad.l + i * slot + slot / 2;
          const pv = pm.get(w) || 0;
          const rv = rm.get(w) || 0;
          return (
            <g key={w}>
              <rect x={x - bw - 1} y={y(pv)} width={bw} height={H - pad.b - y(pv)} rx="2" fill="#120e22"><title>{`Week of ${w}: ${pv} participants`}</title></rect>
              <rect x={x + 1} y={y(rv)} width={bw} height={H - pad.b - y(rv)} rx="2" fill="#f0c93a"><title>{`Week of ${w}: ${rv} researchers`}</title></rect>
              {(i % Math.ceil(weeks.length / 8) === 0 || i === weeks.length - 1) && (
                <text x={x} y={H - pad.b + 16} textAnchor="middle" fontSize="11" fill="#646080">{new Date(`${w}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="ja-small" style={{ display: "flex", gap: 16 }}>
        <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: "#120e22", marginRight: 6 }} />Participants</span>
        <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: "#f0c93a", marginRight: 6 }} />Researchers</span>
        <span>Weeks start on Monday.</span>
      </figcaption>
    </figure>
  );
}

function periodText(m: Metrics) {
  const f = m.range.from ? new Date(m.range.from).toLocaleDateString("en-GB") : "the start";
  const t = m.range.to ? new Date(new Date(m.range.to).getTime() - 86400e3).toLocaleDateString("en-GB") : "today";
  return `${f} to ${t}`;
}

function copySummary(m: Metrics) {
  const pf = m.funnels.participants;
  const rf = m.funnels.researchers;
  const step = (f: Step[], l: string) => f.find((s) => s.label === l);
  const topChannel = [...m.acquisition.channels.participants].filter((c) => c.key && c.key !== "unknown").sort((a, b) => b.count - a.count)[0];
  const lines = [
    `joinStudy, ${periodText(m)}`,
    `- ${m.signups.participants} participant and ${m.signups.researchers} researcher signups`,
    `- ${step(pf, "Verified identity")?.ofStart ?? 0}% of new participants verified their identity; ${step(pf, "Finished a study")?.count ?? 0} finished a study`,
    `- ${step(rf, "Published a study")?.count ?? 0} of ${m.signups.researchers} new researchers published a study`,
    `- ${m.activity.studiesPublished} studies published, ${m.activity.takesApproved} submissions approved`,
    `- Paid in: ${money(m.money.paidIn)}; fees earned: ${money(m.money.fees)}; payouts sent: ${money(m.money.payoutsSent)}`,
    `- Repeat use: ${m.engagement.participants.twiceOrMore} participants finished 2+ studies; ${m.engagement.researchers.published.twiceOrMore} researchers published 2+ studies`,
    m.engagement.researchers.firstPublished.medianDays != null ? `- Median time from researcher signup to a live study: ${m.engagement.researchers.firstPublished.medianDays} days` : "",
    m.engagement.studies.medianHoursToFill != null ? `- Median time to fill a study: ${m.engagement.studies.medianHoursToFill} hours` : "",
    `- Active in the last 30 days: ${m.activity.activeUsers.participants.month} participants, ${m.activity.activeUsers.researchers.month} researchers`,
    `- All time: ${m.totals.participants} participants (${m.totals.verifiedParticipants} verified), ${m.totals.researchers} researchers`,
    topChannel ? `- Biggest recorded signup channel: ${CHANNEL[topChannel.key!] || topChannel.key} (${topChannel.count})` : "",
  ].filter(Boolean);
  void navigator.clipboard?.writeText(lines.join("\n"));
}

function downloadCsv(m: Metrics) {
  const rows: (string | number)[][] = [["section", "item", "value", "share or note"]];
  rows.push(["period", "from", m.range.from || "all time", ""], ["period", "to (exclusive)", m.range.to || "", ""]);
  rows.push(["totals", "participants", m.totals.participants, ""], ["totals", "verified participants", m.totals.verifiedParticipants, ""], ["totals", "researchers", m.totals.researchers, ""]);
  m.funnels.participants.forEach((s) => rows.push(["participant funnel", s.label, s.count, `${s.ofStart}%`]));
  m.funnels.researchers.forEach((s) => rows.push(["researcher funnel", s.label, s.count, `${s.ofStart}%`]));
  m.signups.monthly.forEach((r) => rows.push(["monthly signups", r.month, `${r.participants} participants / ${r.researchers} researchers`, r.participantsChange == null ? "" : `${r.participantsChange}% participants vs month before`]));
  m.signups.weekly.participants.forEach((w) => rows.push(["weekly participant signups", w.week, w.count, ""]));
  m.signups.weekly.researchers.forEach((w) => rows.push(["weekly researcher signups", w.week, w.count, ""]));
  const add = (section: string, list: Count[], map: Record<string, string> = {}) => list.forEach((c) => rows.push([section, label(map, c.key), c.count, ""]));
  add("participant channels", m.acquisition.channels.participants, CHANNEL);
  add("researcher channels", m.acquisition.channels.researchers, CHANNEL);
  add("participants heard from", m.acquisition.heardFrom.participants);
  add("researchers heard from", m.acquisition.heardFrom.researchers);
  add("referring websites", m.acquisition.referrers);
  add("countries", m.participants.countries);
  add("identity check", m.participants.verification, VERIFY);
  add("researcher referring websites", m.acquisition.researcherReferrers);
  add("participant campaigns", m.acquisition.campaigns.participants);
  add("researcher campaigns", m.acquisition.campaigns.researchers);
  Object.entries(m.acquisition.referrals).forEach(([k, v]) => rows.push(["refer a friend", k, v, ""]));
  const flat = (section: string, o: Record<string, unknown>, prefix = "") =>
    Object.entries(o).forEach(([k, v]) => (v && typeof v === "object" ? flat(section, v as Record<string, unknown>, `${prefix}${k} `) : rows.push([section, `${prefix}${k}`, v == null ? "" : (v as string | number), ""])));
  flat("coming back and speed", m.engagement);
  Object.entries(m.activity).forEach(([k, v]) => rows.push(["activity", k, typeof v === "object" ? JSON.stringify(v) : v, ""]));
  Object.entries(m.money).forEach(([k, v]) => rows.push(["money", k, money(v), ""]));
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `joinstudy-metrics-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

const DATE = { height: 36, borderRadius: 10, border: "1.5px solid var(--line)", padding: "0 10px", font: "inherit", fontSize: 14 } as const;
const GRID = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 22 } as const;
