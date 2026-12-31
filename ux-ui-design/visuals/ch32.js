/* Pictures and small labs of chapter 32 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;
var BOX = 'box-sizing:border-box;border-radius:10px;padding:10px 12px;color:#2e241b;border:1px solid #cdb68a;';

BENCH.judge('measure-builder', {
items: [
  { q: 'Goal: "People can buy a ticket quickly." What do you measure?', options: [['Visitors per day', 'More visitors can also mean that everybody has to come three times.'], ['Median time from the start to the ticket', 'Exactly the goal. Before: 9 minutes, goal: under 3.'], ['How long people stay on the page', 'Longer can be bad here.']], answer: 1 },
  { q: 'Goal: "Nobody has to call because of the weather any more."', options: [['Calls "Is it sailing?" per day', 'Before: 40. Goal: under 15. Bea has a tally list.'], ['Number of likes for the storm message', 'Nobody presses "like" in a storm.'], ['All calls together', 'It might get better because of quite different things.']], answer: 0 },
  { q: 'Goal: "Whoever starts finishes."', options: [['Tickets sold', 'Also depends on the sunshine.'], ['Share of people who finish a booking that they\'ve begun', 'Before: 46 of 100, goal: 70.'], ['Clicks on "Next"', 'Seven clicks are not a success.']], answer: 1 },
  { q: 'Goal: "Everybody can use it, Amara too."', options: [['The checking tool finds nothing', 'It finds only about a third of the obstacles.'], ['Average of all passengers', 'An average hides exactly the people it\'s about.'], ['Can people with a screen reader finish the task? In tests, twice a year', 'A task, with real people.']], answer: 2 },
  { q: 'Goal: "The app gives pleasure."', options: [['Opened how often per day?', 'Perhaps because it logs everybody out.'], ['One short question after buying, and the reasons in the reviews', 'Ask and read. Both together.'], ['Time spent in the app', 'It\'s a ferry app, not a film.']], answer: 1 }
],
end: 'The pattern: first the goal in words, then the sign by which one would notice it, then the number.'
});

UX.lab('sus-calculator', function (b) {
  var Q = ['I would like to use this system frequently.', 'I found it unnecessarily complex.', 'I thought it was easy to use.', 'I would need the support of a technical person.', 'The functions were well integrated.', 'There was too much inconsistency.', 'Most people would learn it very quickly.', 'I found it very cumbersome to use.', 'I felt very confident using it.', 'I needed to learn a lot before I could get going.'], A = Q.map(function () { return 3; }), art = el('div', { style: 'display:grid;gap:8px' }), out = el('div', { class: 'sf-r', 'aria-live': 'polite' }), bar = el('div', { style: 'height:100%;border-radius:9px;transition:width .25s' });
  function draw() { var s = A.reduce(function (n, a, i) { return n + (i % 2 ? 5 - a : a - 1); }, 0) * 2.5; bar.style.width = s + '%'; bar.style.background = s >= 80 ? '#4d6b2b' : s >= 68 ? '#17695f' : s >= 50 ? '#8f6207' : '#b04a1c'; out.innerHTML = '<b>' + s + ' points.</b> ' + (s >= 80 ? 'Very good. People recommend something like that.' : s >= 68 ? 'Above the average of many tested systems (about 68).' : s >= 50 ? 'Below the average of about 68. Something\'s in the way.' : 'Hard to use. Look at what people get stuck on.') + ' Careful: it isn\'t a percentage.'; }
  Q.forEach(function (q, i) { var o = el('b', { text: '3' }); art.appendChild(el('label', { style: BOX + 'display:block;background:' + (i % 2 ? '#ead9b5' : '#f6ecd8') }, [(i + 1) + '. ' + q + ' ', o, el('input', { type: 'range', min: 1, max: 5, value: 3, style: 'width:100%', 'aria-label': 'Answer ' + (i + 1), oninput: function (e) { A[i] = +e.target.value; o.textContent = e.target.value; draw(); } })])); });
  [art, el('div', { style: 'height:18px;border-radius:9px;background:#d8c194;overflow:hidden;margin-top:14px' }, [bar]), out].forEach(function (x) { b.appendChild(x); }); draw();
});

UX.tabs('two-stories', {
tabs: [
 ['The curve', '<svg viewBox="0 0 440 200" role="img" aria-label="Time on the timetable falls from 90 to 20 seconds" style="width:100%;max-width:480px;display:block;margin:0 auto"><rect width="440" height="200" rx="12" fill="#f6ecd8"/><line x1="50" y1="165" x2="420" y2="165" stroke="#7a5637" stroke-width="2"/><polyline points="60,40 120,44 180,38 240,42 270,130 330,136 400,134" fill="none" stroke="#17695f" stroke-width="5" stroke-linejoin="round"/><line x1="255" y1="20" x2="255" y2="165" stroke="#b04a1c" stroke-width="2" stroke-dasharray="6 5"/><text x="263" y="32" font-size="15" fill="#2e241b">new design</text><text x="60" y="26" font-size="15" fill="#2e241b">90 seconds</text><text x="340" y="122" font-size="15" fill="#2e241b">20 seconds</text><text x="60" y="186" font-size="15" fill="#2e241b">May</text><text x="370" y="186" font-size="15" fill="#2e241b">June</text></svg>', 'Time on the timetable. What do you think?'],
 ['Story 1', '<div style="background:#d3e5d6;border-radius:12px;padding:14px;color:#2e241b"><b>They find it at once.</b><br>Bookings: up. Calls: down. In the test: "Ah, there it is."</div>', 'Then 20 seconds are wonderful.', 'good'],
 ['Story 2', '<div style="background:#f0c9b0;border-radius:12px;padding:14px;color:#2e241b"><b>They give up.</b><br>Bookings: down. Calls: up. In the test: "I thought that was an advertisement."</div>', 'Then 20 seconds are an alarm. The same curve.', 'bad']
]
});

BENCH.dials('read-result', {
controls: [{ id: 'n', label: 'People per version', min: 50, max: 6000, step: 50, value: 200 }, { id: 'b', label: 'B: finish out of 100', min: 40, max: 60, step: 1, value: 50 }],
run: function (v) { var a = .46, q = v.b / 100, se = Math.sqrt(a * (1 - a) / v.n + q * (1 - q) / v.n) * 196, d = v.b - 46, lo = d - se, hi = d + se, sure = lo > 0 || hi < 0, p = function (x) { return Math.max(0, Math.min(100, (x + 25) / 50 * 100)); }; return { sure: sure, lo: lo, hi: hi, d: d, plain: true, html: '<div style="color:#2e241b;margin:10px 0"><div>The true difference probably lies somewhere here (in points):</div><div style="position:relative;height:34px;margin:8px 0;background:#d8c194;border-radius:8px;overflow:hidden"><div style="position:absolute;top:7px;height:20px;border-radius:6px;background:' + (sure ? '#17695f' : '#8f6207') + ';left:' + p(lo) + '%;width:' + Math.max(1, p(hi) - p(lo)) + '%"></div><div style="position:absolute;left:50%;top:0;height:34px;width:3px;background:#2e241b"></div></div><div style="display:flex;justify-content:space-between;font-size:15px"><span>B worse</span><span>equal</span><span>B better</span></div></div>', say: '<b>' + (d >= 0 ? '+' : '') + d + ' points, probably between ' + lo.toFixed(1) + ' and ' + hi.toFixed(1) + '.</b> ' + (sure ? (d > 0 ? 'The bar lies completely on the right of "equal": B is most probably better.' : 'The bar lies completely on the left: B is most probably worse.') : 'The bar touches "equal": it may also be chance. Go on collecting, or accept that the difference is small.') }; },
goals: [['A difference of 4 points or less that you may believe', function (v, r) { return r.sure && r.d > 0 && r.d <= 4; }], ['A difference of at least 5 points that may still be chance', function (v, r) { return !r.sure && r.d >= 5; }]], tries: [{ n: 3000, b: 50 }, { n: 200, b: 52 }]
});

BENCH.steps('two-paths', {
steps: [
  { t: 'January', p: 'Both start with the same budget.', cards: [['Big redesign', 'Concept', 'persimmon'], ['Small steps', 'Repair "Account": +6 points', 'teal']] },
  { t: 'April', p: 'The big one is drawn. The small ones have already helped passengers three times.', cards: [['Big redesign', 'Being built, nobody has seen it', 'persimmon'], ['Small steps', 'Prices, dog, bicycle: 12 fewer calls', 'teal']] },
  { t: 'July', p: 'In the middle of the season, nobody dares to switch over.', cards: [['Big redesign', 'Postponed until October', 'persimmon'], ['Small steps', 'One step was wrong, taken back after 2 days', 'mustard']] },
  { t: 'October', p: 'The big day. Everything\'s new at once.', cards: [['Big redesign', 'Bookings fall at first, nobody knows why', 'red'], ['Small steps', 'New timetable for 10% of the people, then for all', 'teal']] },
  { t: 'December', p: 'Both now look new. But only one path always knew what helped.', cards: [['Big redesign', 'Back where it was in January', 'mustard'], ['Small steps', 'Much better, without a big day', 'teal']] }
]
});

BENCH.judge('redesign-cases', {
items: [
  { q: 'The page is five years old, 74 of 100 finish the booking, marketing\'s bored by the look', options: [['Everything new', 'That would endanger 74 good percent.'], ['Freshen up type, colours and pictures, leave the ways as they are', 'New air, old habits.'], ['Do nothing', 'You may also look good.']], answer: 1 },
  { q: 'The old system is no longer supported from next year on, and can\'t do night colours, languages or large text', options: [['Start again, in parts, and test each one', 'A good reason, and a careful way.'], ['Repair it a bit more', 'On a foundation that\'s going away.'], ['Switch over everything on New Year\'s Eve', 'In the middle of the holidays, all at once.']], answer: 0 },
  { q: 'People can\'t find the ten-trip card', options: [['New website', 'With a cannon at a sparrow.'], ['One line on the page of prices, then measure', 'Small, quick, reversible.'], ['An app for ten-trip cards', 'Oh dear.']], answer: 1 },
  { q: 'After the switch, bookings fall by 8%', options: [['Wait, people will get used to it', 'Perhaps. But how will you know?'], ['Look at which step they\'re lost, watch five people, and if need be go back for everybody', 'That\'s what the way back is for.'], ['Blame the weather', 'Possible. Then measure that as well.']], answer: 1 }
],
end: 'Rule of thumb: as small as possible, as large as necessary, and always with a way back.'
});
})();
