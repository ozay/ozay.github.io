/* ---------------------------------------------------------------------------
   King (the Turkish version, dejenere format), one entry per game played.

   SITE_KING_CONTRACTS  what each deal can be, points per item, and how many
                        items there are in a deal. `koz` is the only plus.
   SITE_KING_PLAYERS    key → name and chart colour. A colour belongs to a
                        player for good; do not reshuffle it by rank.
   SITE_KING_GAMES      newest first.

   Each game:
     date      YYYY-MM-DD
     players   four player keys, in the column order of the paper sheet
     deals     twenty rows, in order: [caller, contract, counts, trump suit]
               The first four are always penalties, never koz.
               `counts` is what each player took (the number in brackets on the
               sheet), in the column order. Points are worked out from it.
               A fifth item { player: points } overrides one player's points,
               for a sheet whose bracket and points disagree and cannot be
               settled.
     sheet     the final totals as written on paper, in the column order. The
               page lists any difference from the worked-out totals.

   A deal whose counts do not add up to the contract's `items` is marked on the
   page by itself.
--------------------------------------------------------------------------- */

window.SITE_KING_CONTRACTS = {
  el:    { en: "No tricks (El almaz)",             tr: "El almaz",    pts: -50,  items: 13 },
  kupa:  { en: "No hearts (Kupa almaz)",           tr: "Kupa almaz",  pts: -30,  items: 13 },
  erkek: { en: "No kings or jacks (Erkek almaz)",  tr: "Erkek almaz", pts: -60,  items: 8 },
  kiz:   { en: "No queens (Kız almaz)",            tr: "Kız almaz",   pts: -100, items: 4 },
  rifki: { en: "No king of hearts (Rıfkı)",        tr: "Rıfkı",       pts: -320, items: 1 },
  son2:  { en: "No last two tricks (Son iki)",     tr: "Son iki",     pts: -180, items: 2 },
  koz:   { en: "Trumps (Koz)",                     tr: "Koz",         pts: 50,   items: 13 }
};

window.SITE_KING_PLAYERS = {
  O: { name: "Özay",  color: "var(--series-1)" },
  C: { name: "Cemre", color: "var(--series-3)" },
  E: { name: "Erdem", color: "var(--series-2)" },
  K: { name: "Kılıç", color: "var(--series-7)" }
};

window.SITE_KING_GAMES = [
  {
    date: "2026-12-27",
    players: ["K", "E", "C", "O"],
    deals: [
      ["K", "kiz",   [1, 1, 0, 2]],
      ["E", "son2",  [0, 2, 0, 0]],
      ["C", "kiz",   [2, 1, 0, 1]],
      ["O", "kupa",  [0, 2, 1, 10]],
      ["K", "rifki", [0, 1, 0, 0]],
      ["E", "koz",   [1, 6, 3, 3], "sinek"],   // sheet had 12 tricks; Kılıç's added afterwards
      ["C", "son2",  [2, 0, 0, 0]],
      ["O", "kupa",  [9, 2, 1, 1]],
      ["K", "koz",   [6, 3, 2, 2], "kupa"],
      ["E", "rifki", [1, 0, 0, 0]],
      ["C", "erkek", [2, 2, 1, 3]],
      ["O", "erkek", [6, 0, 1, 1]],
      ["K", "koz",   [5, 2, 1, 5], "sinek"],
      ["E", "el",    [3, 1, 0, 9]],
      ["C", "koz",   [5, 2, 4, 2], "kupa"],
      ["O", "koz",   [1, 2, 8, 2], "sinek"],   // sheet: Kılıç 2, Erdem "(1) +100", Cemre 9
      ["K", "el",    [1, 6, 3, 3]],
      ["E", "koz",   [2, 6, 2, 3], "maca"],
      ["C", "koz",   [3, 4, 5, 1], "maca"],    // sheet: Kılıç 4, 14 tricks
      ["O", "koz",   [2, 5, 1, 5], "maca"]
    ],
    sheet: [-630, 30, 1020, -330]
  },
  {
    date: "2026-12-26",
    players: ["C", "O", "K", "E"],
    deals: [
      ["O", "son2",  [2, 0, 0, 0]],
      ["K", "erkek", [3, 3, 2, 0]],
      ["E", "son2",  [0, 0, 2, 0]],
      ["C", "kiz",   [0, 1, 3, 0]],
      ["O", "kupa",  [3, 0, 2, 8]],
      ["K", "rifki", [0, 1, 0, 0]],
      ["E", "koz",   [1, 1, 4, 7], "karo"],
      ["C", "kiz",   [0, 2, 0, 2]],
      ["O", "koz",   [2, 8, 2, 1], "kupa"],
      ["K", "koz",   [1, 4, 4, 4], "maca"],
      ["E", "rifki", [1, 0, 0, 0]],
      ["C", "el",    [0, 3, 6, 4]],
      ["O", "kupa",  [1, 4, 8, 0]],
      ["K", "erkek", [1, 1, 4, 2]],
      ["E", "el",    [1, 3, 6, 3]],
      ["C", "koz",   [7, 2, 0, 4], "sinek"],
      ["O", "koz",   [4, 3, 1, 5], "maca"],
      ["K", "koz",   [4, 1, 3, 5], "kupa"],
      ["E", "koz",   [3, 1, 3, 6], "karo"],
      ["C", "koz",   [4, 3, 3, 3], "kupa"]
    ],
    sheet: [210, -70, -920, 990]
  }
];
