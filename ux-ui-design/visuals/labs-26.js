/* Tools inside the lessons of chapter 26 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('wrap-lab', {
    kind: 'frame',
    design: `s frame w=340 pad=16 gap=14 title="Islands"
  t text "Where to?" size=24 weight=700
  g frame dir=row wrap=yes gap=12 w=fill
    a frame fill=mint pad=14 radius=10 w=140 gap=4
      a1 text "Alder" weight=700
      a2 text "35 min"
    b frame fill=peach pad=14 radius=10 w=140 gap=4
      b1 text "Rowan" weight=700
      b2 text "50 min"
    c frame fill=sky pad=14 radius=10 w=140 gap=4
      c1 text "Tern" weight=700
      c2 text "75 min"
    d frame fill=butter pad=14 radius=10 w=140 gap=4
      d1 text "Round trip" weight=700
      d2 text "3 hours"
    e frame fill=blush pad=14 radius=10 w=140 gap=4
      e1 text "Night trip" weight=700
      e2 text "Saturdays"`,
    can: { g: ['gap'], a: ['w'], b: ['w'], c: ['w'], d: ['w'], e: ['w'] }, widths: [320, 900], check: ['outside'],
    goals: [
      { t: 'Drag it to 800 pixels or more', f: function (s, h) { return (s.width >= 800); } }
    ],
    done: 'See how many fit in the row? Nobody drew that. At 340 there are two, at 800 all five.',
    solution: `width 860`
  });
})();
