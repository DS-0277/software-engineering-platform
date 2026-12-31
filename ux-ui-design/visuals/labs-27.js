/* Tools inside the lessons of chapter 27 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('one-all', {
    kind: 'frame',
    design: `component tag frame pad="4 10" radius=4 fill=sand
  label text "Tag" size=14 weight=600
s frame w=340 pad=16 gap=14 title="Sailings"
  a frame dir=row justify=between align=center w=fill
    a1 text "09:40 Alder" weight=700
    a2 use of=tag label="on time"
  b frame dir=row justify=between align=center w=fill
    b1 text "10:15 Tern" weight=700
    b2 use of=tag label="9 places left"
  c frame dir=row justify=between align=center w=fill
    c1 text "11:30 Rowan" weight=700
    c2 use of=tag label="on time"
  d frame dir=row justify=between align=center w=fill
    d1 text "12:00 Alder" weight=700
    d2 use of=tag label="cancelled"
  e frame dir=row justify=between align=center w=fill
    e1 text "13:10 Tern" weight=700
    e2 use of=tag label="on time"`,
    can: { tag: ['fill', 'radius', 'pad'], label: ['size', 'weight', 'color'] }, lock: ['s', 'a', 'b', 'c', 'd', 'e', 'a1', 'b1', 'c1', 'd1', 'e1', 'a2', 'b2', 'c2', 'd2', 'e2'],
    goals: [
      { t: 'Give the component <code>tag</code> round corners of 12 or more', f: function (s, h) { return (+h.p('a2', 'radius') >= 12 && +h.p('e2', 'radius') >= 12); } },
      { t: 'Give it another colour', f: function (s, h) { return (h.p('b2', 'fill') !== '#e8d9ba' && h.p('b2', 'fill') !== 'sand'); } }
    ],
    done: 'Five tags changed, and you only touched one. The words stayed, because each instance has its own.',
    solution: `tag radius=14
tag fill=mint`
  });

  DESK.lab('var-table', {
    kind: 'frame',
    design: `var accent #17695f
s frame w=340 pad=16 gap=14 title="Ticket"
  h frame dir=row justify=between align=center w=fill
    h1 icon name=back color=$accent alt="Back"
    h2 text "Edit" color=$accent weight=600
  t text "Your ticket" size=24 weight=700
  l frame fill=$accent h=4 w=fill radius=2
  c frame fill=sand pad=14 radius=10 w=fill
    c1 text "Alder, 09:40"
  b button "Show code" fill=$accent w=fill
  k text "Change sailing" color=$accent`,
    can: {}, vars: ['accent'], check: ['contrast'],
    goals: [
      { t: 'Choose a plum tone, <code>#5c3559</code> for example', f: function (s, h) { return (/^#[4-7]/.test(String(h.v('accent'))) && h.con('h2') >= 4.5); } }
    ],
    done: 'One value, five places. And the checker looks after the contrast at the same time.',
    solution: `var accent #5c3559`
  });

  DESK.lab('hifi-play', {
    kind: 'frame',
    design: `home frame w=340 h=430 pad=16 gap=12 title="Home"
  t text "Where to?" size=26 weight=700
  a frame dir=row justify=between align=center fill=sand pad=14 radius=10 w=fill
    a1 text "Alder"
    a2 text "$12"
  b frame dir=row justify=between align=center fill=sand pad=14 radius=10 w=fill to=tern
    b1 text "Tern"
    b2 text "$18"
  i img kind=island h=120 w=fill radius=10 alt="Tern"
tern frame w=340 h=430 pad=16 gap=12 title="Tern"
  z icon name=back to=home alt="Back"
  u text "Tern, 10:15" size=24 weight=700
  v text "Pier 1, 9 places free"
  x text "What's included?" color=teal weight=600 to=info
  y button "Pay $18" w=fill kind=main to=done
info frame w=340 h=430 pad=16 gap=12 fill=dusk title="Overlay"
  o frame fill=paper radius=14 pad=16 gap=10 w=fill
    o1 text "Included" size=20 weight=700
    o2 text "The crossing, one bag, and a seat on deck. Bicycles cost $3."
    o3 button "Close" kind=second w=fill to=back
done frame w=340 h=430 pad=16 gap=14 align=center title="Ticket"
  d1 icon name=check size=48 color=teal
  d2 text "You're going to Tern!" size=22 weight=700
  d3 text "LF-4827, pier 1, 10:15"`,
    play: 'home',
    goals: [
      { t: 'Open "What\'s included?" and close it again', f: function (s, h) { return (h.path.indexOf('info') > 0 && h.path.lastIndexOf('tern') > h.path.indexOf('info')); } },
      { t: 'Buy the ticket', f: function (s, h) { return (h.path.indexOf('done') > 0); } }
    ],
    done: 'Four screens, five links. That\'s enough for a test with real people.',
    solution: `tap b
tap x
tap o3
tap y`
  });
})();
