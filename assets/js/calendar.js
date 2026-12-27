/* The linear calendar (calendar.html): a year with one row per month and one
   column per day, after the LYT Linear Calendar by Nick Milo.

   Entries live in this browser's local storage and nowhere else. Export and
   Import carry them to another one. Two layers come from the site's
   own data: conferences (assets/data/conferences.js) and Turkish public
   holidays (assets/data/holidays.js). Editing one of those stores a copy here
   under the original's key, which then stands in for it; deleting one lists its
   key in `removed`. The site's data is never touched. See "The linear calendar" in README.md. */
(function () {
  "use strict";

  const KEY = "ozay-linear-calendar";
  const MAX_LABEL = 9;          // columns a name may run on beside a short entry
  const $ = s => document.querySelector(s);
  const grid = $("#lc-grid");

  /* -------------------------------------------------------- strings --- */
  Object.assign(window.I18N.en, {
    lcTitle: "Linear calendar", lcPrev: "Previous year", lcNext: "Next year", lcYear: "Year", lcToday: "Today",
    lcNew: "New entry", lcExport: "Export", lcImport: "Import", lcPrint: "Print",
    lcCats: "Categories", lcCatsEdit: "Edit…", lcConf: "Conferences", lcHol: "Public holidays",
    lcCat_work: "Work", lcCat_personal: "Personal", lcCat_health: "Health", lcCat_travel: "Travel",
    lcCatTip: "Click to show or hide. Cmd/Ctrl-click to show only this one.",
    lcHelp: "Click a day to add an entry, or drag across days for a longer one. Drag an entry to move it, or its ends to change its length. Click it to edit.",
    lcPrivacy: "Entries are saved in this browser only and are never uploaded. Export a copy to back them up or move them to another device.",
    lcHolNote: "The religious holidays of this year are not in the data, so only the fixed ones are shown.",
    lcSome: "Sometime", lcSomeAdd: "Add a plan with no day yet:",
    lcEntryNew: "New entry", lcEntryEdit: "Edit entry",
    lcFTitle: "Title", lcFCat: "Category", lcFSome: "No day yet, just the month", lcFStart: "First day", lcFEnd: "Last day",
    lcFMonth: "Month", lcFNote: "Note", lcDelete: "Delete", lcCancel: "Cancel", lcSave: "Save", lcClose: "Close", lcDone: "Done",
    lcEdit: "Edit", lcRestore: "Restore original", lcRestored: "Original restored.",
    lcRestoreAll: n => `Bring back ${n} deleted ${n === 1 ? "conference or holiday" : "conferences and holidays"}`,
    lcErrDates: "The last day is before the first day.", lcErrStart: "Choose a first day.",
    lcCatHelp: "Deleting a category moves its entries to the first one left.", lcCatAdd: "Add a category", lcCatNew: "New category", lcCatName: "Category name", lcColour: "Colour",
    lcImpTitle: "Import a calendar", lcReplace: "Replace", lcMerge: "Merge", lcUndo: "Undo",
    lcImpText: (f, h) => `The file holds ${f} ${f === 1 ? "entry" : "entries"}; this browser holds ${h}. Merge keeps both, and where the same entry is in both, the file wins. Replace drops what is here.`,
    lcImpBad: "That file is not a calendar exported from this page.",
    lcDeleted: "Entry deleted.", lcCatDeleted: "Category deleted.", lcImported: "Calendar imported.",
    lcNoStore: "This browser refused to save the change. Export a copy before closing the page.",
    lcBadStore: "The calendar saved in this browser could not be read. It was set aside, not deleted.",
    lcDeadline: "deadline", lcDeadlineOf: "Submission deadline", lcAllConf: "All conferences", lcSite: "Conference website",
    lcHalf: "half day from 13:00", lcEve: "eve of"
  });
  Object.assign(window.I18N.tr, {
    lcTitle: "Doğrusal takvim", lcPrev: "Önceki yıl", lcNext: "Sonraki yıl", lcYear: "Yıl", lcToday: "Bugün",
    lcNew: "Yeni kayıt", lcExport: "Dışa aktar", lcImport: "İçe aktar", lcPrint: "Yazdır",
    lcCats: "Kategoriler", lcCatsEdit: "Düzenle…", lcConf: "Konferanslar", lcHol: "Resmî tatiller",
    lcCat_work: "İş", lcCat_personal: "Kişisel", lcCat_health: "Sağlık", lcCat_travel: "Seyahat",
    lcCatTip: "Göstermek veya gizlemek için tıklayın. Yalnız bunu göstermek için Cmd/Ctrl ile tıklayın.",
    lcHelp: "Kayıt eklemek için bir güne tıklayın, daha uzunu için günler boyunca sürükleyin. Kaydı sürükleyerek taşıyın, uçlarından çekerek süresini değiştirin. Düzenlemek için tıklayın.",
    lcPrivacy: "Kayıtlar yalnızca bu tarayıcıda saklanır, hiçbir yere yüklenmez. Yedeklemek veya başka bir cihaza taşımak için dışa aktarın.",
    lcHolNote: "Bu yılın dinî bayramları veride yok; yalnızca sabit tatiller gösteriliyor.",
    lcSome: "Bir ara", lcSomeAdd: "Günü belli olmayan plan ekle:",
    lcEntryNew: "Yeni kayıt", lcEntryEdit: "Kaydı düzenle",
    lcFTitle: "Başlık", lcFCat: "Kategori", lcFSome: "Günü belli değil, yalnızca ay", lcFStart: "İlk gün", lcFEnd: "Son gün",
    lcFMonth: "Ay", lcFNote: "Not", lcDelete: "Sil", lcCancel: "Vazgeç", lcSave: "Kaydet", lcClose: "Kapat", lcDone: "Tamam",
    lcEdit: "Düzenle", lcRestore: "Aslına döndür", lcRestored: "Özgün kayıt geri geldi.",
    lcRestoreAll: n => `Silinen ${n} konferans veya tatili geri getir`,
    lcErrDates: "Son gün ilk günden önce.", lcErrStart: "Bir ilk gün seçin.",
    lcCatHelp: "Silinen kategorinin kayıtları kalan ilk kategoriye geçer.", lcCatAdd: "Kategori ekle", lcCatNew: "Yeni kategori", lcCatName: "Kategori adı", lcColour: "Renk",
    lcImpTitle: "Takvim içe aktar", lcReplace: "Değiştir", lcMerge: "Birleştir", lcUndo: "Geri al",
    lcImpText: (f, h) => `Dosyada ${f}, bu tarayıcıda ${h} kayıt var. Birleştir ikisini de tutar; aynı kayıt ikisinde de varsa dosyadaki geçerli olur. Değiştir buradakileri siler.`,
    lcImpBad: "Bu dosya bu sayfadan dışa aktarılmış bir takvim değil.",
    lcDeleted: "Kayıt silindi.", lcCatDeleted: "Kategori silindi.", lcImported: "Takvim içe aktarıldı.",
    lcNoStore: "Tarayıcı değişikliği kaydetmedi. Sayfayı kapatmadan önce bir kopyasını dışa aktarın.",
    lcBadStore: "Bu tarayıcıdaki takvim okunamadı. Silinmedi, kenara ayrıldı.",
    lcDeadline: "son başvuru", lcDeadlineOf: "Son başvuru tarihi", lcAllConf: "Tüm konferanslar", lcSite: "Konferansın sitesi",
    lcHalf: "13.00'ten itibaren yarım gün", lcEve: "arife:"
  });
  const lang = () => document.documentElement.lang === "tr" ? "tr" : "en";
  const t = k => window.I18N[lang()][k];

  /* ---------------------------------------------------------- dates --- */
  /* Days are "YYYY-MM-DD" strings; arithmetic is in UTC so no clock change
     can add or lose one. */
  const pad = n => String(n).padStart(2, "0");
  const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const ms = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const addDays = (s, n) => new Date(ms(s) + n * 864e5).toISOString().slice(0, 10);
  const diff = (a, b) => Math.round((ms(b) - ms(a)) / 864e5);
  const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const today = () => { const n = new Date(); return iso(n.getFullYear(), n.getMonth() + 1, n.getDate()); };
  const fmt = (s, o) => new Intl.DateTimeFormat(lang() === "tr" ? "tr-TR" : "en-GB", { timeZone: "UTC", ...o }).format(ms(s));
  const longDay = s => fmt(s, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const range = (a, b) => a === b ? longDay(a) : longDay(a) + " – " + longDay(b);
  const isDay = s => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(ms(s)) && addDays(s, 0) === s;
  const isMonth = s => typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

  /* ---------------------------------------------------------- store --- */
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const blank = () => ({
    v: 1, items: [], hidden: [], removed: [],
    cats: [{ id: "work", name: "", color: 1 }, { id: "personal", name: "", color: 2 },
           { id: "health", name: "", color: 3 }, { id: "travel", name: "", color: 7 }]
  });
  /* Whatever comes from storage or a file is rebuilt field by field. */
  function clean(raw) {
    if (!raw || raw.v !== 1 || !Array.isArray(raw.items) || !Array.isArray(raw.cats)) return null;
    const cats = [], seen = new Set();
    raw.cats.forEach(c => {
      if (!c || typeof c.id !== "string" || seen.has(c.id) || c.id === "conf" || c.id === "hol") return;
      seen.add(c.id);
      cats.push({ id: c.id, name: String(c.name || "").slice(0, 60), color: c.color >= 1 && c.color <= 8 ? Math.floor(c.color) : 1 });
    });
    if (!cats.length) return null;
    const ids = new Set(), items = [];
    raw.items.forEach(e => {
      if (!e || typeof e.title !== "string") return;
      const o = { id: typeof e.id === "string" && !ids.has(e.id) ? e.id : uid(), title: e.title.slice(0, 200), cat: seen.has(e.cat) || e.cat === "conf" || e.cat === "hol" ? e.cat : cats[0].id };
      if (isDay(e.start)) { o.start = e.start; o.end = isDay(e.end) && e.end >= e.start ? e.end : e.start; }
      else if (isMonth(e.month)) o.month = e.month;
      else return;
      if (e.note) o.note = String(e.note);
      ids.add(o.id); items.push(o);
    });
    const strings = a => [...new Set((Array.isArray(a) ? a : []).filter(h => typeof h === "string"))];
    return { v: 1, items, cats, hidden: strings(raw.hidden), removed: strings(raw.removed) };
  }
  let trouble = null;
  function load() {
    let txt = null;
    try { txt = localStorage.getItem(KEY); } catch (e) { return blank(); }
    if (!txt) return blank();
    try { const c = clean(JSON.parse(txt)); if (c) return c; } catch (e) { /* set aside below */ }
    try { localStorage.setItem(KEY + "-unreadable-" + Date.now(), txt); } catch (e) { /* ignore */ }
    trouble = "lcBadStore";
    return blank();
  }
  let state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { toast(t("lcNoStore")); }
    render();
  }
  const catName = c => c.name || t("lcCat_" + c.id) || t("lcCatNew");
  const colour = n => `var(--series-${n})`;
  const LAYERS = { conf: 4, hol: 8 };
  const isSite = id => /^(conf|hol):/.test(id);
  const untouched = e => !state.removed.includes(e.key) && !state.items.some(i => i.id === e.key);
  const shown = id => !state.hidden.includes(id);

  /* --------------------------------------------------------- layers --- */
  function conferences() {
    const series = Object.fromEntries((window.SITE_CONF_SERIES || []).map(s => [s.key, s]));
    const out = [];
    (window.SITE_CONF_EDITIONS || []).forEach(e => {
      const s = series[e.series];
      const short = s ? s.short : (e.name.match(/\(([^)]+)\)$/) || [, e.name])[1];
      const full = s ? s.name : e.name, key = `conf:${e.series || short}:${e.year}`;
      if (e.date) out.push({ key, cat: "conf", title: short, start: e.date, end: e.dateEnd || e.date, edition: e, full });
      if (e.deadline) out.push({ key: key + ":deadline", cat: "conf", title: short + " " + t("lcDeadline"), start: e.deadline, end: e.deadline, edition: e, full, isDeadline: true });
    });
    return out.filter(untouched);
  }
  function holidays(y) {
    const H = window.SITE_HOLIDAYS, out = [], half = {};
    H.fixed.forEach(h => {
      const d = `${y}-${h.md}`, o = { key: `hol:${d}:fixed`, cat: "hol", title: h[lang()], start: d, end: d };
      if (!untouched(o)) return;
      out.push(o);
      if (h.eve) half[addDays(d, -1)] = h[lang()];
    });
    H.moving.forEach(h => h.first.forEach(f => {
      const eve = addDays(f, -1), end = addDays(f, h.days - 1);
      const o = { key: `hol:${f}:moving`, cat: "hol", title: h[lang()], start: f, end };
      if (!untouched(o)) return;
      if (+eve.slice(0, 4) === y) half[eve] = h[lang()];
      if (+f.slice(0, 4) === y || +end.slice(0, 4) === y) out.push(o);
    }));
    return { list: out, half };
  }

  /* --------------------------------------------------------- render --- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  const hashYear = () => /^#\d{4}$/.test(location.hash) ? Math.min(2100, Math.max(1900, +location.hash.slice(1))) : null;
  let year = hashYear() || new Date().getFullYear();
  let focusDay = null;               // the one day in the tab order; arrows move it
  const pen = document.createElement("canvas").getContext("2d");

  function render() {
    const hadFocus = document.activeElement && document.activeElement.classList.contains("lc-day");
    const now = today(), hol = holidays(year);
    const colOf = Object.fromEntries(state.cats.map(c => [c.id, colour(c.color)]));
    colOf.conf = colour(LAYERS.conf); colOf.hol = colour(LAYERS.hol);
    grid.style.setProperty("--c-hol", colOf.hol);

    const all = [...(shown("hol") ? hol.list : []), ...(shown("conf") ? conferences() : []), ...state.items.filter(e => shown(e.cat))];
    const holName = {};
    all.filter(e => e.cat === "hol" && e.start && e.end >= iso(year, 1, 1) && e.start <= iso(year, 12, 31)).forEach(h => { for (let d = h.start; d <= h.end; d = addDays(d, 1)) holName[d] = (holName[d] ? holName[d] + ", " : "") + h.title; });
    if (!focusDay || +focusDay.slice(0, 4) !== year) focusDay = +now.slice(0, 4) === year ? now : iso(year, 1, 1);

    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const colW = Math.max(8, (Math.max(grid.clientWidth, 1060) - 12.9 * rem) / 31);
    pen.font = `550 ${.72 * rem}px Inter, sans-serif`;

    const rows = document.createDocumentFragment();
    for (let m = 1; m <= 12; m++) {
      const n = daysIn(year, m), first = iso(year, m, 1), last = iso(year, m, n);
      const row = el("div", "lc-row" + (now.slice(0, 7) === first.slice(0, 7) ? " is-now" : ""));
      row.dataset.month = m;
      const lab = el("div", "lc-month", fmt(first, { month: "short" }));
      lab.title = fmt(first, { month: "long", year: "numeric" });
      row.append(lab);

      for (let d = 1; d <= 31; d++) {
        if (d > n) { const v = el("div", "lc-void"); v.style.gridColumn = d + 1; row.append(v); continue; }
        const day = iso(year, m, d), wd = new Date(ms(day)).getUTCDay();
        const c = el("button", "lc-day"); c.type = "button"; c.dataset.day = day; c.style.gridColumn = d + 1;
        c.append(el("span", "", d));
        let tip = longDay(day);
        if (wd === 0 || wd === 6) c.classList.add("is-we");
        if (holName[day]) { c.classList.add("is-hol"); tip += " · " + holName[day]; }
        if (shown("hol") && hol.half[day]) { c.classList.add("is-half"); tip += ` · ${t("lcEve")} ${hol.half[day]}, ${t("lcHalf")}`; }
        if (day === now) { c.classList.add("is-today"); c.setAttribute("aria-current", "date"); }
        c.title = tip; c.setAttribute("aria-label", tip);
        c.tabIndex = day === focusDay ? 0 : -1;
        row.append(c);
      }

      /* Pack the month's entries into lanes. A name too long for its bar runs
         on beside it, and the lane keeps that space free. */
      const segs = all.filter(e => e.start && e.start <= last && e.end >= first).map(e => {
        const a = e.start < first ? 1 : +e.start.slice(8), b = e.end > last ? n : +e.end.slice(8);
        const need = pen.measureText(e.title).width + 14, s = { e, a, b, from: a, to: b };
        if (need > (b - a + 1) * colW) {
          const k = Math.min(MAX_LABEL, Math.ceil(need / colW));
          if (b + k <= 31) { s.out = "right"; s.to = b + k; }
          else if (a - k >= 1) { s.out = "left"; s.from = a - k; }
        }
        return s;
      }).sort((x, y) => x.from - y.from || (y.to - y.from) - (x.to - x.from));
      const lanes = [];
      segs.forEach(s => {
        let i = lanes.findIndex(end => end < s.from);
        if (i < 0) i = lanes.push(0) - 1;
        lanes[i] = s.to; s.lane = i;
      });
      row.style.gridTemplateRows = `1.45rem repeat(${Math.max(1, lanes.length)}, auto) minmax(.45rem, 1fr)`;

      segs.forEach(s => {
        const b = bar(s.e, colOf);
        b.style.gridColumn = `${s.a + 1} / ${s.b + 2}`; b.style.gridRow = s.lane + 2;
        if (s.e.start < first) b.classList.add("is-cont");
        if (s.e.end > last) b.classList.add("is-more");
        if (s.out) {
          b.classList.add("is-solid"); b.firstChild.remove();
          const o = el("div", "lc-out" + (s.out === "left" ? " is-left" : "")); o.append(el("span", "", s.e.title));
          o.setAttribute("aria-hidden", "true");
          o.style.gridColumn = s.out === "right" ? `${s.b + 2} / ${s.to + 2}` : `${s.from + 1} / ${s.a + 1}`;
          o.style.gridRow = s.lane + 2;
          row.append(o);
        }
        if (s.e.id) {
          if (s.e.start >= first) { const h = el("i", "lc-edge lc-edge-s"); h.dataset.edge = "start"; b.append(h); }
          if (s.e.end <= last) { const h = el("i", "lc-edge lc-edge-e"); h.dataset.edge = "end"; b.append(h); }
        }
        row.append(b);
      });

      const some = el("div", "lc-some");
      state.items.filter(e => e.month === first.slice(0, 7) && shown(e.cat)).forEach(e => some.append(bar(e, colOf)));
      const add = el("button", "lc-add", "+ " + t("lcSome")); add.type = "button"; add.dataset.month = first.slice(0, 7);
      add.setAttribute("aria-label", t("lcSomeAdd") + " " + fmt(first, { month: "long" }));
      some.append(add); row.append(some);
      rows.append(row);
    }
    grid.replaceChildren(rows);
    $("#lc-year").value = year;
    const H = window.SITE_HOLIDAYS.moving.flatMap(h => h.first);
    $("#lc-hol-note").hidden = !shown("hol") || H.some(f => +f.slice(0, 4) === year);
    renderCats(colOf);
    if (hadFocus) { const c = grid.querySelector(`[data-day="${focusDay}"]`); if (c) c.focus({ preventScroll: true }); }
  }

  function bar(e, colOf) {
    const b = el("button", "lc-bar" + (e.id ? " is-mine" : "")); b.type = "button";
    b.append(el("span", "", e.title));
    b.style.setProperty("--c", colOf[e.cat]);
    const when = e.start ? range(e.start, e.end) : fmt(e.month + "-01", { month: "long", year: "numeric" });
    b.title = e.title + "\n" + when + (e.note ? "\n" + e.note : "");
    b.setAttribute("aria-label", e.title + ", " + when);
    if (e.id) b.dataset.id = e.id; else b.entry = e;
    return b;
  }

  function renderCats(colOf) {
    const box = $("#lc-cats"), kids = [];
    const chip = (id, name) => {
      const b = el("button", "lc-cat"); b.type = "button"; b.dataset.cat = id; b.title = t("lcCatTip");
      b.setAttribute("aria-pressed", String(shown(id))); b.style.setProperty("--c", colOf[id]);
      b.append(el("i"), name); kids.push(b);
    };
    state.cats.forEach(c => chip(c.id, catName(c)));
    const ed = el("button", "btn btn-ghost btn-sm", t("lcCatsEdit")); ed.type = "button"; ed.id = "lc-cats-edit"; ed.onclick = openCats;
    kids.push(ed, el("span", "lc-sep"));
    chip("conf", t("lcConf")); chip("hol", t("lcHol"));
    const f = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.cat : null;
    box.replaceChildren(...kids);
    if (f) box.querySelector(`[data-cat="${CSS.escape(f)}"]`)?.focus();
  }
  $("#lc-cats").addEventListener("click", ev => {
    const b = ev.target.closest("[data-cat]"); if (!b) return;
    const id = b.dataset.cat, every = [...state.cats.map(c => c.id), "conf", "hol"];
    if (ev.metaKey || ev.ctrlKey) {
      const solo = every.every(c => shown(c) === (c === id));
      state.hidden = solo ? [] : every.filter(c => c !== id);
    } else state.hidden = shown(id) ? [...state.hidden, id] : state.hidden.filter(h => h !== id);
    save();
  });

  /* ---------------------------------------------------------- mouse --- */
  /* One gesture for everything: across empty days it makes an entry, on an
     entry it moves it, on an entry's end it stretches it. Touch only taps,
     so that a finger can still scroll the page. */
  let drag = null, swallow = false;
  function dayAt(x, y) {
    const rows = [...grid.children];
    const row = rows.find(r => y < r.getBoundingClientRect().bottom) || rows[11];
    const cells = row.querySelectorAll(".lc-day");
    const i = [...cells].findIndex(c => x < c.getBoundingClientRect().right);
    return (cells[i < 0 ? cells.length - 1 : i]).dataset.day;
  }
  const overDays = x => x < grid.querySelector(".lc-some").getBoundingClientRect().left;
  function target(day) {
    const e = drag.item;
    if (!e) return day < drag.from ? [day, drag.from] : [drag.from, day];
    if (e.month) return [day, day];
    if (drag.edge === "start") return [day > e.end ? e.end : day, e.end];
    if (drag.edge === "end") return [e.start, day < e.start ? e.start : day];
    const by = diff(drag.from, day);
    return [addDays(e.start, by), addDays(e.end, by)];
  }
  const paint = r => grid.querySelectorAll(".lc-day").forEach(c => c.classList.toggle("is-sel", !!r && c.dataset.day >= r[0] && c.dataset.day <= r[1]));

  grid.addEventListener("pointerdown", ev => {
    swallow = false;
    if (ev.button !== 0 || ev.pointerType === "touch") return;
    const b = ev.target.closest(".lc-bar"), c = ev.target.closest(".lc-day");
    if (b && b.dataset.id) drag = { item: state.items.find(e => e.id === b.dataset.id), edge: ev.target.dataset.edge, bar: b };
    else if (c) drag = {};
    else return;
    drag.x = ev.clientX; drag.y = ev.clientY; drag.from = dayAt(ev.clientX, ev.clientY);
  });
  window.addEventListener("pointermove", ev => {
    if (!drag) return;
    if (!drag.on) {
      if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 5) return;
      drag.on = true; if (drag.bar) drag.bar.classList.add("is-dragging");
    }
    drag.to = drag.item && drag.item.month && !overDays(ev.clientX) ? null : target(dayAt(ev.clientX, ev.clientY));
    paint(drag.to);
  });
  function endDrag(commit) {
    const g = drag; drag = null;
    if (!g || !g.on) return;
    swallow = true; setTimeout(() => { swallow = false; });   // only the click this very drag ends in
    paint(null);
    if (g.bar) g.bar.classList.remove("is-dragging");
    if (!commit || !g.to) return;
    if (!g.item) { openEntry({ start: g.to[0], end: g.to[1] }); return; }
    if (g.item.start === g.to[0] && g.item.end === g.to[1]) return;
    delete g.item.month; g.item.start = g.to[0]; g.item.end = g.to[1];
    save();
  }
  window.addEventListener("pointerup", () => endDrag(true));
  window.addEventListener("pointercancel", () => endDrag(false));
  grid.addEventListener("click", ev => {
    if (swallow) { swallow = false; return; }
    const b = ev.target.closest(".lc-bar"), c = ev.target.closest(".lc-day"), a = ev.target.closest(".lc-add");
    if (b) b.dataset.id ? openEntry(state.items.find(e => e.id === b.dataset.id)) : openInfo(b.entry);
    else if (c) openEntry({ start: c.dataset.day, end: c.dataset.day });
    else if (a) openEntry({ month: a.dataset.month });
  });

  /* ------------------------------------------------------- keyboard --- */
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && drag) endDrag(false); });
  grid.addEventListener("keydown", ev => {
    const c = ev.target.closest(".lc-day"); if (!c) return;
    const d = c.dataset.day, y = +d.slice(0, 4), m = +d.slice(5, 7), dd = +d.slice(8);
    const inMonth = k => k < 1 || k > 12 ? d : iso(y, k, Math.min(dd, daysIn(y, k)));
    const to = { ArrowLeft: () => addDays(d, -1), ArrowRight: () => addDays(d, 1), ArrowUp: () => inMonth(m - 1), ArrowDown: () => inMonth(m + 1),
                 Home: () => iso(y, m, 1), End: () => iso(y, m, daysIn(y, m)) }[ev.key];
    if (!to) return;
    ev.preventDefault();
    const next = grid.querySelector(`[data-day="${to()}"]`); if (!next) return;
    c.tabIndex = -1; next.tabIndex = 0; focusDay = next.dataset.day; next.focus();
  });

  /* ---------------------------------------------------- entry dialog --- */
  const dlg = $("#lc-dlg"), form = $("#lc-form"), F = form.elements;
  let editing = null;
  function syncSome() {
    const s = F.some.checked;
    form.querySelectorAll("[data-when]").forEach(l => { l.hidden = (l.dataset.when === "month") !== s; l.style.display = l.hidden ? "none" : ""; });
  }
  function openEntry(e) {
    editing = e.id ? e : null;
    $("#lc-dlg-title").textContent = t(editing ? "lcEntryEdit" : "lcEntryNew");
    F.cat.replaceChildren(...state.cats.map(c => new Option(catName(c), c.id)), new Option(t("lcConf"), "conf"), new Option(t("lcHol"), "hol"));
    F.mon.replaceChildren(...Array.from({ length: 12 }, (_, i) => new Option(fmt(iso(2027, i + 1, 1), { month: "long" }), pad(i + 1))));
    const visible = state.cats.find(c => shown(c.id)) || state.cats[0];
    F.title.value = e.title || ""; F.cat.value = e.cat || visible.id; F.note.value = e.note || "";
    F.some.checked = !!e.month;
    const day = e.start || (e.month ? e.month + "-01" : today());
    F.start.value = day; F.end.value = e.end || day;
    F.mon.value = day.slice(5, 7); F.yr.value = +day.slice(0, 4);
    $("#lc-del").hidden = !editing;
    $("#lc-restore").hidden = !(editing && isSite(e.id) && state.items.includes(e)); $("#lc-err").textContent = "";
    syncSome(); dlg.showModal(); F.title.focus();
  }
  F.some.addEventListener("change", syncSome);
  F.start.addEventListener("change", () => { if (F.start.value && (!F.end.value || F.end.value < F.start.value)) F.end.value = F.start.value; });
  form.addEventListener("submit", ev => {
    ev.preventDefault();
    const o = { id: editing ? editing.id : uid(), title: F.title.value.trim(), cat: F.cat.value };
    if (!o.title) { F.title.value = ""; form.reportValidity(); return; }
    if (F.some.checked) {
      o.month = `${F.yr.value}-${F.mon.value}`;
      if (!isMonth(o.month)) { F.yr.focus(); return; }
    } else {
      o.start = F.start.value; o.end = F.end.value || o.start;
      if (!isDay(o.start)) { $("#lc-err").textContent = t("lcErrStart"); return; }
      if (o.end < o.start) { $("#lc-err").textContent = t("lcErrDates"); return; }
    }
    if (F.note.value.trim()) o.note = F.note.value.trim();
    const i = editing ? state.items.findIndex(e => e.id === editing.id) : -1;
    if (editing && i < 0 && ["title", "cat", "start", "end", "note"].every(k => (o[k] || "") === (editing[k] || ""))) { dlg.close(); return; }
    if (i >= 0) state.items[i] = o; else state.items.push(o);
    state.hidden = state.hidden.filter(h => h !== o.cat);   // never save into a hidden category unseen
    dlg.close(); save();
  });
  $("#lc-del").addEventListener("click", () => {
    const before = JSON.stringify(state);
    state.items = state.items.filter(e => e.id !== editing.id);
    if (isSite(editing.id) && !state.removed.includes(editing.id)) state.removed.push(editing.id);
    dlg.close(); save(); toast(t("lcDeleted"), before);
  });
  $("#lc-restore").addEventListener("click", () => {
    const before = JSON.stringify(state);
    state.items = state.items.filter(e => e.id !== editing.id);
    state.removed = state.removed.filter(k => k !== editing.id);
    dlg.close(); save(); toast(t("lcRestored"), before);
  });
  $("#lc-new").addEventListener("click", () => {
    const d = +today().slice(0, 4) === year ? today() : iso(year, 1, 1);
    openEntry({ start: d, end: d });
  });

  /* ------------------------------------------- conferences, holidays --- */
  let info = null;
  $("#lc-info-edit").addEventListener("click", () => {
    const d = info.edition, tr = lang() === "tr";
    const note = d ? [info.full, d.city + ", " + ((tr && d.countryTr) || d.country), tr ? d.noteTr : d.noteEn, d.url].filter(Boolean).join("\n") : "";
    $("#lc-info").close();
    openEntry({ id: info.key, title: info.title, cat: info.cat, start: info.start, end: info.end, note });
  });
  function openInfo(e) {
    info = e;
    const box = $("#lc-info-body"), kids = [el("p", "", range(e.start, e.end))];
    $("#lc-info-title").textContent = e.full || e.title;
    if (e.edition) {
      const d = e.edition, tr = lang() === "tr";
      if (e.isDeadline) kids[0].prepend(t("lcDeadlineOf") + ": ");
      kids.push(el("p", "", d.city + ", " + ((tr && d.countryTr) || d.country)));
      const note = tr ? d.noteTr : d.noteEn; if (note) kids.push(el("p", "", note));
      const p = el("p");
      if (d.url) { const a = el("a", "", t("lcSite")); a.href = d.url; a.target = "_blank"; a.rel = "noopener"; p.append(a, " · "); }
      const a = el("a", "", t("lcAllConf")); a.href = "conferences.html"; p.append(a); kids.push(p);
    }
    box.replaceChildren(...kids); $("#lc-info").showModal();
  }

  /* ----------------------------------------------------- categories --- */
  function openCats() { drawCats(); $("#lc-cat-dlg").showModal(); }
  function drawCats() {
    const back = $("#lc-restore-all"), n = state.removed.length;
    back.hidden = !n; back.textContent = t("lcRestoreAll")(n);
    $("#lc-cat-list").replaceChildren(...state.cats.map(c => {
      const r = el("div", "lc-catrow"), i = el("input"); i.type = "text"; i.maxLength = 60; i.value = catName(c); i.setAttribute("aria-label", t("lcCatName"));
      i.addEventListener("change", () => { if (i.value.trim() !== catName(c)) { c.name = i.value.trim(); save(); } i.value = catName(c); });
      const sw = el("div", "lc-swatches");
      for (let n = 1; n <= 8; n++) {
        const b = el("button"); b.type = "button"; b.style.setProperty("--c", colour(n)); b.setAttribute("aria-label", t("lcColour") + " " + n);
        b.setAttribute("aria-pressed", String(c.color === n)); b.onclick = () => { c.color = n; save(); drawCats(); }; sw.append(b);
      }
      const x = el("button", "btn btn-ghost btn-sm", t("lcDelete")); x.type = "button"; x.disabled = state.cats.length < 2;
      x.onclick = () => {
        const before = JSON.stringify(state);
        state.cats = state.cats.filter(k => k !== c); state.hidden = state.hidden.filter(h => h !== c.id);
        state.items.forEach(e => { if (e.cat === c.id) e.cat = state.cats[0].id; });
        save(); $("#lc-cat-dlg").close(); toast(t("lcCatDeleted"), before);
      };
      r.append(i, sw, x); return r;
    }));
  }
  $("#lc-restore-all").addEventListener("click", () => { state.removed = []; save(); drawCats(); });
  $("#lc-cat-add").addEventListener("click", () => {
    const used = state.cats.map(c => c.color), free = [5, 6, 1, 2, 3, 7, 4, 8].find(n => !used.includes(n)) || 1;
    state.cats.push({ id: uid(), name: t("lcCatNew"), color: free }); save(); drawCats();
    const i = $("#lc-cat-list").lastElementChild.querySelector("input"); i.focus(); i.select();
  });

  /* -------------------------------------------------- export, import --- */
  $("#lc-export").addEventListener("click", () => {
    const a = el("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: "application/json" }));
    a.download = `linear-calendar-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
  });
  let incoming = null;
  $("#lc-import").addEventListener("click", () => $("#lc-file").click());
  $("#lc-file").addEventListener("change", async ev => {
    const f = ev.target.files[0]; ev.target.value = ""; if (!f) return;
    incoming = null; try { incoming = clean(JSON.parse(await f.text())); } catch (e) { /* reported below */ }
    if (!incoming) { toast(t("lcImpBad")); return; }
    $("#lc-imp-text").textContent = t("lcImpText")(incoming.items.length, state.items.length);
    $("#lc-imp-dlg").showModal();
  });
  function finishImport(next) {
    const before = JSON.stringify(state); state = next; $("#lc-imp-dlg").close(); save(); toast(t("lcImported"), before);
  }
  $("#lc-imp-replace").addEventListener("click", () => finishImport(incoming));
  $("#lc-imp-merge").addEventListener("click", () => {
    const by = (a, b) => [...new Map([...a, ...b].map(x => [x.id, x])).values()];
    finishImport({ v: 1, cats: by(state.cats, incoming.cats), items: by(state.items, incoming.items), hidden: state.hidden,
      removed: [...new Set([...state.removed, ...incoming.removed])] });
  });

  /* ---------------------------------------------------------- toast --- */
  let toastTimer;
  function toast(msg, before) {
    const box = $("#lc-toast"), b = box.querySelector("button");
    box.querySelector("span").textContent = msg; b.hidden = !before; box.hidden = false;
    b.onclick = () => { state = JSON.parse(before); box.hidden = true; save(); };
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { box.hidden = true; }, 9000);
  }

  /* ----------------------------------------------------------- year --- */
  function go(y) {
    if (!(y >= 1900 && y <= 2100)) { $("#lc-year").value = year; return; }
    year = y; history.replaceState(null, "", "#" + y); render();
  }
  $("#lc-prev").addEventListener("click", () => go(year - 1));
  $("#lc-next").addEventListener("click", () => go(year + 1));
  $("#lc-year").addEventListener("change", ev => go(Math.floor(+ev.target.value)));
  $("#lc-today").addEventListener("click", () => {
    focusDay = null; go(new Date().getFullYear());
    grid.querySelector(".is-today")?.scrollIntoView({ block: "center", inline: "center" });
  });
  $("#lc-print").addEventListener("click", () => window.print());
  window.addEventListener("hashchange", () => { const y = hashYear(); if (y && y !== year) { year = y; render(); } });

  document.querySelectorAll("dialog [data-close]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
  window.addEventListener("storage", ev => { if (ev.key === KEY && !drag) { state = load(); render(); } });
  document.addEventListener("langchange", render);
  let width = 0;
  new ResizeObserver(() => { if (grid.clientWidth !== width && !drag) { width = grid.clientWidth; render(); } }).observe(grid);
  render();
  if (document.fonts) document.fonts.ready.then(render);
  if (trouble) toast(t(trouble));
})();
