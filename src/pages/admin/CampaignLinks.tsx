import { useMemo, useState } from "react";

/**
 * Campaign links: the link to post, so the signup is counted under the right channel.
 * Apps like WhatsApp, Instagram and TikTok often hide where a visitor came from, so an untagged link
 * shows up as "Typed the address or a bookmark". A tagged link never does.
 */
const PLACES: { key: string; label: string; source: string; medium: string }[] = [
  { key: "whatsapp", label: "WhatsApp (groups, status, chats)", source: "whatsapp", medium: "messaging" },
  { key: "telegram", label: "Telegram", source: "telegram", medium: "messaging" },
  { key: "linkedin", label: "LinkedIn", source: "linkedin", medium: "social" },
  { key: "facebook", label: "Facebook", source: "facebook", medium: "social" },
  { key: "instagram", label: "Instagram", source: "instagram", medium: "social" },
  { key: "x", label: "X (Twitter)", source: "x", medium: "social" },
  { key: "tiktok", label: "TikTok", source: "tiktok", medium: "social" },
  { key: "youtube", label: "YouTube (video description)", source: "youtube", medium: "social" },
  { key: "email", label: "Email or newsletter", source: "newsletter", medium: "email" },
  { key: "partner", label: "University, partner or another website", source: "partner", medium: "referral" },
  { key: "event", label: "Event, flyer or QR code", source: "event", medium: "offline" },
  { key: "ads", label: "Paid ads", source: "ads", medium: "cpc" },
];

const PAGES: { path: string; label: string }[] = [
  { path: "/participate", label: "Participants: sign up page" },
  { path: "/start", label: "Researchers: start a study" },
  { path: "/", label: "Home page" },
  { path: "/help/participants", label: "Help for participants" },
  { path: "/help/researchers", label: "Help for researchers" },
  { path: "/founding-labs", label: "Founding labs" },
];

const slug = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export function campaignLink(base: string, path: string, place: { source: string; medium: string }, campaign: string, detail: string) {
  const url = new URL(path, base);
  url.searchParams.set("utm_source", place.source);
  url.searchParams.set("utm_medium", place.medium);
  if (slug(campaign)) url.searchParams.set("utm_campaign", slug(campaign));
  if (slug(detail)) url.searchParams.set("utm_content", slug(detail));
  return url.toString();
}

export function CampaignLinks() {
  const [place, setPlace] = useState(PLACES[0].key);
  const [page, setPage] = useState(PAGES[0].path);
  const [campaign, setCampaign] = useState("");
  const [detail, setDetail] = useState("");
  const [copied, setCopied] = useState(false);
  const p = PLACES.find((x) => x.key === place) || PLACES[0];
  const link = useMemo(() => campaignLink("https://joinstudy.io", page, p, campaign, detail), [page, p, campaign, detail]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the link is on screen to copy by hand */
    }
  };

  return (
    <section className="ja-card">
      <h2 className="ja-h3">Campaign links</h2>
      <p className="ja-small" style={{ marginTop: 0 }}>
        Use one of these links whenever you post joinStudy somewhere. WhatsApp, Instagram and TikTok often hide where visitors came from, so an untagged link shows up as "Typed the address or a bookmark". A tagged link is always counted under the right channel and campaign, above and in PostHog.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 12 }}>
        <div className="jr-field">
          <label htmlFor="cl-place">Where you'll post it</label>
          <select id="cl-place" value={place} onChange={(e) => setPlace(e.target.value)}>
            {PLACES.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
          </select>
        </div>
        <div className="jr-field">
          <label htmlFor="cl-page">Page it opens</label>
          <select id="cl-page" value={page} onChange={(e) => setPage(e.target.value)}>
            {PAGES.map((x) => <option key={x.path} value={x.path}>{x.label}</option>)}
          </select>
        </div>
        <div className="jr-field">
          <label htmlFor="cl-campaign">Campaign name</label>
          <input id="cl-campaign" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="december-push" />
        </div>
        <div className="jr-field">
          <label htmlFor="cl-detail">Which post or group (optional)</label>
          <input id="cl-detail" value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="unilag-postgrad-group" />
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <code data-testid="campaign-link" style={{ flex: "1 1 320px", wordBreak: "break-all", background: "var(--line-2, #f1eff6)", borderRadius: 10, padding: "10px 12px", fontSize: 13.5 }}>{link}</code>
        <button type="button" className="jr-btn ink sm" onClick={copy}>{copied ? "Copied" : "Copy link"}</button>
      </div>
      <span className="ja-small">Use the same campaign name everywhere for one push, and a different "which post or group" for each place, to see which group brought the most people.</span>
    </section>
  );
}
