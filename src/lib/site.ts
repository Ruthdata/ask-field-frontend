import { getUserType, isAuthenticated } from "@/utils/auth";

export const SUPPORT_EMAIL = "hello@joinstudy.io";

/**
 * joinStudy's social accounts: shown in the site footer and listed for search engines (seo.ts, sameAs).
 * Change a link here and it changes everywhere. Facebook: swap in the page's own address once its username is set.
 */
export const SOCIAL = [
  { name: "LinkedIn", url: "https://www.linkedin.com/company/https-www.joinstudy.io-/" },
  { name: "Instagram", url: "https://www.instagram.com/joinstudy.io" },
  { name: "X", url: "https://x.com/JoinStudy1" },
  { name: "TikTok", url: "https://www.tiktok.com/@joinstudy.io" },
  { name: "Facebook", url: "https://www.facebook.com/share/19ugiUHpXy/" },
  { name: "YouTube", url: "https://www.youtube.com/@joinStudy" },
] as const;

export const ROUTES = {
  researcherSignup: "/auth/sign-up/researcher",
  participantSignup: "/participate",
  signIn: "/sign-in",
  start: "/start",
  foundingLabs: "/founding-labs",
  requestCountry: "/request-a-country",
  aiPilot: "/ai-pilot",
  terms: "/terms",
  participantTerms: "/terms#participants",
  privacy: "/privacy",
  help: "/help",
  guides: "/guides",
};

/**
 * Researcher sign-up link that remembers which button was clicked and, for the method cards,
 * which method, so the sign-up page can say "Starting with: Interviews".
 */
export const researcherSignup = (source: string, method?: string) =>
  `${ROUTES.researcherSignup}?${new URLSearchParams({ ...(method ? { method } : {}), source }).toString()}`;

/** Where a signed-in user's dashboard is, or null when nobody is signed in. */
export const dashboardPath = () => {
  if (!isAuthenticated()) return null;
  return getUserType() === "researcher" ? "/dashboard/researcher" : "/dashboard/participant";
};
