/* King page: leaderboard and statistics over assets/data/king.js.
   Everything shown is worked out from the per-deal counts at page load.      */
(function () {
  "use strict";

  const CON = window.SITE_KING_CONTRACTS, PL = window.SITE_KING_PLAYERS;
  const tr = () => Site.lang() === "tr";
  const t = (en, trk) => (tr() ? trk : en);
  const $ = id => document.getElementById(id);
  const nf = (n, d) => new Intl.NumberFormat(tr() ? "tr-TR" : "en-GB",
    { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).format(Math.abs(n));
  const signed = (n, d) => (n > 0 ? "+" : n < 0 ? "−" : "") + nf(n, d);
  const day = (s, opts) => new Date(s + "T12:00:00Z").toLocaleDateString(tr() ? "tr-TR" : "en-GB",
    opts || { day: "numeric", month: "long", year: "numeric" });
  const conName = k => t(CON[k].en, CON[k].tr);
  const SUITS = { maca: ["♠", "spades", "maça"], kupa: ["♥", "hearts", "kupa"], karo: ["♦", "diamonds", "karo"], sinek: ["♣", "clubs", "sinek"] };
  const suitName = s => t(SUITS[s][1], SUITS[s][2]);
  const PENALTIES = Object.keys(CON).filter(k => CON[k].pts < 0);

  /* ------------------------------------------------------------ figures -- */
  const games = window.SITE_KING_GAMES.map(g => {
    const run = g.players.map(() => 0);
    const deals = g.deals.map(([by, type, n, suit, fix], i) => {
      const pts = g.players.map((p, j) => (fix && fix[p] != null ? fix[p] : n[j] * CON[type].pts));
      pts.forEach((v, j) => { run[j] += v; });
      const taken = n.reduce((a, b) => a + b, 0);
      return { no: i + 1, by, type, suit, n, pts, run: run.slice(), taken, fix, open: taken !== CON[type].items || !!fix };
    });
    const total = {};
    g.players.forEach((p, j) => { total[p] = run[j]; });
    return { date: g.date, players: g.players, deals, total, sheet: g.sheet };
  });

  const stats = Object.keys(PL).map(p => {
    const s = { p, games: 0, wins: 0, out: 0, total: 0, koz: 0, pen: 0, best: null, worst: null,
                by: {}, own: [0, 0], other: [0, 0] };
    PENALTIES.forEach(k => { s.by[k] = 0; });
    games.forEach(g => {
      const j = g.players.indexOf(p);
      if (j < 0) return;
      const v = g.total[p];
      s.games++; s.total += v;
      if (v === Math.max(...Object.values(g.total))) s.wins++;
      if (v >= 0) s.out++;
      s.best = s.best == null ? v : Math.max(s.best, v);
      s.worst = s.worst == null ? v : Math.min(s.worst, v);
      g.deals.forEach(d => {
        if (d.type === "koz") {
          s.koz += d.pts[j];
          const side = d.by === p ? s.own : s.other;
          side[0] += d.n[j]; side[1]++;
        } else { s.pen += d.pts[j]; s.by[d.type] += d.pts[j]; }
      });
    });
    return s;
  }).filter(s => s.games).sort((a, b) => b.total - a.total || b.wins - a.wins);

  const dot = p => `<i class="kg-dot" style="background:${PL[p].color}"></i>`;
  const who = p => `<span class="kg-who">${dot(p)}${PL[p].name}</span>`;
  let current = 0;

  /* -------------------------------------------------------- leaderboard -- */
  function drawBoard() {
    const head = ["#", t("Player", "Oyuncu"), t("Total", "Toplam"), t("Games", "Oyun"), t("Won", "Birincilik"),
      t("Finished ≥ 0", "Çıktı"), t("Average", "Ortalama"), t("Best", "En iyi"), t("Worst", "En kötü"),
      t("Trumps", "Koz"), t("Penalties", "Ceza")];
    $("kg-board").innerHTML = "<thead><tr>" + head.map((h, i) => `<th scope="col" class="${i > 1 ? "num" : ""}">${h}</th>`).join("") +
      "</tr></thead><tbody>" + stats.map((s, i) => `<tr>
        <td class="mono">${i + 1}</td><th scope="row">${who(s.p)}</th>
        <td class="num kg-total">${signed(s.total)}</td><td class="num">${s.games}</td><td class="num">${s.wins}</td>
        <td class="num">${s.out}</td><td class="num">${signed(s.total / s.games)}</td>
        <td class="num">${signed(s.best)}</td><td class="num">${signed(s.worst)}</td>
        <td class="num">${signed(s.koz)}</td><td class="num">${signed(s.pen)}</td></tr>`).join("") + "</tbody>";
  }

  /* Records name everyone who shares them. */
  function drawBand() {
    const rec = () => ({ v: null, who: [] });
    const hi = rec(), koz = rec(), bad = rec();
    const put = (r, v, better, label) => {
      if (r.v == null || better(v, r.v)) { r.v = v; r.who = [label]; }
      else if (v === r.v) r.who.push(label);
    };
    const more = (a, b) => a > b, less = (a, b) => a < b;
    games.forEach(g => {
      const d8 = day(g.date, { day: "numeric", month: "short", year: "numeric" });
      g.players.forEach((p, j) => {
        put(hi, g.total[p], more, `${PL[p].name}, ${d8}`);
        g.deals.forEach(d => {
          if (d.type === "koz") put(koz, d.n[j], more, `${PL[p].name}, ${d8}`);
          else put(bad, d.pts[j], less, `${PL[p].name}, ${CON[d.type].tr}, ${d8}`);
        });
      });
    });
    const cell = (n, l, r) => `<div class="stat"><span class="stat-num">${n}</span><span class="stat-label">${[l].concat(r ? r.who : []).join("<br>")}</span></div>`;
    $("kg-band").innerHTML =
      cell(games.length, t("Games played", "Oynanan parti")) +
      cell(signed(hi.v), t("Highest final score", "En yüksek parti skoru"), hi) +
      cell(koz.v, t("Most tricks in one trump deal", "Tek kozda en çok el"), koz) +
      cell(signed(bad.v), t("Heaviest single penalty", "Tek elde en ağır ceza"), bad);
  }

  /* ------------------------------------------------------- running totals -- */
  function svgEl(name, attrs, parent) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function drawRace(g) {
    const mount = $("kg-race"), figure = mount.closest(".figure");
    mount.innerHTML = ""; $("kg-race-legend").innerHTML = "";
    const W = 720, H = 340, m = { top: 14, right: 96, bottom: 34, left: 48 };
    const iw = W - m.left - m.right, ih = H - m.top - m.bottom, N = g.deals.length;
    const all = g.deals.flatMap(d => d.run).concat(0);
    const step = 500, lo = Math.floor(Math.min(...all) / step) * step, hi = Math.ceil(Math.max(...all) / step) * step;
    const x = i => m.left + (i / N) * iw, y = v => m.top + ih - ((v - lo) / (hi - lo)) * ih;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "group",
      "aria-label": t("Running total of each player after every deal", "Her elden sonra oyuncuların toplam puanı") }, mount);
    for (let v = lo; v <= hi; v += step) {
      svgEl("line", { class: v === 0 ? "kg-zero" : "grid-line", x1: m.left, x2: m.left + iw, y1: y(v), y2: y(v) }, svg);
      svgEl("text", { class: "tick-label", x: m.left - 8, y: y(v) + 3.5, "text-anchor": "end" }, svg).textContent = signed(v) || "0";
    }
    [1, 5, 10, 15, 20].filter(i => i <= N).forEach(i => {
      svgEl("text", { class: "tick-label", x: x(i), y: H - 14, "text-anchor": "middle" }, svg).textContent = i;
    });
    const ends = g.players.map((p, j) => {
      const pts = [[x(0), y(0)]].concat(g.deals.map((d, i) => [x(i + 1), y(d.run[j])]));
      svgEl("path", { d: "M" + pts.map(q => q.map(c => c.toFixed(1)).join(",")).join("L"), fill: "none",
        stroke: PL[p].color, "stroke-width": 2, "stroke-linejoin": "round" }, svg);
      const e = pts[N];
      svgEl("circle", { cx: e[0], cy: e[1], r: 3.5, fill: PL[p].color }, svg);
      return { p, y: e[1] };
    }).sort((a, b) => a.y - b.y);
    ends.forEach((e, i) => {
      if (i && e.y - ends[i - 1].y < 13) e.y = ends[i - 1].y + 13;
      svgEl("text", { class: "value-label", x: m.left + iw + 9, y: e.y + 3.5 }, svg).textContent =
        `${PL[e.p].name} ${signed(g.total[e.p])}`;
    });
    // one hover column per deal, reading out all four players
    g.deals.forEach((d, i) => {
      const r = svgEl("rect", { class: "kg-hit", x: x(i + .5), y: m.top, width: iw / N, height: ih }, svg);
      const order = g.players.map((p, j) => j).sort((a, b) => d.run[b] - d.run[a]);
      Charts.bindMark(r, figure, () => `<b>${d.no}. ${CON[d.type].tr}${d.suit ? " " + SUITS[d.suit][0] : ""}</b><br>` +
        order.map(j => `${dot(g.players[j])}${PL[g.players[j]].name} ${signed(d.run[j]) || 0} <span class="t-sub">(${signed(d.pts[j]) || 0})</span>`).join("<br>"));
      r.setAttribute("aria-label", `${d.no}. ${conName(d.type)}: ` + order.map(j => `${PL[g.players[j]].name} ${d.run[j]}`).join(", "));
    });
    Charts.legend($("kg-race-legend"), g.players.map(p => ({ color: PL[p].color, label: PL[p].name })));
  }

  /* ---------------------------------------------------------- score sheet -- */
  function drawSheet(g) {
    const rows = g.deals.map(d => `<tr${d.open ? ' class="kg-open"' : ""}>
      <td class="mono">${d.no}</td><td>${PL[d.by].name}</td>
      <td>${CON[d.type].tr}${d.suit ? ` <span title="${suitName(d.suit)}" aria-label="${suitName(d.suit)}">${SUITS[d.suit][0]}</span>` : ""}${d.open ? ' <b class="kg-flag">?</b>' : ""}</td>` +
      d.pts.map((v, j) => `<td class="num${g.players[j] === d.by ? " kg-caller" : ""}">${v ? `<small>(${d.n[j]})</small> ${signed(v)}` : "–"}<span>${signed(d.run[j]) || 0}</span></td>`).join("") + "</tr>");
    $("kg-sheet").innerHTML = `<thead><tr><th scope="col">#</th><th scope="col">${t("Caller", "Seçen")}</th><th scope="col">${t("Contract", "Oyun")}</th>` +
      g.players.map(p => `<th scope="col" class="num">${who(p)}</th>`).join("") + "</tr></thead><tbody>" + rows.join("") +
      `</tbody><tfoot><tr><td></td><td></td><th scope="row">${t("Final", "Sonuç")}</th>` +
      g.players.map(p => `<td class="num kg-total">${signed(g.total[p]) || 0}</td>`).join("") + "</tr></tfoot>";

    const notes = [];
    g.deals.filter(d => d.open).forEach(d => {
      let s = t(`Deal ${d.no} (${CON[d.type].tr}): the sheet records ${d.taken} of ${CON[d.type].items}.`,
                `${d.no}. el (${CON[d.type].tr}): kâğıtta ${CON[d.type].items} yerine ${d.taken} yazıyor.`);
      if (d.fix) Object.keys(d.fix).forEach(p => {
        const c = d.n[g.players.indexOf(p)];
        s += " " + t(`${PL[p].name} has (${c}) but ${signed(d.fix[p])}; the points are kept as written.`,
                     `${PL[p].name} için (${c}) ama ${signed(d.fix[p])} yazıyor; puan yazıldığı gibi bırakıldı.`);
      });
      notes.push(s);
    });
    g.players.forEach((p, j) => {
      if (g.sheet && g.sheet[j] !== g.total[p]) notes.push(
        t(`${PL[p].name}: the sheet ends on ${signed(g.sheet[j])}; adding the deals up gives ${signed(g.total[p])}.`,
          `${PL[p].name}: kâğıtta sonuç ${signed(g.sheet[j])}; eller toplanınca ${signed(g.total[p])} çıkıyor.`));
    });
    $("kg-notes").innerHTML = notes.length
      ? `<h4>${t("Differences from the paper sheet", "Kâğıtla farklar")}</h4><ul>` + notes.map(n => `<li>${n}</li>`).join("") + "</ul>" : "";
  }

  /* ------------------------------------------------------------ penalties -- */
  function drawPenalties() {
    const max = Math.max(1, ...stats.flatMap(s => PENALTIES.map(k => -s.by[k])));
    $("kg-pen").innerHTML = `<thead><tr><th scope="col">${t("Contract", "Oyun")}</th>` +
      stats.map(s => `<th scope="col" class="num">${who(s.p)}</th>`).join("") + "</tr></thead><tbody>" +
      PENALTIES.map(k => `<tr><th scope="row">${conName(k)}</th>` + stats.map(s =>
        `<td class="num" style="background:color-mix(in srgb, var(--series-8) ${Math.round(-s.by[k] / max * 45)}%, transparent)">${signed(s.by[k]) || 0}</td>`).join("") + "</tr>").join("") +
      `</tbody><tfoot><tr><th scope="row">${t("All penalties", "Toplam ceza")}</th>` +
      stats.map(s => `<td class="num kg-total">${signed(s.pen) || 0}</td>`).join("") + "</tr></tfoot>";
  }

  function drawTrumps() {
    const avg = a => (a[1] ? nf(a[0] / a[1], 1) : "–");
    $("kg-koz").innerHTML = `<thead><tr><th scope="col">${t("Player", "Oyuncu")}</th><th scope="col" class="num">${t("Own call", "Kendi kozu")}</th>
      <th scope="col" class="num">${t("Others' call", "Başkasının kozu")}</th><th scope="col" class="num">${t("Points", "Puan")}</th></tr></thead><tbody>` +
      stats.slice().sort((a, b) => b.koz - a.koz).map(s =>
        `<tr><th scope="row">${who(s.p)}</th><td class="num">${avg(s.own)}</td><td class="num">${avg(s.other)}</td><td class="num">${signed(s.koz) || 0}</td></tr>`).join("") + "</tbody>";
  }

  /* ----------------------------------------------------------------- page -- */
  function drawGame() {
    const g = games[current];
    $("kg-pick").innerHTML = games.map((x, i) =>
      `<option value="${i}"${i === current ? " selected" : ""}>${day(x.date)}</option>`).join("");
    drawRace(g); drawSheet(g);
  }
  function draw() { drawBand(); drawBoard(); drawGame(); drawPenalties(); drawTrumps(); }

  $("kg-pick").addEventListener("change", e => { current = +e.target.value; Charts.hideTip(); drawGame(); });
  document.addEventListener("langchange", draw);
  if (window.Site) draw();
})();
