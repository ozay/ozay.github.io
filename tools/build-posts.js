#!/usr/bin/env node
/* Writes a page for every post, in each of its languages:

     posts/<slug>.html      English
     posts/<slug>.tr.html   Turkish

   from content/posts/*.md, assets/data/posts.js and the frame in post.html, and
   refreshes the posts in sitemap.xml. Run it after adding or changing a post:

     node tools/build-posts.js

   Each page carries its own title, summary and share image, so a link shows
   properly on LinkedIn and in search. Nothing to install: it uses the copy of
   marked already in assets/js/vendor. Never edit the pages in posts/ by hand. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const SITE = "https://ozay.github.io/";

const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["assets/js/i18n.js", "assets/data/posts.js"]) vm.runInContext(read(f), ctx);
const { I18N, SITE_POSTS: posts } = ctx.window;
const marked = require(path.join(root, "assets/js/vendor/marked.min.js"));

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const up = html => html.replace(/\b(href|src)="(?!https?:|mailto:|data:|#|\/|\.\.\/)([^"]+)"/g, '$1="../$2"');
const swap = (s, a, b) => {
  if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) throw new Error("post.html has changed; not found: " + a);
  return s.replace(a, () => b);
};
const file = (p, l) => `${p.slug}${l === "tr" ? ".tr" : ""}.html`;

function talk(p, l, title) {
  const t = p.ted, w = I18N[l];
  if (!t) return "";
  return `<figure class="ted-talk">
        <button type="button" class="ted-play" data-src="https://embed.ted.com/talks/${t.live ? "lang/tr/" : ""}${esc(t.talk)}" data-title="${esc(t.speaker + ": " + title)}">
          <span class="ted-play-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6L19 12 8 5.2Z"/></svg></span>
          <span class="ted-play-title">${esc(title)}</span>
          <span class="ted-play-meta">${esc([t.speaker, t.event, t.length].join(" · "))}</span>
          <span class="ted-play-note">${esc(w.tedPlayNote)}</span>
        </button>
        <figcaption>
          <span>${esc(w[t.live ? "tedSubsLive" : "tedSubsSoon"])}</span>
          <a href="https://www.ted.com/talks/${esc(t.talk)}${t.live ? "?subtitle=tr" : ""}" target="_blank" rel="noopener">${esc(w.tedOnSite)} ↗</a>
        </figcaption>
      </figure>`;
}

function page(p, l) {
  const pick = b => p[b + (l === "tr" ? "Tr" : "En")];
  const title = pick("title"), about = pick("excerpt"), url = SITE + "posts/" + file(p, l);
  const image = `assets/img/posts/${p.slug}.${l}.png`;
  const hasImage = fs.existsSync(path.join(root, image));
  if (!hasImage) console.warn("no share image yet: " + image + " (run tools/share-images.py)");
  const date = new Date(p.date + "T00:00:00Z").toLocaleDateString(l === "tr" ? "tr-TR" : "en-GB",
    { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const body = marked.parse(read(`content/posts/${p.slug}.${l}.md`));
  const full = esc(title + " — Özay Özaydın");
  const data = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: title, description: about,
    datePublished: p.date, inLanguage: l, url, mainEntityOfPage: url,
    author: { "@type": "Person", name: "Özay Özaydın", url: SITE }
  };
  if (hasImage) data.image = SITE + image;

  let h = read("post.html");
  h = swap(h, '<html lang="en"', `<html lang="${l}" data-page-lang="${l}" data-post="${esc(p.slug)}"`);
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${full}</title>`);
  h = swap(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(about)}">`);
  h = swap(h, /<link rel="canonical"[^>]*>/, [`<link rel="canonical" href="${url}">`]
    .concat(p.hasTr ? ["en", "tr"].map(x => `<link rel="alternate" hreflang="${x}" href="${SITE}posts/${file(p, x)}">`) : []).join("\n"));
  h = swap(h, 'property="og:type" content="website"', 'property="og:type" content="article"');
  h = swap(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}">`);
  h = swap(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(about)}">`);
  h = swap(h, /<meta property="og:url"[^>]*>/, [`<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${l === "tr" ? "tr_TR" : "en_GB"}">`,
    `<meta property="article:published_time" content="${p.date}">`,
    `<meta property="article:author" content="Özay Özaydın">`]
    .concat(hasImage ? [`<meta property="og:image" content="${SITE}${image}">`,
      '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
      `<meta property="og:image:alt" content="${esc(title)}">`] : []).join("\n"));
  h = swap(h, /var l=localStorage\.getItem\("ozay-lang"\);if\(l==="tr"\|\|l==="en"\)document\.documentElement\.setAttribute\("lang",l\);/, "");
  h = swap(h, "</head>", `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>\n</head>`);
  h = swap(h, /<body[^>]*>/, `<body data-title-en="${full}" data-title-tr="${full}">`);
  h = h.replace(/(data-i18n="([^"]+)"[^>]*>)[^<]*/g, (m, tag, key) => I18N[l][key] == null ? m : tag + esc(I18N[l][key]));
  h = h.replace(/(data-lang-btn="(en|tr)" aria-pressed=")(?:true|false)/g, (m, a, x) => a + (x === l));
  h = swap(h, /(<h1 id="post-title">)[^<]*/, `<h1 id="post-title">${esc(title)}`);
  h = swap(h, '<div class="post-meta" id="post-meta"></div>',
    `<div class="post-meta" id="post-meta"><time datetime="${p.date}">${date}</time><span>${p.minutes} ${esc(I18N[l].minRead)}</span>${(p.tags || []).map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>`);
  h = swap(h, '<div id="post-talk"></div>', `<div id="post-talk">${talk(p, l, title)}</div>`);
  h = swap(h, '<div class="post-body" id="post-body"></div>', `<div class="post-body" id="post-body">\n${body}</div>`);
  // a changed script gets a new address, so no browser runs an old copy on a new page
  for (const js of ["assets/js/i18n.js", "assets/js/site.js", "assets/js/post-page.js"])
    h = swap(h, `src="${js}"`, `src="${js}?v=${require("crypto").createHash("sha1").update(read(js)).digest("hex").slice(0, 8)}"`);
  return up(h);
}

fs.mkdirSync(path.join(root, "posts"), { recursive: true });
const made = new Set();
for (const p of posts) for (const l of p.hasTr ? ["en", "tr"] : ["en"]) {
  fs.writeFileSync(path.join(root, "posts", file(p, l)), page(p, l));
  made.add(file(p, l));
}
for (const f of fs.readdirSync(path.join(root, "posts"))) if (f.endsWith(".html") && !made.has(f)) fs.unlinkSync(path.join(root, "posts", f));

/* The sitemap leaves out posts still in the queue; the next run adds them. */
const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
const out = posts.filter(p => p.date <= today);
const entries = out.flatMap(p => (p.hasTr ? ["en", "tr"] : ["en"]).map(l =>
  `  <url>\n    <loc>${SITE}posts/${file(p, l)}</loc>\n    <lastmod>${p.date}</lastmod>\n    <priority>0.5</priority>\n  </url>\n`)).join("");
const map = read("sitemap.xml").replace(/  <url>\s*<loc>[^<]*\/(?:post\.html\?p=|posts\/)[^<]*<\/loc>[\s\S]*?<\/url>\n/g, "");
fs.writeFileSync(path.join(root, "sitemap.xml"), map.replace("</urlset>", entries + "</urlset>"));
console.log(`${made.size} pages for ${posts.length} posts, ${posts.length - out.length} still in the queue`);
