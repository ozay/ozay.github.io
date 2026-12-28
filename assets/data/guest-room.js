/* ---------------------------------------------------------------------------
   The guest room: one entry per quarter, newest first.

     quarter   "YYYY-Qn", the quarter in which the nights were stayed
     guests    [name, nights], one row per guest, most recent stay first:
               on equal nights the first one listed wins.
               Use null while the nights are not counted; then the order of
               the rows is the ranking.

   The winner of a quarter names the room for the next one. The page switches
   names by date. An entry with `guests: []` is a quarter without guests, which
   leaves the room without a name; a missing entry shows as not recorded.

   This file is public: names and nights only, no dates of stay.
--------------------------------------------------------------------------- */

window.SITE_GUEST_ROOM = [
  { quarter: "2026-Q4", guests: [["Erdem Demir", null]] },
  { quarter: "2026-Q3", guests: [["Nergis Tablı", null]] }
];
