/* Pictures and small labs of chapter 7 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;

UX.lab('crazy-eights', function (b) {
  var KICK = ['The obvious one first. Get it out.', 'And without a phone?', 'What would Kaya do?', 'What if the whole street were to find out?', 'And if the *ferry* could speak?', 'What would you do with $20?', 'What would you do with a million?', 'The opposite: how could you make sure that nobody finds out? Now turn it round.'], EX = ['Push message at 7:10', 'A flag at the bus stop', 'A group message for each street', 'The church bell rings twice', 'A light on the pier that can be seen from the island', 'A chalk board at the bakery', 'A wind sensor in every kitchen', 'Turned round: the ticket itself changes its colour'], i = 0, left = 40, t, grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite', html: 'Ready? Press the button.' }), go = el('button', { type: 'button', class: 'btn small run', text: 'Start', onclick: function () { if (i >= 8) { clearInterval(t); return end(); } next(); } });
  function next() { if (i) grid.lastChild.querySelector('textarea').readOnly = true; if (i >= 8) return end(); var a = el('textarea', { class: 'dk-inp', rows: 3, 'aria-label': 'Idea ' + (i + 1), style: 'width:100%;box-sizing:border-box' }); grid.appendChild(el('label', { style: 'display:block' }, [el('b', { text: String(i + 1) }), a])); a.focus({ preventScroll: true }); say.innerHTML = '<b>Box ' + (i + 1) + '.</b> ' + KICK[i].replace(/\*(.*?)\*/g, '<i>$1</i>'); i++; left = 40; go.textContent = i < 8 ? 'Next box' : 'Finished'; clearInterval(t); t = setInterval(function () { if (!document.contains(b)) return clearInterval(t); if (--left <= 0) { clearInterval(t); if (i < 8) next(); else end(); } }, 1000); }
  function end() { clearInterval(t); go.hidden = true; var n = [].filter.call(grid.querySelectorAll('textarea'), function (x) { return x.value.trim(); }).length; say.innerHTML = '<b>' + n + ' ideas from you.</b> These were somebody else\'s: ' + EX.join('; ') + '. Which of yours came after box four?'; }
  b.appendChild(go); b.appendChild(say); b.appendChild(grid);
});

BENCH.dials('workshop-plan', {
controls: [
  { id: 'intro', label: 'Explain the problem', min: 0, max: 40, step: 5, value: 30 },
  { id: 'quiet', label: 'Everyone alone, in silence', min: 0, max: 40, step: 5, value: 0 },
  { id: 'show', label: 'Show and ask', min: 0, max: 40, step: 5, value: 10 },
  { id: 'talk', label: 'Open discussion', min: 0, max: 60, step: 5, value: 45 },
  { id: 'vote', label: 'Choose', min: 0, max: 20, step: 5, value: 5 },
  { id: 'end', label: 'Who does what by when', min: 0, max: 15, step: 5, value: 0 }
],
run: function (v) { var s = v.intro + v.quiet + v.show + v.talk + v.vote + v.end, ideas = Math.round(4 + v.quiet * 1.1 - Math.max(0, v.intro - 15) * .1), good = v.quiet >= 15 && v.show >= 10 && v.vote >= 10 && v.end >= 5 && v.talk <= 25 && v.intro >= 5; return { chart: { type: 'bar', x: 'what', y: 'min', h: 230, legend: false, data: [['problem', v.intro], ['alone', v.quiet], ['show', v.show], ['talk', v.talk], ['choose', v.vote], ['next steps', v.end]].map(function (x) { return { what: x[0], min: x[1] }; }) }, cards: [['minutes', s + ' of 90', s > 90 ? 'red' : 'moss'], ['ideas on the wall', String(ideas), ideas > 18 ? 'moss' : 'red'], ['a result', good && s <= 90 ? 'yes' : 'no', good && s <= 90 ? 'moss' : 'red']], say: s > 90 ? 'Too long. The end gets cut off, and that\'s where the result is made.' : v.quiet < 15 ? 'Without silence, you hear two people.' : v.end < 5 ? 'Lovely ideas. And on Monday, who does what?' : v.vote < 10 ? 'Choosing needs time, or the loudest one wins.' : good ? 'That can work.' : 'Something still takes up too much room.', tone: good && s <= 90 ? 'good' : 'bad', ok: good && s <= 90, ideas: ideas }; },
goals: [['Get at least 18 ideas onto the wall', function (v, r) { return r.ideas >= 18; }], ['Finish within 90 minutes, with a result', function (v, r) { return r.ok; }]], tries: [{ intro: 10, quiet: 20, show: 20, talk: 15, vote: 15, end: 10 }]
});

