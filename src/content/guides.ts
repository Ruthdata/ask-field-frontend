/**
 * The public guides (/guides/<slug>): what each is, for search engines, the sitemap and the guides index.
 * The words themselves are in src/pages/public/Guides.tsx. Update `updated` whenever a guide's facts change.
 */
export type Guide = { slug: string; title: string; short: string; description: string; audience: "participants" | "researchers"; updated: string; minutes: number };

export const GUIDES: Guide[] = [
  {
    slug: "is-joinstudy-legit",
    title: "Is joinStudy legit? How verification and payouts work",
    short: "How you're verified, how and when you're paid, and how to spot a fake study.",
    description: "Who runs joinStudy, how participants are verified with NIN or ID, how Friday payouts to Nigerian banks work, and the red flags that mean a study isn't real.",
    audience: "participants",
    updated: "2026-12-03",
    minutes: 5,
  },
  {
    slug: "recruit-participants-nigeria-ghana-kenya",
    title: "Recruiting research participants in Nigeria, Ghana and Kenya",
    short: "Targeting, screening, methods, pay and timing for studies in West and East Africa.",
    description: "A practical guide to recruiting verified research participants in Nigeria, Ghana and Kenya: who you can reach, how to target and screen, what to pay and how to run surveys, interviews and product tests.",
    audience: "researchers",
    updated: "2026-12-03",
    minutes: 7,
  },
  {
    slug: "ethics-review",
    title: "joinStudy for your ethics review: consent, data and pay",
    short: "What to tell your ethics board, with text you can paste into your application.",
    description: "How joinStudy handles consent, participant identity, data storage, anonymity and payment, with a description of the platform you can paste into an IRB or research ethics application.",
    audience: "researchers",
    updated: "2026-12-03",
    minutes: 6,
  },
  {
    slug: "fair-pay",
    title: "Fair pay for research participants in Africa",
    short: "Why our floor is what it is, how it compares with local minimum wages, and a pay calculator.",
    description: "How much to pay research participants in Nigeria, Ghana and Kenya: joinStudy's hourly floor and suggested rate, local minimum wages for comparison, and a calculator for your study.",
    audience: "researchers",
    updated: "2026-12-03",
    minutes: 5,
  },
  {
    slug: "online-recruitment-africa-fraud",
    title: "Recruiting online survey participants in Africa without fraud",
    short: "What goes wrong with social-media recruitment, what the research says fixes it, and how verified panels compare.",
    description: "Facebook and social-media ads are a common way to recruit survey participants in Nigeria, Ghana and Kenya, and fraud is common too. What published studies found, what fixed it, and how a verified participant panel compares.",
    audience: "researchers",
    updated: "2026-12-05",
    minutes: 6,
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);

/** The two walkthrough videos (public/videos). Upload the same files to the YouTube channel. */
export const VIDEOS = {
  participant: { src: "/videos/participant-walkthrough.mp4", poster: "/videos/participant-walkthrough.jpg", title: "Taking part in joinStudy: sign up, verify, take a study, get paid (57 seconds, no sound)", seconds: 57 },
  researcher: { src: "/videos/researcher-first-study.mp4", poster: "/videos/researcher-first-study.jpg", title: "Run your first study on joinStudy (62 seconds, no sound)", seconds: 62 },
};
