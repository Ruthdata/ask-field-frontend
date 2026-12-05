/**
 * Build-time rendering of the public pages (run by scripts/prerender.mjs after `vite build`).
 *
 * Search engines and AI tools that don't run JavaScript (Bing, ChatGPT, Perplexity, Claude and most others) used to
 * see an empty page on joinstudy.io. This renders each public page to real HTML at build time. In the browser, React
 * then takes over as usual (the app is unchanged). Only public, signed-out pages are rendered here.
 */
import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import { Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "@/redux/api/slices/appSlice";
import { setupApi, type Pricing } from "@/redux/api/setupApi";
import { FormProvider } from "@context/FormContext";
import HomeLayout from "@/layouts/HomeLayout";
import Homepage from "@/pages/landing/Homepage";
import FoundingLabs from "@/pages/landing/FoundingLabs";
import RequestCountry from "@/pages/landing/RequestCountry";
import AiPilot from "@/pages/landing/AiPilot";
import { Privacy, Terms } from "@/pages/legal/Legal";
import { HelpHome, ParticipantHelp, ResearcherHelp } from "@/pages/public/HelpPages";
import { GuideRoute, GuidesIndex } from "@/pages/public/Guides";
import { GUIDES } from "@/content/guides";
import { getSeoForPath, mergeSeo, absoluteUrl } from "@/lib/seo";

/** Pages rendered to full HTML. Everything else public gets the right title and description only. */
export const PRERENDER_PATHS = [
  "/",
  "/help",
  "/help/participants",
  "/help/researchers",
  "/guides",
  ...GUIDES.map((g) => `/guides/${g.slug}`),
  "/terms",
  "/privacy",
  "/founding-labs",
  "/request-a-country",
  "/ai-pilot",
];
/** Public pages with forms or sign-in logic: given their own title, description and canonical link, rendered by the app. */
export const HEAD_ONLY_PATHS = ["/participate", "/auth/sign-up/researcher", "/start"];

function store(pricing: Pricing | null) {
  const s = configureStore({ reducer: { [apiSlice.reducerPath]: apiSlice.reducer }, middleware: (g) => g().concat(apiSlice.middleware) });
  if (pricing) s.dispatch(setupApi.util.upsertQueryData("getPricing", undefined, { success: true, message: "", data: pricing }));
  return s;
}

async function streamToString(stream: NodeJS.ReadableStream) {
  const chunks: Buffer[] = [];
  for await (const c of stream) chunks.push(Buffer.from(c as Buffer));
  return Buffer.concat(chunks).toString("utf8");
}

export async function render(url: string, pricing: Pricing | null) {
  const app = (
    <StrictMode>
      <StaticRouter location={url}>
        <Provider store={store(pricing)}>
          <FormProvider>
            <Routes>
              <Route path="/" element={<HomeLayout />}>
                <Route index element={<Homepage />} />
                <Route path="founding-labs" element={<FoundingLabs />} />
                <Route path="request-a-country" element={<RequestCountry />} />
                <Route path="ai-pilot" element={<AiPilot />} />
                <Route path="terms" element={<Terms />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="help" element={<HelpHome />} />
                <Route path="help/participants" element={<ParticipantHelp />} />
                <Route path="help/researchers" element={<ResearcherHelp />} />
                <Route path="guides" element={<GuidesIndex />} />
                <Route path="guides/:slug" element={<GuideRoute />} />
              </Route>
            </Routes>
          </FormProvider>
        </Provider>
      </StaticRouter>
    </StrictMode>
  );
  const { prelude } = await prerenderToNodeStream(app);
  return streamToString(prelude);
}

/** Title, description, canonical, Open Graph and structured data for a path, as HTML for <head>. */
export function headFor(path: string) {
  const seo = mergeSeo(getSeoForPath(path));
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const url = absoluteUrl(seo.path);
  const image = absoluteUrl(seo.image);
  return [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="keywords" content="${esc(seo.keywords.join(", "))}" />`,
    `<meta name="robots" content="${seo.robots}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${seo.type}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    Object.keys(seo.jsonLd).length ? `<script type="application/ld+json" id="route-seo-jsonld">${JSON.stringify(seo.jsonLd).replace(/</g, "\\u003c")}</script>` : "",
  ]
    .filter(Boolean)
    .join("\n    ");
}