BENCH.steps('leila-comic', {
steps: [
  { t: '1. 05:50, on the ward', p: 'Leila is changing a bandage. Gloves on. The phone is in the locker on silent.', html: UX.s(P('p img kind=person h=110 radius=12 alt="Leila at work"\nt text "Wind force 8 is coming up"')) },
  { t: '2. 07:06, the message', p: 'Sunil has pressed the button. The phone lights up. <b>In the locker.</b>', html: UX.s(P('m frame gap=4 pad=12 fill=butter radius=12\n  a text "10:15 cancelled" weight=700\n  c text "11:30 has 34 places" size=15')) },
  { t: '3. 07:40, end of the shift', p: 'Leila opens the locker, takes the coat, and reads. Lucky! There\'s still time. With a shift that ends at 07:00, it would have been too late.', html: UX.s(P('p img kind=person h=110 radius=12 alt="Leila with a coat"\nt text "Read 34 minutes later"')) },
  { t: '4. The effect', p: 'Leila lies down on the couch. The idea works, but only since the shift ended after the decision. <b>What about those who set off at 6:30?</b>', html: UX.s(P('p img kind=cafe h=110 radius=12 alt="A warm place"\nt text "Better here than at the pier"')) },
  { t: 'What you learned', p: 'Two things: the evening before, a "it might get difficult tomorrow" would help. And the message has to be good even if it\'s read half an hour later: with the time, and what\'s next.', cards: [['drawn in', '15 minutes', 'moss'], ['new insight', '2', 'teal']] }
]
});

UX.lab('effort-value', function (b) {
  var I = [['Push message at the time of the decision', .84, .42, 'Much value, a medium effort: it needs Sunil\'s button.'], ['Line at the top of the website', .74, .12, 'Nearly as much value, and done in two days. <b>Start here.</b>'], ['Light on the pier', .3, .72, 'You can see it only when you\'re there already. And it needs a permit.'], ['Weather forecast of our own', .45, .95, 'We\'d be building a weather service. There are some already.'], ['Message "It might get difficult tomorrow"', .7, .2, 'The evening before. Little effort, and it helps those who leave early.'], ['Animated ferry in the app', .08, .5, 'Pretty. It solves nothing.']], on = 0, put = {}, map = el('div', { class: 'uk-ax', style: 'cursor:crosshair' }), key, say = el('div', { class: 'sf-r', 'aria-live': 'polite', html: 'Now click on the map.' }), show = false;
  function draw() { map.replaceChildren(); Object.keys(put).forEach(function (k) { var c = UX.COL[['teal', 'persimmon', 'mustard', 'lake', 'rose', 'moss'][k]]; if (show) map.appendChild(el('span', { text: +k + 1 + '', style: 'position:absolute;width:26px;height:26px;border-radius:50%;border:2px dashed ' + c + ';color:#33281f;display:grid;place-items:center;transform:translate(-50%,-50%);left:' + I[k][2] * 100 + '%;top:' + (1 - I[k][1]) * 100 + '%' })); map.appendChild(el('button', { type: 'button', text: String(+k + 1), 'aria-label': I[k][0], style: '--c:' + c + ';left:' + put[k][0] * 100 + '%;top:' + put[k][1] * 100 + '%', onclick: function (e) { e.stopPropagation(); pick(+k); } })); }); [].forEach.call(key.children, function (x, k) { x.setAttribute('aria-pressed', String(k === on)); }); }
  function pick(k) { on = k; if (show) say.innerHTML = '<b>' + I[k][0] + '.</b> ' + I[k][3]; draw(); }
  map.addEventListener('click', function (e) { var r = map.getBoundingClientRect(); put[on] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; var next = I.map(function (x, i) { return i; }).filter(function (i) { return !put[i]; })[0]; if (next !== undefined) on = next; else if (!show) say.innerHTML = 'All six are on the map. Now compare.'; draw(); });
  key = el('div', { class: 'uk-key' }, I.map(function (x, i) { return el('button', { type: 'button', text: (i + 1) + '. ' + x[0], style: '--c:' + UX.COL[['teal', 'persimmon', 'mustard', 'lake', 'rose', 'moss'][i]], onclick: function () { pick(i); } }); }));
  b.appendChild(key); b.appendChild(el('div', { class: 'uk-axl', style: 'justify-content:center' }, [el('b', { text: '↑ much value for people' })])); b.appendChild(map); b.appendChild(el('div', { class: 'uk-axl' }, [el('b', { text: 'little effort' }), el('b', { text: 'much effort ⟶' })]));
  b.appendChild(el('button', { type: 'button', class: 'btn small run', text: 'Show where the team put them', onclick: function () { I.forEach(function (x, i) { if (!put[i]) put[i] = [x[2], 1 - x[1]]; }); show = true; pick(1); } })); b.appendChild(say); draw();
});

