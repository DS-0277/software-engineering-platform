/* Tools inside the lessons of chapter 4 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('big-result', {
    kind: 'shelf',
    room: 40,
task: 'The question: <b>"When was my last repair, and what was done?"</b> Put on the shelf what the tool should give back.',
items: [
  { id: 'rules', t: 'Rules and tools', n: 4, c: 'walnut', k: 'fixed', note: 'Always there.', fixed: true },
  { id: 'raw', t: 'The whole customer file, as it comes from the database', n: 34, c: 'rose', k: 'result', note: 'Every field, 61 repairs since 2014, three of them with photos as text.', on: true },
  { id: 'last', t: 'The last three repairs: date, work, price', n: 1, c: 'moss', k: 'result', note: 'Three lines that a person could read out.' },
  { id: 'more', t: '"58 older ones. Ask with before=2026-03-02 for more."', n: 1, c: 'teal', k: 'hint', note: 'Says that there is more, and how to get it.' },
  { id: 'ids', t: 'Internal numbers and timestamps', n: 6, c: 'plum', k: 'result', note: 'uuid, etag, created_by_user_id ...' }],
result: function (h) { if (h.over) return { t: 'Too much', p: 'It doesn\'t fit.', tone: 'bad' }; if (h.on('raw')) return { t: 'Right in the end, but expensive', p: 'Pip finds the repair on the third try. In the two steps before, it read out one from 2019. And all of it goes along in every further step.', tone: 'mid' }; if (!h.on('last')) return { t: 'No answer', p: 'There\'s nothing here that Pip could answer with.', tone: 'bad' }; if (!h.on('more')) return { t: 'Right, until somebody asks for more', p: '"And in 2024?" Pip says: "You had three repairs." It doesn\'t know that there are more.', tone: 'mid' }; return h.on('ids') ? { t: 'Good, with ballast', p: 'The internal numbers don\'t help anybody here.', tone: 'mid' } : { t: 'Just right', p: '"In November: new brake pads, $49." And if Lin asks about 2024, Pip knows how to get it.', tone: 'good' }; },
    goals: [
      { t: 'The answer is right, short, and Pip knows that there is more', f: function (s, h) { return (h.tone === 'good'); } }
    ],
    solution: `- raw
+ last
+ more`
  });
})();
