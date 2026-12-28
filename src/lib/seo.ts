import { SOCIAL } from "./site";
import { PARTICIPANT_HELP, RESEARCHER_HELP, plainText, type HelpGroup } from "@/content/help";
import { GUIDES } from "@/content/guides";
export type RobotsDirective =
  | "index, follow"
  | "noindex, follow"
  | "noindex, nofollow";

export type SeoConfig = {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  robots?: RobotsDirective;
  image?: string;
  type?: "website" | "article";
  jsonLd?: Record<string, unknown>;
};

const siteUrlFromEnv = import.meta.env.VITE_FRONTEND_URL;

// The one public address: https://joinstudy.io (www.joinstudy.io redirects to it, see vercel.json).
// Set VITE_FRONTEND_URL to the same, so search engines and shared links see one site.
export const SITE_URL = (siteUrlFromEnv || "https://joinstudy.io").replace(
  /\/+$/,
  "",
);
export const SITE_NAME = "joinStudy";
export const DEFAULT_IMAGE = "/og-image-1200x630.png";
export const DEFAULT_DESCRIPTION =
  "Recruit verified research participants in Nigeria, Ghana and Kenya for surveys, interviews, focus groups and product tests, or take part in paid studies and get paid every Friday.";

const defaultKeywords = [
  "joinStudy",
  "recruit research participants Nigeria",
  "survey participants Ghana Kenya",
  "Prolific alternative Africa",
  "research participant recruitment",
  "paid research studies",
  "survey participants",
  "academic research participants",
  "product testing participants",
  "AI data studies",
  "Global South research",
];

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    legalName: "Joinstudy Inc.",
    url: SITE_URL,
    logo: absoluteUrl("/icon-512.png"),
    email: "hello@joinstudy.io",
    description: "joinStudy is a research participant recruitment platform for Nigeria, Ghana and Kenya. Its only website is joinstudy.io.",
    address: { "@type": "PostalAddress", addressLocality: "Ottawa", addressRegion: "ON", addressCountry: "CA" },
    areaServed: ["Nigeria", "Ghana", "Kenya"],
    sameAs: SOCIAL.map((s) => s.url),
  };
}

/** What joinStudy offers, for search engines and AI tools deciding which platforms fit a researcher's question. */
function serviceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Verified research participant recruitment in Nigeria, Ghana and Kenya",
    serviceType: "Research participant recruitment",
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["Nigeria", "Ghana", "Kenya"],
    audience: { "@type": "Audience", audienceType: "Academic, non-profit, government and company researchers" },
    description:
      "Recruit identity-verified adults for online surveys, interviews, focus groups and product tests. Target by country, state, age, gender, language, education and work; screen with your own questions; pay fairly with an hourly floor; review and approve each submission.",
    url: SITE_URL,
  };
}

function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
    },
  };
}

export const defaultSeo: SeoConfig = {
  title: "joinStudy | Verified Research Participants in Nigeria, Ghana and Kenya",
  description: DEFAULT_DESCRIPTION,
  path: "/",
  keywords: defaultKeywords,
  robots: "index, follow",
  image: DEFAULT_IMAGE,
  type: "website",
  jsonLd: {
    "@context": "https://schema.org",
    "@graph": [organizationJsonLd(), websiteJsonLd(), serviceJsonLd()],
  },
};

