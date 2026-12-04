/** Dates and shared styles for the admin pages. */
export const when = (d?: string | null) =>
  d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
export const ago = (d?: string | null) => {
  if (!d) return "";
  const h = Math.floor((Date.now() - new Date(d).getTime()) / 3600e3);
  return h < 1 ? "under an hour ago" : h < 48 ? `${h} h ago` : `${Math.floor(h / 24)} days ago`;
};

export const TEXTAREA = { width: "100%", boxSizing: "border-box", border: "1.5px solid var(--line)", borderRadius: 14, padding: "10px 14px", font: "inherit", fontSize: 15, color: "var(--ink)", background: "var(--paper)", resize: "vertical" } as const;
