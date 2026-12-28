/* Tools inside the lessons of chapter 4 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('one-page-brief', {
    kind: 'doc',
    title: 'Product brief: Plant Clinic',
facts: '<b>From four weeks of discovery</b><ul><li>People with a sick plant can\'t get through at the busiest times. About 12 calls a day are lost.</li><li>One booking in ten is lost or stands there twice.</li><li>Trial by email: 34 photos in one week, Lena could help with 22 of them without a visit.</li><li>Rosa would be happy if, half a year after the start, at most <b>1 booking in 100</b> goes wrong and <b>80%</b> of the photos are answered within one working day.</li><li>Wishes that came up: chat, videos, a shop, recognising diseases with AI. Nobody needs them for the start.</li></ul>',
parts: [
  { id: 'who', label: 'For whom?', hint: 'The people, and in which situation', rows: 2, need: [[['customer', 'owner', 'people'], 'The people with the plant'], [['paul', 'front desk', 'lena'], 'And those who work with it at the clinic'], [{ max: 45 }, 'Short: at most 45 words']] },
  { id: 'problem', label: 'Which problem?', hint: 'What gets in the way today?', rows: 2, need: [[{ number: true }, 'A number from discovery'], [{ not: ['app', 'website', 'web page', 'database'] }, 'No solution in this part']] },
  { id: 'goal', label: 'How do we know that it works?', hint: 'By when, how much?', rows: 3, need: [[{ all: [['1 in 100', '1%', 'one in a hundred', '1 booking in 100']] }, 'The number for wrong bookings'], [{ all: ['80'] }, 'The number for answered photos'], [['half a year', 'six months', 'november', '6 months'], 'By when']] },
  { id: 'out', label: 'What do we leave out?', hint: 'At least two wishes that have to wait', rows: 2, need: [[(t) => ['chat', 'video', 'shop', 'ai'].filter((w) => new RegExp('\\b' + w, 'i').test(t)).length >= 2, 'At least two things from the wish list'], [['first version', 'for now', 'later', 'at first', 'not yet', 'start'], 'It says that it\'s about the first version']] }
],
check: ['Paul would recognise himself in it', 'It would help me to say no to a wish'],
    solution: `who: Customers whose plant is ill and who want to know soon what to do. And Lena and Paul, who help them at the clinic.
problem: At the busiest times nobody gets through: about 12 calls a day are lost. One booking in ten is lost or stands there twice.
goal: Half a year after the start, at most 1 booking in 100 goes wrong, and 80% of all photos are answered within one working day.
out: Not in the first version: chat, videos, a shop, and recognising diseases with AI.`
  });

  DESK.lab('prototype-tool', {
    kind: 'stack',
    text: `<p>Rule out what can't meet a need, then weigh the rest. The scores are for a small team.</p>`,
    crits: [['quick', 'Quick', 'From the idea to the first test'], ['real', 'Feels real', 'Does it behave like a phone?'], ['learn', 'Easy to learn', 'Can Hana use it too?'], ['share', 'Easy to share', 'Send a link to others'], ['cheap', 'Cheap', '']],
options: [
  { id: 'paper', n: 'Paper and pencil', note: 'Draw, cut, move', s: { quick: 5, real: 1, learn: 5, share: 1, cheap: 5 } },
  { id: 'figma', n: 'Figma', note: 'Widely used, in the browser', s: { quick: 3, real: 4, learn: 3, share: 5, cheap: 3 } },
  { id: 'penpot', n: 'Penpot', note: 'Open source, can run on your own server', s: { quick: 3, real: 4, learn: 3, share: 4, cheap: 5 } },
  { id: 'balsamiq', n: 'Balsamiq', note: 'Looks drawn on purpose', s: { quick: 4, real: 2, learn: 5, share: 4, cheap: 3 } },
  { id: 'code', n: 'A real page in code', note: 'HTML and a little JavaScript', s: { quick: 1, real: 5, learn: 1, share: 4, cheap: 4 } }
],
needs: [
  { id: 'phone', t: 'Two of the five customers live far away and try it on their own phone', no: { paper: 'Paper can\'t be sent as a link. For the three people nearby it would be wonderful.' }, yes: { balsamiq: 'It can share a link that people can click through.' } },
  { id: 'days', t: 'The first test is in three days, and two more versions follow in the same week', no: { code: 'Building and rebuilding it properly in code takes too long for three versions in a week.' } }
],
can: ['out', 'weight', 'pick'], weights: { quick: 0, real: 0, learn: 0, share: 0, cheap: 0 }, why: 'Why this one? And what would you use paper for all the same?',
    goals: [
      { t: 'Rule out what can\'t meet a need', f: function (s, h) { return (h.needsDone); } },
      { t: 'Weigh the rest, so that there\'s one winner', f: function (s, h) { return (h.needsDone && !!h.top && h.left.length === 3); } },
      { t: 'Pick one and give a reason', f: function (s, h) { return (h.needsDone && h.pick && h.why >= 6); } }
    ],
    hint: 'Two needs, two that fall out: one can\'t be sent, one takes too long.',
    solution: `out paper phone
out code days
weight quick 4
weight share 5
weight real 3
weight learn 2
weight cheap 1
pick figma
why Two customers get a link on their phone. Paper is still best for our own first ideas.`
  });
})();
