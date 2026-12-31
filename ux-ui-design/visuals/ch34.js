/* Pictures and small labs of chapter 34 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;
var BOX = 'box-sizing:border-box;border-radius:10px;padding:10px 12px;color:#2e241b;border:1px solid #cdb68a;';

BENCH.talk('three-voices', {
cases: [{ title: 'At the pier, 6:40', who: 'Leila, Marek and Henrik', intro: 'You have a notebook and twelve minutes until the ferry leaves.', turns: [
  { say: 'Leila: "Buying a ticket? I do that while walking."', options: [['"Would you like to be able to buy it with one tap?"', '"Um, yes, sure." You\'ve put the answer in Leila\'s mouth.', 0], ['"Tell me about this morning. What exactly did you do?"', '"Opened it, logged in again, typed in Alder, although I always go to Alder. By then, I was at the pier."', 2], ['"How often do you travel?"', '"Every day." Good to know, but the story would have been better.', 1]], best: 1 },
  { say: 'Marek: "I gave up yesterday."', options: [['"What happened just before that?"', '"It wanted a password. I had two children, two bicycles, and no hand free."', 2], ['"Oh, I\'m sorry!"', 'Friendly. And then?', 1], ['"The password is for your safety."', 'Marek nods politely and says nothing more.', 0]], best: 0 },
  { say: 'Henrik: "I go to Bea. Bea\'s nice."', options: [['"The app\'s really easy, look!"', 'You\'re selling. You came to listen.', 0], ['"What does Bea do that the machine doesn\'t?"', '"Bea tells me the total before I pay. And asks whether I want to come back again today."', 2], ['"Don\'t you have a smartphone?"', 'Henrik has. And is a little hurt.', 0]], best: 1 }
], end: 'Three findings: the same trip again, the password in the way, the total before paying and the question about the way back.' }]
});

BENCH.dials('storm-sim', {
controls: [{ id: 't', label: 'Minutes until the first message', min: 5, max: 90, step: 5, value: 60 }, { id: 'web', label: 'Website, quite at the top', options: [['no', 'no'], ['yes', 'yes']] }, { id: 'app', label: 'Message to those with a ticket', options: [['no', 'no'], ['yes', 'yes']] }, { id: 'big', label: 'Display on the pier', options: [['no', 'no'], ['yes', 'yes']] }, { id: 'w', label: 'The words', options: [['a', '"Cancelled"'], ['b', '"Cancelled, next one, money back"']] }],
run: function (v) { var late = Math.min(1, v.t / 90), come = 300 * (1 - (1 - late) * ((v.web === 'yes' ? .45 : 0) + (v.app === 'yes' ? .45 : 0))), pier = Math.round(come * .4 + (v.big === 'yes' ? 0 : 60) * (.5 + late / 2)), calls = Math.round((v.w === 'b' ? 40 : 170) * (1 - (v.web === 'yes' ? .35 : 0) - (v.app === 'yes' ? .35 : 0)) + late * 60); return { pier: pier, calls: calls, bars: [['People who travelled for nothing', come, 'persimmon', String(Math.round(come))], ['Waiting on the pier without knowing', pier, 'mustard', String(pier)], ['Calls to Bea', calls, 'plum', String(calls)]], say: v.w === 'a' && calls > 60 ? '<b>Everybody knows that it\'s cancelled, and nobody knows what now.</b> So they ring Bea.' : v.big === 'no' ? '<b>Those standing on the pier are the last to find out.</b>' : v.t > 30 ? '<b>Good words, too late.</b> Most of them are already on the bus.' : '<b>A quiet storm day.</b> Early, in all places, with a way on.' }; },
goals: [['Fewer than 60 people waiting without knowing', function (v, r) { return r.pier < 60; }], ['Fewer than 30 calls to Bea', function (v, r) { return r.calls < 30; }]], tries: [{ t: 5, web: 'yes', app: 'yes', big: 'yes', w: 'b' }]
});

UX.lab('project-compass', function (b) {
  var Q = [['I know at least five people who have this problem.', 'Without them, you\'re guessing. Choose a problem from your surroundings.'], ['I can watch them, or have them tell me about it.', 'Perhaps something nearer: your street, your club, your work.'], ['It can be explained in one sentence.', 'Make it smaller, until one sentence is enough.'], ['A first version needs at most five screens.', 'What\'s the smallest version that already helps?'], ['I could notice after two weeks whether it helps.', 'Look for something that can be counted or seen.'], ['Nobody gets into danger if it fails.', 'Not for health, money or safety, for the time being.']], on = {}, say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), art = el('div', { style: 'display:grid;gap:8px' });
  function draw() { var n = Q.filter(function (q, i) { return on[i]; }).length, m = Q.filter(function (q, i) { return !on[i]; })[0]; say.innerHTML = n === 6 ? '<b>Off you go!</b> The idea\'s small enough to be finished, and real enough to learn from.' : '<b>' + n + ' of 6.</b> ' + m[1]; }
  Q.forEach(function (q, i) { var c = el('input', { type: 'checkbox', onchange: function () { on[i] = c.checked; draw(); } }); art.appendChild(el('label', { style: BOX + 'background:#f6ecd8;display:flex;gap:10px;align-items:center;cursor:pointer' }, [c, el('span', { text: q[0], style: 'min-width:0' })])); }); b.appendChild(art); b.appendChild(say); draw();
});
})();
