/* Pictures and small labs of chapter 31 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;

UX.tabs('two-timelines', {
tabs: [
 ['Over the wall', '<div style="display:grid;gap:8px"><div style="background:#e8c9cf;border-radius:10px;padding:10px 12px;color:#2e241b"><b>Weeks 1 to 5:</b> Noor designs. Theo hears: "It\'ll be great."</div><div style="background:#cfe0ea;border-radius:10px;padding:10px 12px;color:#2e241b"><b>Week 6:</b> 60 screens. Theo: "The seat map in real time? The harbour\'s system only updates every 15 minutes."</div><div style="background:#f0c9b0;border-radius:10px;padding:10px 12px;color:#2e241b"><b>Weeks 7 and 8:</b> 22 screens are drawn again.</div><div style="background:#cfe0ea;border-radius:10px;padding:10px 12px;color:#2e241b"><b>Weeks 9 and 10:</b> built in a hurry, nothing tested.</div></div>', 'The question would have taken five minutes. It came in week 6.', 'bad'],
 ['Together', '<div style="display:grid;gap:8px"><div style="background:#d3e5d6;border-radius:10px;padding:10px 12px;color:#2e241b"><b>Week 1:</b> Theo comes along to two interviews. "How often does the harbour send data?" "Every 15 minutes."</div><div style="background:#d3e5d6;border-radius:10px;padding:10px 12px;color:#2e241b"><b>Week 2:</b> sketches together. Theo suggests "9 places, as of 10:05".</div><div style="background:#cfe0ea;border-radius:10px;padding:10px 12px;color:#2e241b"><b>Weeks 3 to 8:</b> every week, one part is designed and one is built.</div><div style="background:#f0dca8;border-radius:10px;padding:10px 12px;color:#2e241b"><b>Weeks 9 and 10:</b> tested with passengers, repaired.</div></div>', 'The same people, the same time. Only the order\'s different.', 'good']
]
});

UX.lab('handover-list', function (b) {
  var L = [['The flow, with all branches', 4, 'What comes after paying? What if it\'s cancelled?'], ['All states: empty, loading, error, full', 6, 'What if there\'s no ferry today?'], ['The real words, including error messages', 3, 'What does the message say? Who translates it?'], ['Behaviour: tap, swipe, back, focus', 3, 'Does the sheet close when I tap beside it?'], ['Narrow, wide, large text', 2, 'What happens at 320?'], ['Components and variables with names', 1, 'Which grey is that?']], on = {}, art = el('div', { style: 'display:grid;gap:8px' }), bar = el('div', { style: 'height:100%;border-radius:10px;transition:width .3s' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  function draw() { var left = L.reduce(function (n, x, i) { return n + (on[i] ? 0 : x[1]); }, 0), nx = L.filter(function (x, i) { return !on[i]; })[0]; bar.style.width = left / 19 * 100 + '%'; bar.style.background = left > 9 ? '#b04a1c' : left > 3 ? '#c9971f' : '#4d6b2b'; say.innerHTML = '<b>' + left + ' of 19 questions left.</b> ' + (nx ? 'For example: "' + nx[2] + '"' : 'Theo starts building. And will still ask something. That\'s good.'); }
  L.forEach(function (x, i) { var c = el('input', { type: 'checkbox', onchange: function () { on[i] = c.checked; draw(); } }); art.appendChild(el('label', { style: 'display:flex;gap:10px;align-items:center;background:#f6ecd8;border:1px solid #cdb68a;border-radius:10px;padding:10px 12px;color:#2e241b;cursor:pointer' }, [c, el('span', { text: x[0], style: 'min-width:0' })])); });
  [art, el('div', { style: 'height:20px;border-radius:10px;background:#dcc597;overflow:hidden;margin:14px 0 0' }, [bar]), say].forEach(function (x) { b.appendChild(x); }); draw();
});

BENCH.talk('three-weeks', {
cases: [{ title: 'By the coffee machine', who: 'Theo, developer, likes good solutions and dislikes night shifts', intro: 'The boat with real waves is lying on the table.', turns: [
  { say: 'Theo: "The boat can\'t be done."', options: [['"The competition has one like that."', '"Then ask the competition." The conversation\'s getting cooler.', 0], ['"What about it is the difficult part?"', '"Not the boat. The real wind. For that, I need the harbour\'s data every second."', 2], ['"OK, then it\'s out."', 'You\'ve given up the boat although it wasn\'t the problem at all.', 1]], best: 1 },
  { say: 'Theo: "The wind is the expensive part. Do we need it?"', options: [['"Yes, it\'s the heart of the idea!"', 'Is it? What was the page supposed to achieve?', 0], ['"No. People should see that something\'s happening and that they mustn\'t press again."', '"Ah! That\'s something quite different." Now you\'re talking about the goal.', 2], ['"You decide."', 'Theo doesn\'t know what matters to the passengers.', 0]], best: 1 },
  { say: 'Theo: "I could let a simple boat sail to and fro. Two hours."', options: [['"Fine. And beside it, in words: Checking the payment, about 10 seconds."', '"That\'s easy." And it works with a screen reader as well.', 2], ['"But then without waves, it looks poor."', 'Perhaps. Try it out before you judge.', 1], ['"Two hours? You said three weeks!"', 'Being right doesn\'t help anybody now.', 0]], best: 0 },
  { say: 'Theo: "And people who don\'t want motion?"', options: [['"There are only a few of those."', 'About as many as there are for whom it makes them ill.', 0], ['"Good point. Then the boat stands still, the words stay."', 'You\'ve both improved it.', 2], ['"They can close the page."', 'In the middle of paying?', 0]], best: 1 }
], end: 'The boat sails. Without real wind, with words, in two hours. Nobody will ever miss the wind.' }]
});

BENCH.steps('two-tracks', {
steps: [
  { t: 'Sprint 1, discover', p: 'Mai and Noor find out: people don\'t understand the prices for children. Three sketches, five tests.', cards: [['Discover', 'Children\'s prices', 'mustard'], ['Deliver', 'Timetable', 'lake']] },
  { t: 'Sprint 1, deliver', p: 'At the same time, Theo builds the timetable that was tested before. Noor\'s there every day, for questions.', cards: [['Discover', 'Children\'s prices', 'mustard'], ['Deliver', 'Timetable, nearly finished', 'lake']] },
  { t: 'Sprint 2', p: 'The sketch that worked gets drawn and built. Meanwhile, Mai\'s already looking into the next question.', cards: [['Discover', 'What happens in a storm?', 'mustard'], ['Deliver', 'Children\'s prices', 'lake']] },
  { t: 'One idea is dropped', p: 'The test shows: nobody needs the voice message. It never gets to Theo. That has saved three weeks.', cards: [['Discover', 'Voice message: no', 'persimmon'], ['Deliver', 'Children\'s prices', 'lake']] },
  { t: 'Sprint 3', p: 'The storm banner is delivered. The first numbers on the children\'s prices are in, and they raise a new question.', cards: [['Discover', 'Why do they still call?', 'mustard'], ['Deliver', 'Storm banner', 'lake']] }
]
});

BENCH.dials('debt-sim', {
controls: [{ id: 't', label: 'Share for tidying up (%)', min: 0, max: 60, step: 5, value: 0 }, { id: 'n', label: 'New compromises per month', min: 0, max: 8, step: 1, value: 4 }],
run: function (v) { var d = 20, out = 0, m = []; for (var i = 0; i < 12; i++) { var speed = 1 / (1 + d / 60), work = (1 - v.t / 100) * speed; out += 10 * work; d = Math.max(0, d + v.n - v.t / 100 * 14); m.push(d); } return { out: out, debt: d, bars: [['New things in the year', out, 'teal', Math.round(out) + ' parts'], ['Debts at the end', d, 'persimmon', Math.round(d) + ' items']], say: v.t === 0 ? '<b>At first quick, then sticky.</b> Every new part has to work its way around the old ones.' : v.t > 40 ? '<b>Beautifully tidy, but little that\'s new.</b> Nobody tidies for the sake of tidying.' : d > 25 ? '<b>The mountain keeps growing,</b> only more slowly.' : '<b>The mountain gets smaller,</b> and there\'s still time for new things.' }; },
goals: [['Fewer debts at the end than the 20 at the beginning, and still at least 75 new parts', function (v, r) { return r.debt < 20 && r.out >= 75; }]], tries: [{ t: 15, n: 1 }, { t: 20, n: 2 }, { t: 25, n: 2 }, { t: 20, n: 1 }]
});
})();
