/* Turkish public holidays, for the linear calendar (calendar.html).

   Fixed days repeat every year. The two religious holidays move, so their
   first days are listed; they come from the Diyanet's own yearly lists
   (vakithesaplama.diyanet.gov.tr, "Dini Günler Listesi", read 27 Dec 2026),
   which run to 2035. A year with nothing in `moving` shows the fixed days
   alone, and the page says so.

   Half days (from 13:00): the eve of each religious holiday, and 28 October. */
window.SITE_HOLIDAYS = {
  fixed: [
    { md: "01-01", en: "New Year's Day", tr: "Yılbaşı" },
    { md: "04-23", en: "National Sovereignty and Children's Day", tr: "Ulusal Egemenlik ve Çocuk Bayramı" },
    { md: "05-01", en: "Labour and Solidarity Day", tr: "Emek ve Dayanışma Günü" },
    { md: "05-19", en: "Commemoration of Atatürk, Youth and Sports Day", tr: "Atatürk'ü Anma, Gençlik ve Spor Bayramı" },
    { md: "07-15", en: "Democracy and National Unity Day", tr: "Demokrasi ve Millî Birlik Günü" },
    { md: "08-30", en: "Victory Day", tr: "Zafer Bayramı" },
    { md: "10-29", en: "Republic Day", tr: "Cumhuriyet Bayramı", eve: true }
  ],
  moving: [
    { en: "Ramazan Bayramı (Eid al-Fitr)", tr: "Ramazan Bayramı", days: 3,
      first: ["2026-03-20", "2027-03-09", "2028-02-26", "2029-02-14", "2030-02-04", "2031-01-24",
              "2032-01-14", "2033-01-02", "2033-12-23", "2034-12-12", "2035-12-01"] },
    { en: "Kurban Bayramı (Eid al-Adha)", tr: "Kurban Bayramı", days: 4,
      first: ["2026-05-27", "2027-05-16", "2028-05-05", "2029-04-24", "2030-04-13", "2031-04-02",
              "2032-03-22", "2033-03-11", "2034-03-01", "2035-02-18"] }
  ]
};
