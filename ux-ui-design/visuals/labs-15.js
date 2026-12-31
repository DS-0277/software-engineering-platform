/* Tools inside the lessons of chapter 15 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('see-as-they', {
    kind: 'frame',
    design: `s frame w=340 pad=16 gap=12 title="The harbour map"
  t text "Which pier?" size=22 weight=700
  a frame dir=row gap=12 align=center
    a1 frame w=44 h=30 fill=#4f8f3a radius=4
    a2 text "Pier 1, green"
  b frame dir=row gap=12 align=center
    b1 frame w=44 h=30 fill=#b5622a radius=4
    b2 text "Pier 2, orange"
  c frame dir=row gap=12 align=center
    c1 frame w=44 h=30 fill=#a83a32 radius=4
    c2 text "Pier 3, red"
  d frame dir=row gap=12 align=center
    d1 frame w=44 h=30 fill=#2f6791 radius=4
    d2 text "Pier 4, blue"
  e text "\\"Go to the green sign!\\"" size=17`,
    eyes: true, can: {}
  });

  DESK.lab('two-modes', {
    kind: 'frame',
    design: `var ground #f6ecd8 dark:#1f1a16
var card #e8d9ba dark:#33291f
var ink #2e241b dark:#f3e7cf
var soft #6a5642 dark:#c9b697
var action #17695f dark:#7cc7b8
var onaction #fff8ea dark:#10302b
s frame w=340 pad=16 gap=14 fill=$ground title="Ticket"
  t text "Your ferry to Alder" size=20 weight=700 color=$ink
  c frame pad=16 gap=4 fill=$card radius=12
    time text "06:10" size=44 weight=700 color=$ink
    p text "Pier 2, arrives 06:45" color=$soft
  b button "Show ticket" w=fill fill=$action color=$onaction`,
    modes: ['base', 'dark'], check: ['contrast'], can: {}
  });
})();
