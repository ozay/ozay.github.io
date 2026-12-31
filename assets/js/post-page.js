/* Post pages. The pages in posts/ are written by tools/build-posts.js and are
   complete without this script; it adds the video player and the links to the
   posts on either side. On post.html it only forwards old links. */
(function () {
  "use strict";

  const slug = document.documentElement.dataset.post;

  /* post.html?p=<slug>, the address posts had before each got its own page */
  function forward() {
    const p = (window.SITE_POSTS || []).find(x => x.slug === new URLSearchParams(location.search).get("p"));
    if (p) { location.replace(Site.postUrl(p)); return; }
    document.getElementById("post-title").textContent = Site.t("postMissing");
    document.getElementById("post-body").innerHTML = `<p class="muted"><a href="writing.html">${Site.t("backToWriting")}</a></p>`;
  }

  /* The TED player is a third party, so nothing is requested from it until the
     reader presses play. */
  function player() {
    const b = document.querySelector(".ted-play");
    if (b) b.addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = b.dataset.src;
      f.title = b.dataset.title;
      f.allow = "autoplay; fullscreen; encrypted-media";
      f.allowFullscreen = true;
      b.replaceWith(f);
      f.focus();
    });
  }

  /* Worked out on the day, so a page never links to a post still in the queue. */
  function neighbours() {
    const out = window.SITE_POSTS_OUT || [];
    const i = out.findIndex(p => p.slug === slug);
    const link = (p, before, after) => p
      ? `<a class="btn btn-ghost btn-sm" href="../${Site.postUrl(p)}">${before}${Site.esc(Site.pick(p, "title"))}${after}</a>`
      : "<span></span>";
    if (i >= 0) document.getElementById("post-nav").innerHTML = link(out[i - 1], "← ", "") + link(out[i + 1], "", " →");
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!slug) { forward(); return; }
    player();
    neighbours();
  });
})();
