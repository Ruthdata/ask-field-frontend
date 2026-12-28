/**
 * After `vite build`: writes real HTML for every public page, so search engines and AI tools that don't run
 * JavaScript can read joinStudy (see src/prerender/entry.tsx). Also writes llms.txt and llms-full.txt.
 *
 *   dist/index.html            the homepage, fully rendered
 *   dist/help/index.html …     each public page, fully rendered
 *   dist/participate/index.html …  public pages with forms: their own title and description
 *   dist/app.html              the empty app shell, served for every other address (see vercel.json)
 *
 * Prices on the guides come from the live API (VITE_API_URL/pricing). If it can't be reached, the build still
 * succeeds and those numbers fill in when the page loads.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const dist = path.join(root, "dist");
const ssr = path.join(root, "dist-ssr");

// Browser storage, for code that checks whether someone is signed in (nobody is, at build time).
const memory = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear(), key: () => null, length: 0 };
};
globalThis.localStorage ??= memory();
globalThis.sessionStorage ??= memory();

const entryFile = fs.readdirSync(ssr).find((f) => /^entry\.(m?js)$/.test(f));
const { render, headFor, PRERENDER_PATHS, HEAD_ONLY_PATHS } = await import(pathToFileURL(path.join(ssr, entryFile)).href);

async function livePricing() {
  const api = process.env.VITE_API_URL;
  if (!api) return null;
  try {
    const r = await fetch(`${api.replace(/\/$/, "")}/pricing`, { signal: AbortSignal.timeout(8000) });
    const j = await r.json();
    return j?.data ?? null;
  } catch {
    console.warn("prerender: couldn't reach the API for prices; guides will fill them in when they load.");
    return null;
  }
}

const shell = fs.readFileSync(path.join(dist, "index.html"), "utf8");
// The app shell for every address that isn't a public page. It must not claim to be the homepage: a canonical (or
// og:url) pointing at "/" here tells Google that every app address is a copy of the homepage. The app sets the right
// canonical for each address itself once it loads (components/SEO/RouteSEO.tsx).
fs.writeFileSync(
  path.join(dist, "app.html"),
  shell.replace(/\s*<link rel="canonical"[^>]*>/, "").replace(/\s*<meta\s+property="og:url"[\s\S]*?\/>/, "")
);

// Strip the generic head tags; each page gets its own.
const base = shell
  .replace(/<title>[\s\S]*?<\/title>/, "")
  .replace(/\s*<meta\s+(name|property)="(description|keywords|robots|og:type|og:title|og:description|og:url|og:image|twitter:title|twitter:description|twitter:image)"[\s\S]*?\/>/g, "")
  .replace(/\s*<link rel="canonical"[^>]*>/, "");

const page = (p, body) => base.replace("</head>", `    ${headFor(p)}\n  </head>`).replace('<div id="root"></div>', `<div id="root">${body}</div>`);
const write = (p, html) => {
  const file = p === "/" ? path.join(dist, "index.html") : path.join(dist, p.slice(1), "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

const pricing = await livePricing();
const texts = [];
for (const p of PRERENDER_PATHS) {
  const body = await render(p, pricing);
  if (body.length < 500) throw new Error(`prerender: ${p} rendered almost nothing`);
  write(p, page(p, body));
  texts.push({ path: p, text: plain(body) });
}
for (const p of HEAD_ONLY_PATHS) write(p, page(p, ""));

// llms.txt (a short guide to the site for AI tools) and llms-full.txt (the help and guides as plain text).
const site = "https://joinstudy.io";
const llms = `# joinStudy

> joinStudy (joinstudy.io) is a research participant recruitment platform. Researchers at universities, research institutes, non-profits and companies recruit verified adult participants in Nigeria, Ghana and Kenya for online surveys, interviews, focus groups and product tests. Participants are verified once (a NIN checked with NIMC in Nigeria; an ID and live selfie elsewhere) and are paid for approved studies every Friday to their own bank account. joinStudy is run by Joinstudy Inc., Ottawa, Canada. Its only website is joinstudy.io; it is not connected to joinstudy.net or any other site with a similar name.

## For researchers
- [Help for researchers](${site}/help/researchers): creating and publishing studies, paying and refunds, reviewing work, organisation verification and the academic fee, closing an account
- [Recruiting participants in Nigeria, Ghana and Kenya](${site}/guides/recruit-participants-nigeria-ghana-kenya)
- [joinStudy for your ethics review](${site}/guides/ethics-review): consent, anonymity, data and payment, with text for an IRB application
- [Fair pay for research participants in Africa](${site}/guides/fair-pay)
- [Online recruitment in Africa without fraud](${site}/guides/online-recruitment-africa-fraud)
- [Create a researcher account](${site}/auth/sign-up/researcher)

## For participants
- [Help for participants](${site}/help/participants): verification, Friday payouts, safety, changing your name, downloading your data and closing your account
- [Is joinStudy legit? How verification and payouts work](${site}/guides/is-joinstudy-legit)
- [Sign up as a participant](${site}/participate)

## Company
- [Terms of Service](${site}/terms)
- [Privacy Policy](${site}/privacy)
- Contact: hello@joinstudy.io
`;
fs.writeFileSync(path.join(dist, "llms.txt"), llms);
const full = texts
  .filter((t) => /^\/(help|guides)/.test(t.path) && t.path !== "/help" && t.path !== "/guides")
  .map((t) => `\n\n---\n\n# ${site}${t.path}\n\n${t.text}`)
  .join("");
fs.writeFileSync(path.join(dist, "llms-full.txt"), llms + full);
fs.rmSync(ssr, { recursive: true, force: true });
console.log(`prerender: ${PRERENDER_PATHS.length} pages rendered, ${HEAD_ONLY_PATHS.length} with titles only, app.html, llms.txt, llms-full.txt${pricing ? "" : " (no live prices)"}`);

/** Readable text from the page's main content (for llms-full.txt). */
function plain(html) {
  const main = (html.match(/<main[\s\S]*<\/main>/) || [html])[0];
  return main
    .replace(/<(script|style|nav|footer|video)[\s\S]*?<\/\1>/g, "")
    .replace(/<\/(p|h1|h2|h3|li|summary|tr|div|section|pre)>/g, "\n")
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<li[^>]*>/g, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim();
}