UX.axes('assumption-map', {
x: ['we know it', 'we\'re guessing'], y: ['wouldn\'t matter', 'would sink the idea'],
items: [
  ['Passengers have the app and allow messages', .85, .92, 'Of 100 passengers, how many have the app? Perhaps 22. Then the push message reaches hardly anybody, however beautiful it is. <b>Check it first.</b>', 'red'],
  ['Sunil presses the button at once', .6, .85, 'Sit beside Sunil on a windy morning. If the button is on a computer on the first floor, the answer is no.', 'persimmon'],
  ['They see it in time', .5, .62, 'The comic with the locker says: not always.', 'mustard'],
  ['They believe it', .3, .7, 'In the talks, four of six said they\'d trust Sunil more than anybody.', 'teal'],
  ['They like the sound of the message', .8, .08, 'We don\'t know. It doesn\'t matter.', 'lake']
]
});

STUDIO.bench('cheap-test', [
  ['"Day trippers would pay $5 more for a guaranteed place on the way back."', [['Survey: "Would you pay $5 more?"', 'Talking costs nothing. Everybody says yes, or everybody says no.'], ['Sell ten such places by hand at the window on Saturday', 'Real money in a real situation. On Saturday evening, you know.'], ['Build it into the booking', 'Three weeks for a question that one Saturday answers.']], 1],
  ['"Henrik would use a voice at the machine."', [['Bea stands behind the machine and reads aloud', 'A Wizard of Oz. In an hour, you hear whether it\'s embarrassing or helpful, and whether one can hear it at all.'], ['Compare three text-to-speech products', 'Which question does that answer?'], ['Ask Henrik\'s doctor', 'The doctor knows the eyes, not the pier.']], 0]
]);

BENCH.steps('sprint-week', {
steps: [
  { t: 'Monday: understand', p: 'A map of the way from Sunil\'s decision to the passenger. Experts are heard for 20 minutes each: Bea, Sunil, Leila. In the afternoon, the team chooses <b>one</b> place on the map.', cards: [['result', 'one target', 'teal']] },
  { t: 'Tuesday: sketch', p: 'In the morning, look at how others solve it. In the afternoon, everyone draws a complete solution, alone and in silence, with words.', cards: [['result', '7 sketches', 'teal']] },
  { t: 'Wednesday: decide', p: 'Sketches on the wall without names. Dots. Then <b>one</b> person decides, here Grace. In the afternoon, a storyboard with about ten pictures.', cards: [['result', 'one storyboard', 'teal']] },
  { t: 'Thursday: build a façade', p: 'A prototype that looks real and can do nothing. Clickable pictures are enough. Someone writes the tasks for Friday.', cards: [['result', 'a prototype', 'teal']] },
  { t: 'Friday: test', p: 'Five passengers, one after the other. The team watches in the next room and takes notes. By four in the afternoon, patterns can be seen.', cards: [['result', 'an answer', 'moss'], ['lines of code', '0', 'moss']] }
]
});
})();