export const routeSeo: Record<string, SeoConfig> = {
  "/": defaultSeo,
  "/waitlist": {
    title: "joinStudy Waitlist | Research Participant Platform",
    description:
      "Join the joinStudy waitlist for access to paid research studies and participant recruitment tools.",
    path: "/waitlist",
    keywords: [
      "joinStudy waitlist",
      "paid study waitlist",
      "research platform waitlist",
    ],
    robots: "noindex, follow",
  },
  "/complete-survey": {
    title: "Survey Completed | joinStudy",
    description:
      "Your joinStudy survey response has been received and submitted for review.",
    path: "/complete-survey",
    robots: "noindex, nofollow",
  },
  "/researcher-pending": {
    title: "Researcher Access Pending | joinStudy",
    description:
      "Your joinStudy researcher access request is pending review.",
    path: "/researcher-pending",
    robots: "noindex, nofollow",
  },
  "/auth/login/participant": {
    title: "Participant Login | joinStudy",
    description:
      "Log in to your joinStudy participant account to find studies, complete surveys, and track earnings.",
    path: "/auth/login/participant",
    robots: "noindex, follow",
  },
  "/auth/login/researcher": {
    title: "Researcher Login | joinStudy",
    description:
      "Log in to your joinStudy researcher account to create studies and manage participants.",
    path: "/auth/login/researcher",
    robots: "noindex, follow",
  },
  "/participate": {
    title: "Join Paid Research Studies | joinStudy",
    description:
      "Create a participant profile on joinStudy to apply for legitimate paid surveys, interviews, usability tests, and research studies.",
    path: "/participate",
    keywords: [
      "join paid research studies",
      "paid surveys",
      "research participant signup",
      "paid interviews",
      "usability testing participant",
    ],
    robots: "index, follow",
  },
  "/auth/sign-up/researcher": {
    title: "Recruit Research Participants | joinStudy",
    description:
      "Create a joinStudy researcher account to recruit, screen, and manage qualified participants for surveys, interviews, product tests, and AI data studies.",
    path: "/auth/sign-up/researcher",
    keywords: [
      "recruit research participants",
      "survey participant recruitment",
      "screen research participants",
      "product research recruitment",
      "AI data study participants",
    ],
    robots: "index, follow",
  },
  "/sign-in": {
    title: "Sign in | joinStudy",
    description: "One sign-in for joinStudy researchers and participants.",
    path: "/sign-in",
    robots: "noindex, follow",
  },
  "/start": {
    title: "Get started | joinStudy",
    description: "Run a study with verified people in Nigeria, Ghana and Kenya, or take part in studies and get paid.",
    path: "/start",
    robots: "index, follow",
  },
  "/founding-labs": {
    title: "Founding Labs | joinStudy",
    description:
      "Apply to be a joinStudy founding lab: priority recruiting, founding pricing and a direct line to the team.",
    path: "/founding-labs",
    robots: "index, follow",
  },
  "/request-a-country": {
    title: "Request a Country | joinStudy",
    description:
      "Tell joinStudy where you need research participants. Requests decide which countries open local recruiting next.",
    path: "/request-a-country",
    robots: "index, follow",
  },
  "/ai-pilot": {
    title: "AI Evaluation Pilot | joinStudy",
    description:
      "Skill-tested native speakers rate, rank and correct your model's outputs in the languages your evals skip.",
    path: "/ai-pilot",
    keywords: ["AI evaluation", "human evaluation", "RLHF", "African languages", "native speaker evaluation"],
    robots: "index, follow",
  },
  "/terms": {
    title: "Terms of Service | joinStudy",
    description: "The terms for using joinStudy, for participants who take studies and researchers who run them. joinStudy is run by Joinstudy Inc., Canada.",
    path: "/terms",
    robots: "index, follow",
  },
  "/privacy": {
    title: "Privacy Policy | joinStudy",
    description: "What joinStudy collects, why, who sees it and your choices. Identity checks stay with our partner; we keep only the result.",
    path: "/privacy",
    robots: "index, follow",
  },
};

/** Help pages carry FAQ data and guides carry Article data, so search engines can show the answers directly. */
function faqJsonLd(groups: HelpGroup[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: groups.flatMap((g) => g.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: plainText(i.a) } }))),
  };
}

