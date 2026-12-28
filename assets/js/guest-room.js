/* Guest room page: who the room is named after, from assets/data/guest-room.js. */
(function () {
  "use strict";

  const DATA = window.SITE_GUEST_ROOM;
  const tr = () => Site.lang() === "tr";
  const t = (en, trk) => (tr() ? trk : en);
  const $ = id => document.getElementById(id);

  /* A quarter is counted as year * 4 + (0 to 3), so neighbours differ by one. */
  const parse = s => +s.slice(0, 4) * 4 + (+s.slice(6) - 1);
  const label = q => t(`Q${q % 4 + 1} ${Math.floor(q / 4)}`, `${Math.floor(q / 4)} ${q % 4 + 1}. çeyrek`);
  const day = d => d.toLocaleDateString(tr() ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const first = q => new Date(Math.floor(q / 4), q % 4 * 3, 1);
  const last = q => new Date(Math.floor(q / 4), q % 4 * 3 + 3, 0);
  const today = new Date();
  const now = today.getFullYear() * 4 + Math.floor(today.getMonth() / 3);

  /* Sorting is stable, so a tie stays in file order: most recent stay first. */
  const ranked = e => (e.guests.some(g => g[1] == null) ? e.guests : e.guests.slice().sort((a, b) => b[1] - a[1]));
  const entries = DATA.map(e => ({ q: parse(e.quarter), guests: ranked(e) })).sort((a, b) => b.q - a.q);
  const entry = q => entries.find(e => e.q === q);
  const nights = n => t(`${n} ${n === 1 ? "night" : "nights"}`, `${n} gece`);

  function door(q, heading, note, missing) {
    const e = entry(q - 1), win = e && e.guests[0];
    const name = win ? win[0] : e && q <= now ? t("No name", "İsimsiz") : missing;
    return `<div class="figure gr-door"><p class="eyebrow">${heading}</p>
      <p class="gr-name${win ? "" : " is-empty"}">${name}</p><p class="muted">${note}</p></div>`;
  }

  function draw() {
    $("gr-doors").innerHTML =
      door(now, t("The room now", "Odanın şimdiki adı"),
        t(`Until ${day(last(now))}`, `${day(last(now))} tarihine kadar`), t("Not recorded", "Kayıt yok")) +
      door(now + 1, t("In the lead", "Önde giden"),
        t(`For the name from ${day(first(now + 1))}`, `${day(first(now + 1))} itibarıyla verilecek isim için`), t("Nobody yet", "Henüz kimse"));

    $("gr-table").innerHTML = `<thead><tr><th scope="col">${t("Quarter", "Çeyrek")}</th><th scope="col">${t("Guests", "Misafirler")}</th>
      <th scope="col">${t("Room named for", "İsmin geçerli olduğu dönem")}</th></tr></thead><tbody>` +
      entries.map(e => `<tr><th scope="row">${label(e.q)}${e.q === now ? ` <small>${t("(in progress)", "(sürüyor)")}</small>` : ""}</th><td>` +
        (e.guests.map((g, i) => `<div${i ? "" : ' class="kg-total"'}>${g[0]}${g[1] == null ? "" : ", " + nights(g[1])}</div>`).join("") || t("No guests", "Misafir yok")) +
        `</td><td>${label(e.q + 1)}</td></tr>`).join("") + "</tbody>";
  }

  document.addEventListener("langchange", draw);
  if (window.Site) draw();
})();
