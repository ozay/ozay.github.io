#!/usr/bin/env python3
"""Print the date for the next blog post, then the posts still in the queue.

At most one post a day: today if nothing is dated today, otherwise a week after
the last post in the queue (or a week from today if the queue is empty).
Pass a date (YYYY-MM-DD) to work it out for another day.
"""
import re
import sys
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

src = (Path(__file__).parent.parent / "assets/data/posts.js").read_text(encoding="utf-8")
posts = [(date.fromisoformat(d), s) for s, d in
         re.findall(r'slug: "([^"]+)",\s*date: "(\d{4}-\d\d-\d\d)"', src)]
today = (date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1
         else datetime.now(ZoneInfo("Europe/Istanbul")).date())
taken = {d for d, _ in posts}
print(today if today not in taken else max(taken | {today}) + timedelta(days=7))
for d, s in sorted(posts):
    if d > today:
        print(f"  queued {d}  {s}")