Object.assign(routeSeo, {
  "/help": {
    title: "Help | joinStudy",
    description: "Answers for participants and researchers: verification, payouts, studies, payments, organisation verification and closing your account.",
    path: "/help",
    robots: "index, follow",
  },
  "/help/participants": {
    title: "Help for Participants | joinStudy",
    description: "How joinStudy verification, Friday payouts and studies work, how to stay safe, and how to change your name, download your data or close your account.",
    path: "/help/participants",
    keywords: ["joinStudy payout", "joinStudy NIN verification", "delete joinStudy account", "paid surveys Nigeria"],
    robots: "index, follow",
    jsonLd: faqJsonLd(PARTICIPANT_HELP),
  },
  "/help/researchers": {
    title: "Help for Researchers | joinStudy",
    description: "Creating and publishing studies, paying and refunds, reviewing work, organisation verification and the academic fee, your team, and closing your account.",
    path: "/help/researchers",
    keywords: ["joinStudy researcher help", "recruit participants Africa", "academic fee", "delete joinStudy account"],
    robots: "index, follow",
    jsonLd: faqJsonLd(RESEARCHER_HELP),
  },
  "/guides": {
    title: "Guides | joinStudy",
    description: "Guides for participants and researchers: how payouts and verification work, recruiting in Nigeria, Ghana and Kenya, ethics review and fair pay.",
    path: "/guides",
    robots: "index, follow",
  },
  ...Object.fromEntries(
    GUIDES.map((g) => [
      `/guides/${g.slug}`,
      {
        title: `${g.title} | joinStudy`,
        description: g.description,
        path: `/guides/${g.slug}`,
        type: "article",
        robots: "index, follow",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: g.title,
          description: g.description,
          dateModified: g.updated,
          author: { "@type": "Organization", name: SITE_NAME },
          publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: absoluteUrl("/icon-512.png") } },
          mainEntityOfPage: absoluteUrl(`/guides/${g.slug}`),
        },
      } satisfies SeoConfig,
    ])
  ),
} satisfies Record<string, SeoConfig>);

const privateRoutePrefixes = ["/dashboard"];
const authNoIndexPrefixes = [
  "/auth/researcher/",
  "/reset-password",
  "/auth/email-sent",
  "/auth/verify-email",
  "/auth/researcher/verify-email",
  "/auth/recover-password",
  "/auth/reset-password",
  "/auth/change-password",
  "/auth/sign-up/researcher/",
];

export function getSeoForPath(rawPathname: string): SeoConfig {
  // "/help/participants/" is the same page as "/help/participants": one address, one canonical.
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, "") || "/" : rawPathname;
  if (routeSeo[pathname]) return routeSeo[pathname];

  // The team's admin dashboard: its own title, and never in search results.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return {
      title: pathname === "/admin/login" ? "Admin sign-in | joinStudy" : "Admin | joinStudy",
      description: "The joinStudy team's admin dashboard.",
      path: pathname,
      robots: "noindex, nofollow",
    };
  }

  if (privateRoutePrefixes.some((prefix) => pathname.startsWith(prefix))) {
    return {
      title: "Dashboard | joinStudy",
      description:
        "Manage your joinStudy account, studies, surveys, messages, and payments.",
      path: pathname,
      robots: "noindex, nofollow",
    };
  }

  if (authNoIndexPrefixes.some((prefix) => pathname.startsWith(prefix))) {
    return {
      title: "Account Setup | joinStudy",
      description: "Continue setting up or securing your joinStudy account.",
      path: pathname,
      robots: "noindex, follow",
    };
  }

  return {
    title: "Page Not Found | joinStudy",
    description:
      "The joinStudy page you are looking for could not be found.",
    path: pathname,
    robots: "noindex, follow",
  };
}

export function mergeSeo(seo: SeoConfig): Required<SeoConfig> {
  return {
    ...defaultSeo,
    ...seo,
    path: seo.path || defaultSeo.path || "/",
    keywords: [...defaultKeywords, ...(seo.keywords || [])],
    robots: seo.robots || defaultSeo.robots || "index, follow",
    image: seo.image || defaultSeo.image || DEFAULT_IMAGE,
    type: seo.type || defaultSeo.type || "website",
    jsonLd: seo.jsonLd || {},
  };
}
