import type { SavedMethod } from "@/redux/api/moneyApi";

/** "GTBank ••6789", "M-Pesa ••0142" (Participant Stage 6). */
export function methodName(m: Pick<SavedMethod, "method" | "institution" | "last4"> | null) {
  if (!m) return "";
  const what = m.institution || (m.method === "bank" ? "Bank" : "Mobile money");
  return `${what} ••${m.last4}`;
}

/** "Friday 27 Nov, 8 pm UTC (9 pm in Lagos)": when the weekly payout goes out. */
export function payoutDay(iso: string | null | undefined) {
  if (!iso) return "the next payout";
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short", timeZone: "UTC" });
  const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
  return `${day}, ${hour(d.getUTCHours())} UTC (${hour((d.getUTCHours() + 1) % 24)} in Lagos)`;
}
