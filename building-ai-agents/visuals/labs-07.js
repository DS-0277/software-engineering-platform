/* Tools inside the lessons of chapter 7 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('clear-out', {
    kind: 'shelf',
    room: 100,
task: 'Pip has been talking to Lin for half an hour. There are still a chain, a loan bike and an appointment to settle. Bring it <b>under 45k</b> without losing anything Lin would miss.',
items: [
  { id: 'rules', t: 'Rules and tools', n: 9, c: 'walnut', k: 'fixed', note: 'Always there.', fixed: true },
  { id: 'cal', t: 'Calendar of the whole month', n: 26, c: 'teal', k: 'result', note: 'Read 20 minutes ago. Two bookings have been made since.', on: true, short: 1, lost: 'Nothing: it can be read again, and then it\'s up to date.' },
  { id: 'cat', t: 'Catalogue of chains', n: 31, c: 'mustard', k: 'result', note: 'Lin has chosen CH-11 long ago.', on: true, short: 1, lost: 'Nothing important: the choice stands in the conversation.' },
  { id: 'wish', t: 'What Lin has said', n: 6, c: 'rose', k: 'user', note: '"Not before 14:00, I work mornings." "At most $60." "I need a loan bike."', on: true, short: 1, lost: 'The $60 and "not before 14:00".' },
  { id: 'err', t: 'Failed booking with its error', n: 4, c: 'persimmon', k: 'error', note: '"No booking on 7 January: company outing."', on: true, short: 1, lost: 'That 7 January is out. Pip will try it again.' },
  { id: 'ok', t: 'Rosa\'s answer', n: 2, c: 'plum', k: 'result', note: '"Loan bike is fine, but only the blue one."', on: true }],
result: function (h) { if (h.over) return { t: 'Too much', p: 'It doesn\'t fit.', tone: 'bad' }; var g = function (i) { return h.on(i) && !h.short(i); }; if (!g('wish')) return { t: 'Pip suggests 9:00', p: 'Lin has said twice: not before 14:00. That was in what you\'ve taken away.', tone: 'bad' }; if (!h.on('ok')) return { t: 'Pip promises the red loan bike', p: 'Rosa had said: only the blue one.', tone: 'bad' }; if (!g('err')) return { t: 'Pip tries 7 January again', p: 'The error was a finding: it doesn\'t work on this day.', tone: 'mid' }; if (h.used > 45) return { t: 'Still a lot of ballast', p: 'Large, old, and could be read again at any time. What does that apply to?', tone: 'mid' }; if (g('cal')) return { t: 'An old calendar', p: 'Two of the free times aren\'t free any more.', tone: 'mid' }; return { t: 'Light and complete', p: 'What can be fetched again is gone. What Lin and Rosa have said is there.', tone: 'good' }; },
    goals: [
      { t: 'Under 45k, and nothing important is missing', f: function (s, h) { return (h.tone === 'good' && h.used <= 45); } }
    ],
    solution: `~ cal
~ cat`
  });
})();
