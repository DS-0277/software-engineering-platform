/* Tools inside the lessons of chapter 17 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('draw-the-real-process', {
    kind: 'board',
    cards: `P1 | Fern | task | - | To do
P2 | Olive tree | task | - | Doing | Noor | text=Text is being written.
P3 | Lavender | task | - | Doing | Lee | text=Text is finished. Waiting for a photo since Monday.
P4 | Fig | task | - | Doing | Lee | text=Text is finished. Waiting for a photo since Tuesday.
P5 | Rosemary | task | - | Doing | Noor | text=Photo and text are there. Ida has to have a look at it.
P6 | Cactus | task | - | Doing | Lee | text=Photo and text are there. Ida has to have a look at it.
P7 | Mint | task | - | Done`,
    columns: 'To do | Doing | Done', can: ['move', 'columns'],
    goals: [
      { t: 'There are at least two new columns between "Doing" and "Done"', f: function (s, h) { return (h.cols.length >= 5 && h.cols[h.cols.length - 1] === 'Done'); } },
      { t: 'P3 and P4 are together in a waiting column, P5 and P6 in another', f: function (s, h) { return (h.col('P3') === h.col('P4') && h.col('P5') === h.col('P6') && h.col('P3') !== h.col('P5') && ['P3','P5'].every(i => !['To do','Doing','Done'].includes(h.col(i)))); } },
      { t: 'Only what somebody\'s really working on is still under "Doing"', f: function (s, h) { return (h.in('Doing').join() === 'P2'); } }
    ],
    ask: [
      { q: 'What does the board show now that you couldn\'t see before?', options: [['That you need more people for the texts', 'Texts aren\'t what\'s missing.'], ['That Lee and Noor work slowly', 'One of the six cards is being worked on. The others are waiting for somebody else.'], ['That four of five cards that were "in progress" are waiting, two for a photo, two for Ida', 'Now you know what to ask: who takes photos, and could Ida look every morning for five minutes?']], answer: 2 }
    ],
    hint: 'Name the columns after what\'s being waited for, for example "Waits for photo".',
    solution: `column Waits for photo after Doing
column Waits for Ida after Waits for photo
move P3 to Waits for photo
move P4 to Waits for photo
move P5 to Waits for Ida
move P6 to Waits for Ida`
  });

  DESK.lab('move-one-person', {
    kind: 'sim',
    meters: { done: ['Plants online', 0, '', 0, 80], pile: ['Pile in front of the photo', 6, '', 0, 40], mood: ['Mood', 60] },
scenes: {
  a: { t: 'Week 1', p: 'Texts are finished quickly, and they\'re piling up in front of Lee, who takes the photos. What do you change?', c: [
    { a: 'Nothing yet. Everybody should do what they\'re best at.', e: 'done+8 pile+12 mood-5', r: '8 online, 18 in the pile. Lee has stopped saying good morning.' },
    { a: 'Mina writes a program that suggests texts: 20 a week!', e: 'done+8 pile+32 mood-10', r: 'The texts are wonderful. They\'re lying in a pile of 38.' },
    { a: 'You watch Lee for a morning: what does he do that others could do?', e: 'done+10 pile+6 mood+10', f: 'seen', r: 'He carries plants, wipes pots, looks for the key, names the files. Of six hours, he takes photos for two.' } ] },
  b: { t: 'Week 3', p: 'The photo is the bottleneck. What now?', c: [
    { a: 'Noor carries, wipes and names the files. Lee only takes photos.', e: 'done+18 pile-4 mood+10', if: 'seen', r: 'From 4 to 9 a week. Without a camera, without a course, without a cent.' },
    { a: 'Buy a better camera for $1,900.', e: 'done+9 pile+8 mood+5', r: 'Beautiful pictures. But the key is still missing.' },
    { a: 'Lee should work on Saturdays.', e: 'done+11 pile+6 mood-25', r: 'Two weeks go well. Then he\'s ill.' } ] },
  c: { t: 'Week 5', p: 'Noor asks: "Should I go on writing texts? There are ten in front of the photo."', who: 'Noor', c: [
    { a: '"Yes, get a head start."', e: 'done+14 pile+10', r: 'A head start that nobody can use. Three texts are out of date by the time the photo comes.' },
    { a: '"Not until there are fewer than five. Help Lee until then, or learn to take photos."', e: 'done+20 pile-6 mood+5', f: 'two', r: 'Two can take photos now. 10 a week. And nobody ever has to look for the key again.' } ] },
  d: { t: 'Week 7', p: 'The photo is running. Now there\'s a pile in front of Ida, who approves on Fridays. What do you do?', c: [
    { a: 'Speed up the photo further. It was the bottleneck, after all.', e: 'done+10', r: 'It was. It has moved on, and you\'re still polishing the old place.' },
    { a: 'Ask Ida: every morning, five minutes, over coffee?', e: 'done+22 mood+10', r: 'The pile is gone in three days. "It\'s much better for me too," says Ida.' },
    { a: 'Publish without approval.', e: 'done+22 mood-15', r: 'Quick. On Tuesday the price of the olive tree is $4 instead of $40.' } ] },
  end: { t: 'After eight weeks' }
},
ends: [
  [function (m) { return m.done >= 60 && m.mood >= 60; }, 'good', 'All online', 'You found the narrow place, used it well, held back everything else, and moved on when it moved on. Nobody worked more.'],
  [function (m) { return m.done >= 45; }, 'mixed', 'Almost', 'Some of the effort went into places that weren\'t narrow at all.'],
  [function () { return true; }, 'bad', 'The pile has won', 'Everybody was busy. But the number online depends only on the narrowest place.']
],
    goals: [
      { t: 'At least 60 plants are online', f: function (s, h) { return (h.over && h.m.done >= 60); } },
      { t: 'The mood is 60 or better', f: function (s, h) { return (h.over && h.m.mood >= 60); } }
    ],
    hint: 'First look, then relieve the narrow place of everything that others could do.',
    solution: `3
1
2
2`
  });

  DESK.lab('everything-is-urgent', {
    kind: 'board',
    cards: `U1 | Orders aren't arriving in the shop | bug | - | To do | | class=urgent; text=Since 9:15 no order has reached the shop. Customers are standing at the counter.
U2 | Sign for the festival | task | - | To do | | class=urgent; text=The festival is on 15 May. The printer needs ten days.
U3 | Different font | task | - | To do | | class=urgent; text=Omar would find it nicer.
U4 | Renew the certificate | task | - | To do | | class=urgent; text=Runs out on 30 April. After that nobody can open the app.
U5 | New filter for the list | story | - | To do | | class=urgent; text=Ida asked for it twice.
U6 | Practise restoring the backup | task | - | To do | | class=urgent; text=Never been done. Nothing has happened so far.
U7 | Text for the fern | task | - | To do | | class=urgent; text=The old one is a bit long.
U8 | Move to the new server | task | - | To do | | class=urgent; text=The old one runs for at least another year.`,
    view: 'backlog', columns: 'To do | Doing | Done', can: ['edit', 'order'], fields: [['class', ['urgent', 'date', 'standard', 'some day']]], extra: ['class'],
    goals: [
      { t: 'Exactly one card is still "urgent", the right one', f: function (s, h) { return (h.order.filter(i => h.card(i).class === 'urgent').join() === 'U1'); } },
      { t: 'The two with a real date have the class "date"', f: function (s, h) { return (['U2','U4'].every(i => h.card(i).class === 'date')); } },
      { t: 'The three normal wishes are "standard"', f: function (s, h) { return (['U3','U5','U7'].every(i => h.card(i).class === 'standard')); } },
      { t: 'Two are important without being urgent: "some day"', f: function (s, h) { return (['U6','U8'].every(i => h.card(i).class === 'some day')); } },
      { t: 'The urgent one is at the very top, followed by the two with a date', f: function (s, h) { return (h.order[0] === 'U1' && h.order.slice(1, 3).sort().join() === 'U2,U4' && h.card('U2').class === 'date'); } }
    ],
    ask: [
      { q: 'Today\'s 20 April. The certificate runs out on the 30th, and it takes a day. The sign needs ten days for printing before 15 May. Which of the two first?', options: [['Neither, they aren\'t urgent yet', 'They will be. In exactly ten days, at eight in the evening.'], ['The sign, the festival is important', 'It has until 5 May.'], ['The certificate. But both can still be begun in peace this week, and that\'s what the class is for', 'Whoever begins in time has no emergency.']], answer: 2 }
    ],
    hint: 'Open a card to read the note and change the class.',
    solution: `set U2 class = date
set U4 class = date
set U3 class = standard
set U5 class = standard
set U7 class = standard
set U6 class = some day
set U8 class = some day
top U2
top U4
top U1`
  });
})();
