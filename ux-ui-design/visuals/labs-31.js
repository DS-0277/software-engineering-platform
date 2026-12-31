/* Tools inside the lessons of chapter 31 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('design-qa', {
    kind: 'frame',
    design: `s frame w=350 pad=16 gap=14 title="Built"
  h text "Sailings today" size=28 weight=700
  a frame fill=sand radius=10 pad=14 gap=4 w=fill
    a1 text "10:15 to Tern" weight=700 size=20
    a2 text "Pier 1, 9 places free" size=13
  c frame fill=sand radius=2 pad=14 gap=4 w=fill
    c1 text "11:30 to Rowan" weight=700 size=20
    c2 text "34 places free" size=17
  w frame fill=peach radius=10 pad=14 w=fill
    w1 text "14:00 isn't sailing" color=#d99a7a weight=700
  b button "Submit" kind=main h=32
  l text "All times" color=teal weight=600`,
    mark: {"a2":"13 instead of 17. Nobody at the pier can read that.","c":"Corner 2 instead of 10. The neighbouring card is right.","c2":"The pier is missing. Agreed: \"Pier 2, 34 places free\".","w1":"The colour's too light on this ground: contrast below 3 to 1.","b":"\"Submit\" instead of \"Buy ticket\", and 32 high instead of 48."},
    fine: {"h":"28, bold, as agreed.","a1":"Right.","l":"A link in our accent colour, as agreed."},
    find: 'Find all 5 deviations.'
  });
})();
