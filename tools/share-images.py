#!/usr/bin/env python3
"""Draw the picture that LinkedIn and others show beside a link to a post.

Makes assets/img/posts/<slug>.<en|tr>.png (1200 x 630) for any post that has
none; pass slugs to redraw those. Needs Playwright with Chrome or Chromium.
"""
import html
import json
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent.parent
OUT = ROOT / "assets/img/posts"
posts = json.loads(subprocess.check_output(["node", "-e", """
const vm=require('vm'),fs=require('fs'),c={window:{}};vm.createContext(c);
vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);
console.log(JSON.stringify(c.window.SITE_POSTS))""", str(ROOT / "assets/data/posts.js")]))
logo = (ROOT / "assets/img/logo.svg").read_text(encoding="utf-8")

PAGE = """<!doctype html><html lang="{lang}"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Newsreader:opsz,wght@6..72,400&display=block">
<style>
*{{box-sizing:border-box;margin:0}}
body{{width:1200px;height:630px;padding:72px 80px 64px;display:flex;flex-direction:column;background:#faf9f7;color:#15161a;font-family:Inter,sans-serif;border-bottom:14px solid #b4452b}}
.k{{font-size:28px;font-weight:500;color:#8f3620}}
h1{{font:400 {size}px/1.1 Newsreader,Georgia,serif;letter-spacing:-.01em;margin-top:26px;text-wrap:balance}}
.by{{margin-top:auto;display:flex;align-items:center;gap:22px;font-size:28px;color:#4a4d57}}
.by svg{{width:84px;height:56px}} .by b{{font-weight:500;color:#15161a}} .by span{{margin-left:auto}}
</style><p class="k">{kicker}</p><h1>{title}</h1>
<div class="by">{logo}<b>Özay Özaydın</b><span>ozay.github.io</span></div></html>"""

OUT.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    chrome = Path("/usr/bin/google-chrome")
    b = p.chromium.launch(executable_path=str(chrome) if chrome.exists() else None)
    g = b.new_page(viewport={"width": 1200, "height": 630})
    for post in posts:
        for lang in ("en", "tr") if post.get("hasTr") else ("en",):
            f = OUT / f"{post['slug']}.{lang}.png"
            if f.exists() and post["slug"] not in sys.argv[1:]:
                continue
            title = post["titleTr" if lang == "tr" else "titleEn"]
            ted = post.get("ted")
            kicker = f"TED · {ted['speaker']}" if ted else ("Yazılar" if lang == "tr" else "Writing")
            g.set_content(PAGE.format(lang=lang, size=92 if len(title) < 34 else 80 if len(title) < 50 else 70,
                                      kicker=html.escape(kicker), title=html.escape(title), logo=logo))
            g.evaluate("document.fonts.ready")
            g.screenshot(path=str(f))
            print(f.relative_to(ROOT))
    b.close()
