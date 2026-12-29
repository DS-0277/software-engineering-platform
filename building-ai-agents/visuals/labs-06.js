/* Tools inside the lessons of chapter 6 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('pips-rules', {
    kind: 'doc',
    title: 'Rules for Pip',
facts: '<b>Rosa\'s notes</b><ul><li>"Pip is there so that Idris and Juno can keep repairing."</li><li>"No bookings for parts we don\'t have. People get angry when they come for nothing."</li><li>"Complaints and discounts: that\'s me."</li><li>"Look at the stock first, then the calendar."</li><li>"At the end, people should know day, time and price."</li><li>"If it doesn\'t know something, it should say so. Not make something up!"</li></ul>',
parts: [
  { id: 'role', label: 'Who you are and what for', rows: 2, need: [[['customer'], 'Whom it serves'], [['idris', 'juno', 'mechanic', 'repairing'], 'Whose day gets easier']] },
  { id: 'limits', label: 'What always holds, and why', rows: 3, need: [[['stock', 'part'], 'The rule about missing parts'], [['because', 'otherwise', 'so that'], 'A reason'], [['complaint'], 'Complaints'], [['discount'], 'Discounts']] },
  { id: 'way', label: 'How we work', rows: 2, need: [[function (t) { t = t.toLowerCase(); return t.indexOf('stock') >= 0 && t.indexOf('calendar') > t.indexOf('stock'); }, 'The stock before the calendar']] },
  { id: 'done', label: 'What finished looks like', rows: 2, need: [[['day'], 'The day'], [['time'], 'The time'], [['price'], 'The price']] },
  { id: 'stuck', label: 'When stuck', rows: 2, need: [[['know', 'sure'], 'What it does when it doesn\'t know something'], [['rosa'], 'Whom it asks']] }],
check: ['No capital letters for shouting', 'No fixed prices or dates', 'A stranger could start work with it'],
    solution: `role: You are Pip, the front desk agent of Spoke & Bell. You answer customers, so that Idris and Juno can keep repairing.
limits: Never book a repair if a part is not in stock, because people would come here for nothing. Complaints and discounts are for Rosa.
way: Look at the stock first, then at the calendar, then book.
done: The customer knows the day, the time and the price, and the booking has a number.
stuck: If you do not know something, say so and ask Rosa. Do not guess.`
  });

  DESK.lab('skill-shelf', {
    kind: 'shelf',
    room: 30,
task: 'A customer asks: <b>"I had an accident with my bike. Can you write something for my insurance?"</b>',
items: [
  { id: 'rules', t: 'Pip\'s rules', n: 2, c: 'walnut', k: 'fixed', note: 'Always there.', fixed: true },
  { id: 'labels', t: 'The labels of all folders', n: 1, c: 'teal', k: 'labels', note: 'insurance: write a damage report. warranty: check a claim. clubs: register several bikes ...' },
  { id: 'ins', t: 'Folder "insurance"', n: 5, c: 'moss', k: 'skill', note: 'Which details, which photos, what we never write (who is to blame).' },
  { id: 'war', t: 'Folder "warranty"', n: 6, c: 'mustard', k: 'skill', note: 'Two pages, for something else.', on: true },
  { id: 'club', t: 'Folder "clubs"', n: 8, c: 'plum', k: 'skill', note: 'Three pages, for something else.', on: true },
  { id: 'sum', t: 'Folder "summer sale"', n: 9, c: 'rose', k: 'skill', note: 'From last August.', on: true }],
result: function (h) { if (h.over) return { t: 'Too much', p: 'There\'s hardly any room for the conversation.', tone: 'bad' }; if (!h.on('labels') && !h.on('ins')) return { t: 'It doesn\'t know that there\'s a folder', p: 'Pip writes a friendly letter off the top of its head, and in it: "The other driver was clearly to blame." Rosa turns pale.', tone: 'bad' }; if (!h.on('ins')) return { t: 'It sees the label', p: 'Now it still has to open the folder.', tone: 'mid' }; if (h.on('war') || h.on('club') || h.on('sum')) return { t: 'Right, with ballast', p: 'It works. But folders for other jobs lie beside it and cost money at every step.', tone: 'mid' }; if (!h.on('labels')) return { t: 'Right this time', p: 'But for the next question, about warranty, it won\'t know that there\'s a folder.', tone: 'mid' }; return { t: 'Just right', p: 'All labels, one open folder. The report names details and photos, and says nothing about blame.', tone: 'good' }; },
    goals: [
      { t: 'A good report, and nothing unnecessary on the shelf', f: function (s, h) { return (h.tone === 'good'); } }
    ],
    solution: `- war
- club
- sum
+ labels
+ ins`
  });
})();
