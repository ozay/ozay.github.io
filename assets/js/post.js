/* Single post: fetches the markdown for the active language and renders it. */
(function () {
  "use strict";

  const POSTS = window.SITE_POSTS || [];
  const params = new URLSearchParams(location.search);
  const slug = params.get("p");
  const meta = POSTS.find(p => p.slug === slug);

  const titleEl = () => document.getElementById("post-title");
  const metaEl = () => document.getElementById("post-meta");
  const bodyEl = () => document.getElementById("post-body");
  const noticeEl = () => document.getElementById("post-notice");

  function fmtDate(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString(Site.lang() === "tr" ? "tr-TR" : "en-GB",
      { year: "numeric", month: "long", day: "numeric" });
  }

  /* The TED player is a third party, so nothing is requested from it until the
     reader presses play. */
  function talkHtml(t) {
    const where = `${Site.esc(t.speaker)} · ${Site.esc(t.event)} · ${Site.esc(t.length)}`;
    return `
      <figure class="ted-talk">
        <button type="button" class="ted-play">
          <span class="ted-play-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6L19 12 8 5.2Z"/></svg></span>
          <span class="ted-play-title">${Site.esc(Site.pick(meta, "title"))}</span>
          <span class="ted-play-meta">${where}</span>
          <span class="ted-play-note">${Site.t("tedPlayNote")}</span>
        </button>
        <figcaption>
          <span>${Site.t(t.live ? "tedSubsLive" : "tedSubsSoon")}</span>
          <a href="https://www.ted.com/talks/${encodeURIComponent(t.talk)}${t.live ? "?subtitle=tr" : ""}" target="_blank" rel="noopener">${Site.t("tedOnSite")} ↗</a>
        </figcaption>
      </figure>`;
  }

  function showTalk() {
    const host = document.getElementById("post-talk");
    if (!host || !meta || !meta.ted) return;
    if (host.querySelector("iframe")) return;          // already playing: leave it alone on a language change
    const t = meta.ted;
    host.innerHTML = talkHtml(t);
    host.querySelector(".ted-play").addEventListener("click", e => {
      const f = document.createElement("iframe");
      f.src = `https://embed.ted.com/talks/${t.live ? "lang/tr/" : ""}${encodeURIComponent(t.talk)}`;
      f.title = `${t.speaker}: ${Site.pick(meta, "title")}`;
      f.allow = "autoplay; fullscreen; encrypted-media";
      f.allowFullscreen = true;
      e.currentTarget.replaceWith(f);
      f.focus();
    });
  }

  function renderMarkdown(md) {
    if (window.marked) {
      const html = window.marked.parse(md, { mangle: false, headerIds: true });
      return window.DOMPurify ? window.DOMPurify.sanitize(html) : html;
    }
    // marked unavailable (offline / CDN blocked): show the source, readably
    const pre = document.createElement("pre");
    pre.textContent = md;
    return pre.outerHTML;
  }

  async function load() {
    if (!slug || !meta) {
      titleEl().textContent = Site.t("postMissing");
      bodyEl().innerHTML = `<p class="muted"><a href="writing.html">${Site.t("backToWriting")}</a></p>`;
      return;
    }

    const lang = Site.lang();
    const useTr = lang === "tr" && meta.hasTr;
    document.title = Site.pick(meta, "title") + " — Özay Özaydın";
    titleEl().textContent = Site.pick(meta, "title");
    metaEl().innerHTML =
      `<time datetime="${meta.date}">${fmtDate(meta.date)}</time>` +
      `<span>${meta.minutes} ${Site.t("minRead")}</span>` +
      (meta.tags || []).map(t => `<span class="chip">${Site.esc(t)}</span>`).join("");

    showTalk();

    noticeEl().innerHTML = (lang === "tr" && !meta.hasTr)
      ? `<p class="notice">${Site.t("notTranslated")}</p>` : "";

    if (location.protocol === "file:") {
      bodyEl().innerHTML = `<p class="notice">${Site.t("fileProtocol")}</p>`;
      return;
    }

    const file = `content/posts/${slug}.${useTr ? "tr" : "en"}.md`;
    try {
      const res = await fetch(file, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      bodyEl().innerHTML = renderMarkdown(await res.text());
    } catch (err) {
      bodyEl().innerHTML = `<p class="notice">${Site.t("postMissing")}</p>`;
    }

    // previous / next within the index order
    const out = window.SITE_POSTS_OUT || [];           // never link to a post still in the queue
    const i = out.indexOf(meta);
    const older = i < 0 ? null : out[i + 1], newer = i < 0 ? null : out[i - 1];
    document.getElementById("post-nav").innerHTML =
      (newer ? `<a class="btn btn-ghost btn-sm" href="post.html?p=${encodeURIComponent(newer.slug)}">← ${Site.esc(Site.pick(newer, "title"))}</a>` : "<span></span>") +
      (older ? `<a class="btn btn-ghost btn-sm" href="post.html?p=${encodeURIComponent(older.slug)}">${Site.esc(Site.pick(older, "title"))} →</a>` : "<span></span>");
  }

  document.addEventListener("DOMContentLoaded", load);
  document.addEventListener("langchange", load);
})();
