import { useState } from "react";
import { Link } from "react-router-dom";
import { usePeopleQuery } from "@/redux/api/adminApi";
import { CHANNEL, label } from "./labels";

/** Find anyone fast: type an email, name, organisation or account id and jump to their page. */
export function QuickFind() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const found = usePeopleQuery({ q: search }, { skip: search.length < 2 });
  const rows = found.data?.data || [];
  return (
    <section className="ja-card" style={{ gap: 10 }}>
      <form onSubmit={(e) => { e.preventDefault(); setSearch(q.trim()); }} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div className="jr-field" style={{ flex: "1 1 280px" }}>
          <label htmlFor="quick">Find a participant or researcher</label>
          <input id="quick" type="search" placeholder="Email, name, organisation or account id" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button type="submit" className="jr-btn ink">Find</button>
      </form>
      {search.length >= 2 && !found.isFetching && !rows.length && <span className="ja-muted">No one matches.</span>}
      {rows.length > 0 && (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
          {rows.map((p) => (
            <li key={`${p.type}-${p.id}`}>
              <Link to={`/admin/people/${p.type}/${p.id}`} style={{ fontWeight: 600, color: "var(--ink)" }}>{p.name || "No name"}</Link>
              <span className="ja-small"> · {p.type === "participant" ? "Participant" : "Researcher"} · {p.email}{p.acquisition ? ` · ${label(CHANNEL, p.acquisition.channel)}` : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
