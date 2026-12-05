/**
 * Tells Bing and the other IndexNow search engines that joinStudy's public pages are new or changed, so they're
 * crawled within hours instead of weeks. Bing also feeds ChatGPT search, Copilot and DuckDuckGo.
 * Run it after each deploy that changes public pages:   npm run indexnow
 * The key is public by design. It must also be served at https://joinstudy.io/7157e834aa965cfb1554b7da4c20d6c3.txt
 * (that's public/7157e834aa965cfb1554b7da4c20d6c3.txt).
 */
import fs from "node:fs";

const KEY = "7157e834aa965cfb1554b7da4c20d6c3";
const HOST = "joinstudy.io";
const sitemap = fs.readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: sent ${urls.length} pages; answer ${res.status} ${res.statusText} (200 or 202 means accepted).`);
