/* Tools inside the lessons of chapter 3 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('wrong-sailing', {
    kind: 'frame',
    design: `list frame w=300 pad=16 gap=12 title="Sailings to Alder"
  l1 text "Sailings to Alder" size=20 weight=700
  l2 button "09:40 Heron" kind=second w=fill to=t1
  l3 button "10:15 Puffin" kind=second w=fill to=t2
t2 frame w=300 pad=16 gap=12 title="My ticket, 10:15"
  a1 text "Alder, 10:15" size=24 weight=700
  a2 text "Free to change until 10:05" size=15 color=soft
  a3 button "Change sailing" w=fill fill=teal to=ch
  a4 button "Cancel ticket, money back" kind=quiet to=gone
ch frame w=300 pad=16 gap=12 title="Change sailing"
  c1 text "Which one instead?" size=20 weight=700
  c2 button "09:40, 40 places" kind=second w=fill to=t1
  c3 button "11:30, 88 places" kind=second w=fill
  c4 button "Keep 10:15" kind=quiet to=t2
t1 frame w=300 pad=16 gap=12 title="My ticket, 09:40"
  b1 text "Alder, 09:40" size=24 weight=700
  b2 text "Changed. You paid nothing extra." size=15 color=moss
  b3 button "Undo" kind=second to=t2
gone frame w=300 pad=16 gap=12 title="Cancelled"
  g1 text "Ticket cancelled" size=20 weight=700
  g2 text "$12 are on their way back to your card." size=15
  g3 button "Undo" kind=second to=t2`,
    play: 't2',
    goals: [
      { t: 'Get the ticket for 09:40', f: function (s, h) { return (h.path.indexOf('t1') >= 0); } },
      { t: 'Then use "Undo" and see where it leads', f: function (s, h) { return (h.path.indexOf('t1') >= 0 && h.path.lastIndexOf('t2') > h.path.indexOf('t1')); } }
    ],
    solution: `tap a3
tap c2
tap b3`
  });
})();
