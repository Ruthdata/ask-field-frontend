import { useState } from "react";
import { apiSlice } from "@/redux/api/slices/appSlice";
import { useGetParticipantQuery, useGetResearcherQuery } from "@/redux/api/slices/userSlice";
import { HEARD_FROM_PARTICIPANT, HEARD_FROM_RESEARCHER } from "@/lib/attribution";
import { readProblem } from "@/lib/session";
import type { ApiSuccess } from "@/types/api.type";

/**
 * One quick question for people who signed up before signup asked it: "How did you first hear about joinStudy?"
 * Shown once on the home page until answered or dismissed. It tells us where our earliest signups came from.
 */
const heardApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    setHeardFrom: b.mutation<ApiSuccess<{ heardFrom: string }>, { who: "participant" | "researcher"; heardFrom: string }>({
      query: ({ who, heardFrom }) => ({ url: `/${who}s/me/heard-from`, method: "PUT", body: { heardFrom } }),
      invalidatesTags: ["Users"],
    }),
  }),
});

const DISMISSED = "js-heard-from-dismissed";
const dismissed = () => {
  try {
    return localStorage.getItem(DISMISSED) === "1";
  } catch {
    return false;
  }
};

export function HeardFromCard({ who, variant }: { who: "participant" | "researcher"; variant: "participant" | "dashboard" }) {
  const participant = useGetParticipantQuery(undefined, { skip: who !== "participant" });
  const researcher = useGetResearcherQuery(undefined, { skip: who !== "researcher" });
  const me = (who === "participant" ? participant.data?.data : researcher.data?.data) as { heardFrom?: string } | undefined;
  const [hidden, setHidden] = useState(dismissed());
  const [choice, setChoice] = useState("");
  const [problem, setProblem] = useState("");
  const [thanks, setThanks] = useState(false);
  const [save, { isLoading }] = heardApi.useSetHeardFromMutation();

  if (!me || (me.heardFrom && !thanks) || hidden) return null;
  const options = who === "participant" ? HEARD_FROM_PARTICIPANT : HEARD_FROM_RESEARCHER;
  const skip = () => {
    try {
      localStorage.setItem(DISMISSED, "1");
    } catch {
      /* shown again next time */
    }
    setHidden(true);
  };
  const send = async () => {
    setProblem("");
    if (!choice) return setProblem("Choose one.");
    try {
      await save({ who, heardFrom: choice }).unwrap();
      setThanks(true);
    } catch (err) {
      setProblem(readProblem(err).message);
    }
  };

  const dash = variant === "dashboard";
  return (
    <section aria-labelledby="hf-h" className={dash ? "ja-card" : "flex flex-col gap-2.5 rounded-[20px] border border-[#ebe9f2] bg-white p-[18px]"}>
      {thanks ? (
        <span role="status" style={{ fontWeight: 600 }}>Thank you! That helps us reach more people like you.</span>
      ) : (
        <>
          <h2 id="hf-h" className={dash ? "ja-h3" : "m-0 text-[17px] font-semibold"}>One quick question</h2>
          <label htmlFor="hf-select" className={dash ? "ja-small" : "text-[14.5px] text-[#4b4664]"}>How did you first hear about joinStudy?</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <select id="hf-select" value={choice} onChange={(e) => setChoice(e.target.value)} style={{ flex: "1 1 220px", height: 44, borderRadius: 12, border: "1.5px solid #ebe9f2", padding: "0 12px", font: "inherit", fontSize: 15, background: "#fff", color: "#120e22" }}>
              <option value="">Choose one</option>
              {options.map((o) => <option key={o}>{o}</option>)}
            </select>
            <button type="button" onClick={send} disabled={isLoading} style={{ height: 44, padding: "0 18px", borderRadius: 999, border: 0, background: "#120e22", color: "#fff", font: "inherit", fontWeight: 600, cursor: "pointer" }}>
              {isLoading ? "Saving…" : "Send"}
            </button>
            <button type="button" onClick={skip} style={{ height: 44, padding: "0 10px", border: 0, background: "none", color: "#646080", font: "inherit", cursor: "pointer" }}>Not now</button>
          </div>
          {problem && <span role="alert" style={{ color: "#9a3412", fontSize: 14 }}>{problem}</span>}
        </>
      )}
    </section>
  );
}
