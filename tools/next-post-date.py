#!/usr/bin/env python3
"""Print the date for the next blog post, then the posts still in the queue.

One talk a week, on Thursdays: the next Thursday that has no post yet. Today counts
if it is a free Thursday and not yet 16:00 in Istanbul, when LinkedIn goes out.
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
now = datetime.now(ZoneInfo("Europe/Istanbul"))
today = date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else now.date()
taken = {d for d, _ in posts}
day = today
if len(sys.argv) == 1 and now.hour >= 16:
    day += timedelta(days=1)
while day.weekday() != 3 or day in taken:  # 3 is Thursday
    day += timedelta(days=1)
print(day)
for d, s in sorted(posts):
    if d > today:
        print(f"  queued {d}  {s}")
