/* Tools inside the lessons of chapter 12 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('clickable-booking', {
    kind: 'frame',
    design: `s frame w=340 pad=16 gap=12 title="1. Times"
  t text "To Alder, today" size=22 weight=700
  a frame border=ink pad=14 radius=8 dir=row justify=between align=center to=who
    a1 text "09:40" size=20 weight=700
    a2 text "52 places"
  b frame border=ink pad=14 radius=8 dir=row justify=between align=center to=full
    b1 text "10:15" size=20 weight=700
    b2 text "full"
who frame w=340 pad=16 gap=12 title="2. Who"
  wt text "Who's travelling?" size=22 weight=700
  w1 text "1 adult, $12"
  w2 button "On to paying" kind=main w=fill to=pay
  w3 button "Back to the times" kind=quiet w=fill to=s
full frame w=340 pad=16 gap=12 title="Full"
  ft text "The 10:15 is full" size=22 weight=700
  f1 text "The 11:30 still has 34 places."
  f2 button "Take the 11:30" kind=main w=fill to=who
  f3 button "Back to the times" kind=quiet w=fill to=s
pay frame w=340 pad=16 gap=12 title="3. Pay"
  pt text "Pay $12" size=22 weight=700
  p1 field "Card" value="Visa, ends in 27"
  p2 button "Pay $12" kind=main w=fill to=done
  p3 button "Back" kind=quiet w=fill to=who
done frame w=340 pad=16 gap=12 title="4. Ticket"
  dt text "09:40 from pier 2" size=26 weight=700
  d1 text "Your ticket is ready. Have a good trip!"`,
    play: 's', can: {}
  });
})();
