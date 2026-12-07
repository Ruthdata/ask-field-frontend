import { useState } from "react";
import { usePeopleQuery, type Money, type Person } from "@/redux/api/adminApi";
import { formatMoney } from "@/lib/study";
import { KV, Loading, Page, Status } from "./ui";
import { ago, when } from "./format";

/**
 * People: find any participant or researcher and see their whole story: where they came from, how far they got,
 * what they've done and the money. For support questions, and for choosing who to interview.
 */
const CHANNEL: Record<string, string> = {
  referral: "Invited by a friend", paid: "Paid ads", search: "Search engine", ai: "AI assistant", social: "Social media",
  messaging: "WhatsApp or messaging", email: "Email", "other-site": "Another website", direct: "Typed the address or a bookmark", unknown: "Not recorded",
};
type Kind = "all" | "participant" | "researcher";
const money = (rows: Money) => (rows.length ? rows.map((r) => formatMoney(r.total, r.currency)).join(" + ") : "None");

export default function AdminPeople() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const [search, setSearch] = useState<{ q: string; type: Kind } | null>(null);
  const found = usePeopleQuery(search || { q: "" }, { skip: !search || search.q.length < 2 });
  const rows = found.data?.data || [];

  return (
    <Page title="People" lede="Find a participant or researcher by email, name, organisation or account id. See where they came from, how far they got, what they've done and the money.">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearch({ q: q.trim(), type: kind });
        }}
        style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}
      >
        <div className="jr-field" style={{ flex: "1 1 280px" }}>
          <label htmlFor="people-q">Email, name, organisation or account id</label>
          <input id="people-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="jr-field" style={{ flex: "0 1 200px" }}>
          <label htmlFor="people-kind">Who</label>
          <select id="people-kind" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
            <option value="all">Everyone</option>
            <option value="participant">Participants</option>
            <option value="researcher">Researchers</option>
          </select>
        </div>
        <button type="submit" className="jr-btn ink">Find</button>
      </form>
      {search && search.q.length < 2 && <p className="ja-muted">Type at least 2 characters.</p>}
      {search && search.q.length >= 2 && (
        <Loading isLoading={found.isFetching} error={found.error}>
          {!rows.length && <p className="ja-muted">No one matches.</p>}
          {rows.map((p) => <PersonCard key={`${p.type}-${p.id}`} p={p} />)}
        </Loading>
      )}
    </Page>
  );
}

function PersonCard({ p }: { p: Person }) {
  const a = p.acquisition;
  const came = a
    ? [CHANNEL[a.channel] || a.channel, a.source && `source ${a.source}`, a.campaign && `campaign ${a.campaign}`, a.referrer && `from ${a.referrer}`].filter(Boolean).join(" · ")
    : "Not recorded (signed up before tracking)";
  return (
    <section className="ja-card" data-testid="person-card">
      <div className="ja-row">
        <h2 className="ja-h3" style={{ margin: 0 }}>
          {p.name || "No name"} <span className="ja-small">· {p.type === "participant" ? "Participant" : "Researcher"}</span>
        </h2>
        {p.closed ? <Status tone="bad">Closed</Status> : p.type === "participant" ? <Status tone={p.verification === "verified" ? "ok" : undefined}>{p.verification}</Status> : <Status tone={p.organisationCheck === "verified" ? "ok" : undefined}>{`organisation ${p.organisationCheck}`}</Status>}
      </div>
      <KV
        rows={[
          ["Email", p.email],
          ["Account id", <code key="id">{p.id}</code>],
          ["Country", p.country],
          ["Joined", `${when(p.joinedAt)} (${p.signedUpWith === "google" ? "Google" : "email"})`],
          ["Last active", p.lastActiveAt ? ago(p.lastActiveAt) : "Not recorded"],
          ["Came from", came],
          ["First page", a?.landingPath || null],
          ["How they heard", p.heardFrom || "Not answered yet"],
          ["Invited by", p.invitedBy],
          ["People they invited", p.invited ? String(p.invited) : null],
          ...(p.type === "participant"
            ? ([
                ["Progress", [p.emailConfirmed ? "email confirmed" : "email not confirmed", p.profileComplete ? "profile done" : "profile not done", p.verifiedWith ? `verified with ${p.verifiedWith === "nin" ? "NIN" : "ID and selfie"}` : null].filter(Boolean).join(" · ")],
                ["Studies", `${p.studies.started} started · ${p.studies.finished} finished · ${p.studies.approved} approved · ${p.studies.declined} declined · ${p.studies.left} left · ${p.studies.screenedOut} screened out`],
                ["Earned (approved)", money(p.money.earned)],
                ["Paid out", money(p.money.paidOut)],
              ] as [string, string][])
            : ([
                ["Organisation", [p.organization, p.organizationType, p.academicRole].filter(Boolean).join(" · ") || null],
                ["Progress", [p.emailConfirmed ? "email confirmed" : "email not confirmed", p.profileComplete ? "setup done" : "setup not done"].join(" · ")],
                ["Studies", `${p.studies.drafts} drafts · ${p.studies.live} live · ${p.studies.closed} closed`],
                ["First live study", p.studies.firstPublishedAt ? when(p.studies.firstPublishedAt) : "Not yet"],
                ["Paid in", money(p.money.paidIn)],
              ] as [string, string][])),
        ]}
      />
    </section>
  );
}
