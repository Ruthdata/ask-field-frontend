/** Plain-language labels shared by the admin people, study and email pages. */
export const CHANNEL: Record<string, string> = {
  referral: "Invited by a friend",
  paid: "Paid ads",
  search: "Search engine",
  ai: "AI assistant",
  social: "Social media",
  messaging: "WhatsApp or messaging",
  email: "Email",
  "other-site": "Another website",
  direct: "Typed the address",
  unknown: "Not recorded",
};
export const IDENTITY: Record<string, string> = { verified: "Verified", none: "Not started", checking: "In progress", review: "Waiting for us", rejected: "Refused", duplicate: "Duplicate" };
export const ORG: Record<string, string> = { none: "Not asked", pending: "Waiting for us", verified: "Verified", rejected: "Refused" };
export const TAKE: Record<string, string> = {
  "in-progress": "Started",
  submitted: "Finished, waiting for review",
  approved: "Approved",
  rejected: "Declined",
  "screened-out": "Screened out",
  "no-show": "Didn't show",
  left: "Left",
  "timed-out": "Ran out of time",
};
export const STUDY: Record<string, string> = { draft: "Draft", published: "Live", paused: "Paused", closed: "Closed" };
export const STAGE: Record<string, string> = { none: "", "awaiting-payment": "Waiting for payment", checking: "Being reviewed", "changes-needed": "Changes asked", ready: "Paid, not published yet", rejected: "Refused" };
export const label = (map: Record<string, string>, v?: string | null) => (v ? map[v] ?? v : "");
export const day = (d?: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");
export const sinceText = (d?: string | null) => {
  if (!d) return "Never";
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400e3);
  return days < 1 ? "Today" : days === 1 ? "Yesterday" : days < 60 ? `${days} days ago` : day(d);
};

/** Saves text as a file the browser downloads (CSV exports). */
export function download(name: string, text: string, type = "text/csv") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿", text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const TABLE = { width: "100%", borderCollapse: "collapse", fontSize: 14 } as const;
export const TH = { padding: "8px 10px", fontWeight: 600, textAlign: "left", color: "#646080", whiteSpace: "nowrap", borderBottom: "1px solid var(--line)" } as const;
export const TD = { padding: "9px 10px", borderBottom: "1px solid var(--line)", verticalAlign: "top" } as const;
export const SELECT = { height: 38, borderRadius: 10, border: "1.5px solid var(--line)", padding: "0 10px", font: "inherit", fontSize: 14, background: "var(--paper)", color: "var(--ink)", minWidth: 0 } as const;
