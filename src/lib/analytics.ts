import type { PostHog } from "posthog-js";

/**
 * Product analytics (PostHog), in the browser. Off unless VITE_POSTHOG_KEY is set.
 *
 * Privacy, by design:
 * - Until someone chooses, analytics run anonymously in memory only: no cookies, no local storage, no recordings.
 * - "Allow": a stable anonymous id, session recordings (all typed values and all text masked), and the account id
 *   once signed in. Never names, emails, NINs or bank details.
 * - "No thanks": nothing is sent from this browser.
 * - Recordings never run on pages with identity, bank or account details, or in the admin dashboard.
 * - Addresses are cleaned before they're sent: only campaign tags (utm_*) and ref survive.
 * The milestones (signed up, verified, paid…) are recorded by the server either way (see the API's utils/analytics.ts).
 */
const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || "https://eu.i.posthog.com";
const CONSENT = "js-analytics-consent";
export type Consent = "granted" | "denied" | null;

export const analyticsOn = () => Boolean(KEY);
// PostHog's library loads in the background after the page, so it never slows the first load.
let posthog: PostHog | null = null;
let started = false;
const queue: [string, Record<string, unknown>][] = [];

export function consent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

/** Pages whose screens must never be recorded (identity, bank, account settings, messages, the admin dashboard). */
const PRIVATE = [/^\/participate\/verify/, /^\/setup\/verify/, /^\/dashboard\/participant\/earnings\/method/, /^\/dashboard\/[^/]+\/settings/, /^\/dashboard\/[^/]+\/messages/, /^\/admin/, /^\/auth\/(reset|change|recover)/];
export const isPrivatePage = (path: string) => PRIVATE.some((r) => r.test(path));

/** An address with only campaign tags kept (verify links carry tokens and emails). */
export function cleanUrl(raw?: unknown) {
  if (typeof raw !== "string" || !/^(https?:\/\/|\/)/i.test(raw)) return raw; // "$direct" and the like stay as they are
  try {
    const u = new URL(raw, window.location.origin);
    const keep = new URLSearchParams();
    u.searchParams.forEach((v, k) => {
      if (/^utm_|^ref$/.test(k)) keep.set(k, v);
    });
    u.search = keep.toString();
    u.hash = "";
    // Ids in addresses (studies, people) become :id, so pages group together.
    u.pathname = u.pathname.replace(/\/[a-f\d]{24}(?=\/|$)/gi, "/:id").replace(/\/[a-f0-9]{16,64}(?=\/|$)/gi, "/:token");
    return raw.startsWith("/") ? u.pathname + u.search : u.toString();
  } catch {
    return raw;
  }
}

/** Every address-like property (…_url, …referrer, …pathname, nested $set / $set_once) goes through cleanUrl. */
function cleanProps(p?: Record<string, unknown>) {
  if (!p) return;
  for (const [k, v] of Object.entries(p)) {
    if (v && typeof v === "object" && (k === "$set" || k === "$set_once")) cleanProps(v as Record<string, unknown>);
    else if (typeof v === "string" && /url|referrer|pathname|href/i.test(k)) p[k] = cleanUrl(v);
  }
}

export function initAnalytics() {
  if (!KEY || started || typeof window === "undefined") return;
  started = true;
  const load = () =>
    import("posthog-js").then(({ default: ph }) => {
      const c = consent();
      ph.init(KEY, {
        api_host: HOST,
        person_profiles: "identified_only",
        capture_pageview: "history_change",
        capture_pageleave: true,
        autocapture: true,
        respect_dnt: true,
        // Automated browser tests only (PostHog ignores bots by default). Never set this on the live site.
        opt_out_useragent_filter: import.meta.env.VITE_POSTHOG_ALLOW_BOTS === "true",
        persistence: c === "granted" ? "localStorage+cookie" : "memory",
        disable_session_recording: true, // started only with consent, on pages that may be recorded
        session_recording: { maskAllInputs: true, maskTextSelector: "*", blockSelector: "[data-private]" },
        // No feature flags are used, so no flag requests (they would carry person properties outside before_send).
        advanced_disable_flags: true,
        // PostHog's own clean-up of common personal parameters in addresses, on top of cleanProps below.
        mask_personal_data_properties: true,
        before_send: (e) => {
          if (!e) return e;
          if (window.location.pathname.startsWith("/admin")) return null;
          cleanProps(e.properties);
          cleanProps(e.$set as Record<string, unknown> | undefined);
          cleanProps(e.$set_once as Record<string, unknown> | undefined);
          return e;
        },
      });
      if (c === "denied") ph.opt_out_capturing();
      posthog = ph;
      for (const [event, props] of queue.splice(0)) ph.capture(event, props);
      syncRecording(window.location.pathname);
    }).catch(() => {
      /* blocked by an ad blocker or offline: the app works the same without it */
    });
  if (document.readyState === "complete") setTimeout(load, 0);
  else window.addEventListener("load", () => setTimeout(load, 0), { once: true });
}

export function setConsent(choice: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT, choice);
  } catch {
    /* private mode: asked again next visit */
  }
  if (!posthog) {
    window.dispatchEvent(new Event("js-consent"));
    return;
  }
  if (choice === "granted") {
    posthog.opt_in_capturing();
    posthog.set_config({ persistence: "localStorage+cookie" });
    syncRecording(window.location.pathname);
  } else {
    posthog.stopSessionRecording();
    posthog.opt_out_capturing();
  }
  window.dispatchEvent(new Event("js-consent"));
}

/** Recordings: only with consent, and never on private pages. Called on every page change. */
export function syncRecording(path: string) {
  if (!posthog) return;
  if (consent() === "granted" && !isPrivatePage(path)) posthog.startSessionRecording();
  else posthog.stopSessionRecording();
}

/** After sign-in: links this browser's events to the account id (only with consent). */
export function identify(id: string, props: Record<string, string | boolean | undefined>) {
  if (!posthog || consent() !== "granted" || !id) return;
  posthog.identify(id, Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined && v !== "")));
}

/** On sign-out: the next person on this device starts fresh. */
export function resetAnalytics() {
  posthog?.reset();
}

/** A named event from the browser (no personal data in `props`). */
export function track(event: string, props: Record<string, string | number | boolean | null | undefined> = {}) {
  if (!started || consent() === "denied") return;
  if (posthog) posthog.capture(event, props);
  else if (queue.length < 50) queue.push([event, props]);
}

/** "Privacy choices" in the footer reopens the banner. */
export function reopenConsent() {
  try {
    localStorage.removeItem(CONSENT);
  } catch {
    /* nothing stored */
  }
  window.dispatchEvent(new Event("js-consent"));
}
