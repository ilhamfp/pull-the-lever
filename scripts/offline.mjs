// Cache only the game's public shell. Player data stays in local storage.
import { access, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createJiti } from "jiti";

const { QUESTIONS } = await createJiti(import.meta.url).import("../lib/questions.ts");
const illustrations = QUESTIONS.map(q => `/illustrations/${q.id}.png`);
await Promise.all(illustrations.map(url => access("public" + url)));

const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
const files = await readdir(".next/static", { recursive: true, withFileTypes: true });
const urls = files.filter(f => f.isFile() && /\.(js|css|woff2)$/.test(f.name))
  .map(f => "/" + f.parentPath.replace(/^\.next\//, "_next/") + "/" + f.name);
const pages = ["/", "/play", "/finish", "/me"];
const publicAssets = [
  "/brand/switch-mark.png", "/illustrations/landing-trolley-small.webp",
  "/illustrations/preference-map.webp", "/illustrations/preference-map-small.webp",
  "/icon.svg", "/photos/jensen.png", "/photos/jensen-credit.txt"];
await mkdir("public", {recursive: true});
await writeFile("public/sw.js", `
const CACHE = "pull-the-lever-${build}";
const pages = ${JSON.stringify(pages)};
const assets = ${JSON.stringify([...urls, ...publicAssets, ...illustrations])};
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...pages, ...assets])));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("pull-the-lever-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  const page = event.request.mode === "navigate" && pages.includes(url.pathname);
  if (!page && !assets.includes(url.pathname)) return;
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(url.pathname, {ignoreVary: true})) || fetch(event.request)
  ));
});
`);
