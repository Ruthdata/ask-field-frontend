/**
 * Where a visitor first came from (first touch), kept in this browser and sent once, with their signup:
 * campaign tags (utm_*), which ad network if they clicked an ad, the site that sent them, and the page they landed on.
 * The API stores it on the new account (and keeps only the referring site's host). See the API's utils/attribution.ts.
 *
 * Nothing here leaves the browser except inside a signup request to joinStudy's own server.
 */
const KEY = "js-first-touch";
const CLICK_IDS = ["gclid", "fbclid", "ttclid", "li_fat_id", "msclkid"] as const;

export type Acquisition = {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
  referrer?: string;
  landingPath?: string;
  clickId?: (typeof CLICK_IDS)[number];
  firstSeenAt?: string;
};

const cut = (v: string | null, n: number) => (v ? v.slice(0, n) : undefined);

/** Called once when the app loads. Keeps the FIRST touch; a later visit with new campaign tags doesn't replace it. */
export function captureFirstTouch() {
  try {
    if (typeof window === "undefined" || localStorage.getItem(KEY)) return;
    const url = new URL(window.location.href);
    const q = url.searchParams;
    const keep = new URLSearchParams();
    q.forEach((v, k) => {
      if (/^utm_|^ref$/.test(k)) keep.set(k, v);
    });
    const ref = document.referrer && !new URL(document.referrer).hostname.endsWith(window.location.hostname) ? document.referrer : undefined;
    const touch: Acquisition = {
      source: cut(q.get("utm_source"), 100),
      medium: cut(q.get("utm_medium"), 100),
      campaign: cut(q.get("utm_campaign"), 150),
      term: cut(q.get("utm_term"), 150),
      content: cut(q.get("utm_content"), 150),
      referrer: ref ? ref.slice(0, 500) : undefined,
      landingPath: `${url.pathname}${keep.toString() ? `?${keep}` : ""}`.slice(0, 300),
      clickId: CLICK_IDS.find((k) => q.has(k)),
      firstSeenAt: new Date().toISOString(),
    };
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(touch).filter(([, v]) => v !== undefined))));
  } catch {
    /* storage unavailable: signup simply goes without it */
  }
}

export function firstTouch(): Acquisition | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Acquisition) : undefined;
  } catch {
    return undefined;
  }
}

/** Requests that create an account carry the first touch (added in one place: the API layer). */
export const SIGNUP_REQUEST = /\/(participants\/auth\/register|researchers\/auth\/register|participants\/auth\/google-auth|auth\/google)$/;

/** "How did you hear about joinStudy?" choices. Stored as written; keep old labels when changing these. */
export const HEARD_FROM_PARTICIPANT = [
  "A friend or family member",
  "WhatsApp",
  "Facebook",
  "Instagram",
  "TikTok",
  "X (Twitter)",
  "LinkedIn",
  "YouTube",
  "Google or another search engine",
  "ChatGPT or another AI assistant",
  "My school or university",
  "An event or poster",
  "Something else",
];
export const HEARD_FROM_RESEARCHER = [
  "A colleague or supervisor",
  "Google or another search engine",
  "ChatGPT or another AI assistant",
  "LinkedIn",
  "X (Twitter)",
  "Facebook or Instagram",
  "WhatsApp",
  "YouTube",
  "A conference or talk",
  "My university or research office",
  "An article or newsletter",
  "joinStudy contacted me",
  "Something else",
];
