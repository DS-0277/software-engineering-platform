/* Pictures and small labs of chapter 9 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;

UX.flow('buy-flow', {
tabs: [['The happy path', 'a start "Leila wants to go home"\nb screen "Next sailings"\nc screen "Choose tickets"\nd screen "Pay"\ne end "Ticket on the phone"\na > b\nb > c\nc > d\nd > e', 'Everything goes well. This way comes first, because most people take it, and because it shows whether the idea works at all.'],
['With one question', 'a start "Leila wants to go home"\nb screen "Next sailings"\nq ask "Has a ten-trip card?"\nc screen "Choose tickets"\nd screen "Pay"\nu system "Takes one trip off the card"\ne end "Ticket on the phone"\na > b\nb > q\nq > c "no"\nq > u "yes"\nc > d\nd > e\nu > e', 'Leila has a card. Two screens drop out. You only see that when you draw the way of a real person.']]
});

UX.flow('branches', {
tabs: [['Happy only', 'a start "Get to Tern on Saturday"\nb screen "Choose the sailing"\nc screen "Pay"\ne end "Ticket"\na > b\nb > c\nc > e', 'Lovely. And only half the truth.'],
['Ferry full', 'a start "Get to Tern on Saturday"\nb screen "Choose the sailing"\nq ask "Are there places?"\nn screen "10:15 is full. 11:30 has 34 places"\nc screen "Pay"\ne end "Ticket"\na > b\nb > q\nq > c "yes"\nq > n "no"\nn > c "take 11:30"\nn > b "other day"', 'The full ferry isn\'t an error but a fork. Two ways lead on.'],
['Signal lost', 'c screen "Pay"\ns start "Paying"\nq ask "Answer from the bank?"\nw system "Tries again, keeps everything"\nm screen "We don\'t know yet. Don\'t pay again"\nt end "Ticket"\ns > c\nc > q\nq > t "yes"\nq > w "no"\nw > t "it worked"\nw > m "after 1 minute"\nm > t "message"', 'The most dangerous moment: has it been paid or not? "Something went wrong" would make people pay twice.']]
});

UX.pair('one-or-five', {
left: ['Everything at once', P('t text "Book" size=20 weight=700\na field "Date" value="Sat 12 June"\nb field "Time" value="10:15"\nc field "Adults" value="2"\nd field "Children 4 to 15" value="1"\ne field "Children under 4" value="1"\nf field "Bicycles" value="2"\ng field "Name on the card" value=""\nh field "Card number" value=""\ni button "Buy" kind=main w=fill'), '1 screen, 14 decisions, 4 of 10 gave up here in the test.'],
right: ['One question at a time', P('s1 text "Step 2 of 4" size=15 color=soft\nt text "Who\'s travelling?" size=26 weight=700\na frame dir=row justify=between align=center\n  a1 text "Adults" size=18\n  a2 button "−  2  +" kind=second\nb frame dir=row justify=between align=center\n  b1 text "Children 4 to 15" size=18\n  b2 button "−  1  +" kind=second\nc frame dir=row justify=between align=center\n  c1 text "Bicycles" size=18\n  c2 button "−  2  +" kind=second\nsum text "So far: $51" weight=700 size=19\ng button "On to paying" kind=main w=fill'), '4 screens, one topic each. 1 of 10 gave up. It took 20 seconds less, although there are more clicks.'],
end: 'Clicks are cheap when it\'s clear what to do. <b>Thinking</b> is expensive.'
});

BENCH.dials('step-cost', {
controls: [{ id: 'q', label: 'Questions in all', min: 4, max: 16, step: 1, value: 14 }, { id: 's', label: 'Spread over how many screens', min: 1, max: 14, step: 1, value: 1 }, { id: 'l', label: 'Loading per screen (seconds)', min: 0, max: 5, step: 1, value: 3 }],
run: function (v) { var s = Math.min(v.s, v.q), per = v.q / s, think = v.q * (5 + Math.pow(Math.max(0, per - 2), 1.35)), wait = s * v.l, click = s * 1.5, t = think + wait + click, give = Math.min(80, 4 + Math.pow(Math.max(0, per - 3), 1.5) * 1.4 + wait * .7 + v.q * .8); return { chart: { type: 'bar', x: 'what', y: 'sec', h: 170, legend: false, data: [{ what: 'thinking', sec: Math.round(think) }, { what: 'waiting', sec: wait }, { what: 'clicking', sec: Math.round(click) }] }, cards: [['time', Math.round(t) + ' s', t < 75 ? 'moss' : 'red'], ['questions per screen', per.toFixed(1), per <= 4 ? 'moss' : 'red'], ['give up', Math.round(give) + '%', give <= 15 ? 'moss' : 'red']], say: per > 5 ? 'Too much at once. People start at the top and lose heart in the middle.' : wait > 12 ? 'The steps are clear, but there\'s waiting between them.' : v.q > 9 ? 'Better. And which questions could you leave out altogether?' : 'Few questions, well divided, fast. (An invented model for practising.)', tone: give <= 15 ? 'good' : 'bad', t: t, give: give }; },
goals: [['With all 14 questions, get under 30% who give up', function (v, r) { return v.q === 14 && r.give < 30; }], ['Then leave some out: at most 15% give up, in under 75 seconds', function (v, r) { return r.give <= 15 && r.t < 75; }]], tries: [{ q: 14, s: 5, l: 1 }, { q: 7, s: 3, l: 0 }]
});

UX.lab('six-questions', function (b) {
  var Q = [['From where?', 1, 'The location, or the last journey. 9 out of 10 right.'], ['To where?', 1, 'Leila always goes to Alder. The last destination is suggested and can be changed.'], ['Which day?', 1, 'Today. 81 of 100 buy for the same day.'], ['Which sailing?', 1, 'The next one with room.'], ['How many people?', 1, 'One. That\'s how it was the last thirty times.'], ['Adult or child?', 1, 'Adult. Whoever travels with children changes it.'], ['Pay with the saved card?', 0, 'Suggest the card, yes. But <b>paying</b> must be confirmed by Leila, every time.'], ['May we send you advertising?', 0, 'A tick set beforehand helps only Priya. In the EU, that isn\'t valid consent.'], ['Insurance for $3?', 0, 'Whoever presets it earns money from people who don\'t look closely. That\'s a trick, not help.']], off = {}, list = el('div', {}), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  function draw() { list.replaceChildren(); Q.forEach(function (q, i) { list.appendChild(el('button', { type: 'button', class: 'btn small', 'aria-pressed': String(!!off[i]), style: 'display:block;margin:6px 0;text-align:left' + (off[i] ? ';opacity:.75;text-decoration:line-through' : ''), text: q[0], onclick: function () { if (q[1]) off[i] = !off[i]; draw(); var n = Object.keys(off).filter(function (k) { return off[k]; }).length; say.innerHTML = (q[1] ? '' : '<b>Better not.</b> ') + q[2] + '<br><b>' + (9 - n) + ' questions left</b>, about ' + (18 + (9 - n) * 9) + ' seconds.' + (n === 6 ? ' That\'s all that can honestly be left out.' : ''); } })); }); }
  say.innerHTML = '9 questions, about 99 seconds.'; draw(); b.appendChild(list); b.appendChild(say);
});

UX.lab('timing', function (b) {
  var T = [50, 300, 1000, 3000, 8000], ti = 3, help = false, busy = false, out = el('div', { class: 'sf-r', 'aria-live': 'polite', style: 'min-height:3.2em', html: 'Choose a time and press "Buy ticket".' }), buy = el('button', { type: 'button', class: 'btn run', text: 'Buy ticket', style: 'min-height:48px', onclick: go }), n = 0;
  function go() { n++; if (busy) return; busy = true; n = 1; var t = T[ti]; if (help) { buy.textContent = 'Buying ...'; buy.disabled = true; if (t > 1000) out.innerHTML = t > 5000 ? 'We\'re asking your bank. This can take up to ten seconds.' : 'Just a moment ...'; } else out.innerHTML = '&nbsp;'; setTimeout(function () { busy = false; buy.disabled = false; buy.textContent = 'Buy ticket'; out.innerHTML = '<b>Ticket bought.</b> ' + (help ? (t >= 1000 ? 'It took ' + t / 1000 + ' seconds, and at every moment you knew what was going on.' : 'So quick that the help hardly shows. It isn\'t needed below a second.') : t < 200 ? 'It felt immediate.' : t <= 1000 ? 'Noticeable, but fine.' : 'It took ' + t / 1000 + ' seconds. You pressed ' + n + (n === 1 ? ' time.' : ' times!') + ' Did it do anything? Without a sign, nobody knows.'); }, t); }
  var seg = UX.seg(T.map(function (t) { return t < 1000 ? '0.' + (t < 100 ? '05' : '3') + ' s' : t / 1000 + ' s'; }), function (i) { ti = i; }), h = el('label', { style: 'display:block;margin:10px 0' }, [el('input', { type: 'checkbox', onchange: function (e) { help = e.target.checked; } }), ' Show what\'s going on (button text and message)']); b.appendChild(seg); b.appendChild(h); b.appendChild(buy); b.appendChild(out); if (seg.go) seg.go(3);
});

UX.tabs('three-welcomes', {
tabs: [
 ['The tour', P('img1 img kind=ferry h=170 radius=12 alt="A ferry in the sunrise"\nt text "Discover the islands" size=24 weight=700 talign=center\nd text "Experience the sea in a completely new way." talign=center color=soft\np text "● ○ ○ ○ ○" talign=center\nb button "Next" kind=main w=fill\nc button "Skip" kind=quiet w=fill'), '5 slides, 38 seconds. In the test, 9 of 10 pressed "Skip". Not one of them could say afterwards what was on the slides.', 'bad'],
 ['The door with a lock', P('t text "Create an account" size=24 weight=700\na field "Email" value=""\nb field "Password" value="" hint="8 characters, 1 number, 1 sign"\nc field "Date of birth" value=""\nd button "Register" kind=main w=fill'), 'Before Marek has seen anything, Marek is to give something. 3 of 10 closed the app and went to the window.', 'bad'],
 ['Straight to the matter', P('t text "Where are you going?" size=24 weight=700\na frame dir=row justify=between pad=14 fill=mint radius=12 align=center\n  a1 text "Tern, 10:15" weight=700 size=18\n  a2 text "in 12 min"\nb frame dir=row justify=between pad=14 fill=sand radius=12 align=center\n  b1 text "Alder, 09:40" weight=700 size=18\n  b2 text "in 4 min"\nc text "Travelling with children or bicycles? You can add them in the next step." size=15 color=soft'), 'The first screen is already the first step. One hint, at the right moment. After buying: "Would you like to keep the ticket on your other phones too? Create an account."', 'good']
]
});

BENCH.steps('carry-on', {
steps: [
  { t: '20:05, on the phone', p: 'Tern, Saturday, 2 adults, 2 children, 2 bicycles. The app keeps every step at once. There\'s no "Save" button.', html: UX.s(P('t text "Who\'s travelling?" size=22 weight=700\na text "2 adults, 2 children, 2 bicycles" size=17\nb text "Saved" size=14 color=green')) },
  { t: '20:09, Ola cries', p: 'The phone is lying on the sofa. The system closes the app to save electricity. That doesn\'t matter.', cards: [['lost', 'nothing', 'moss']] },
  { t: '21:40, back again', p: 'The app opens with one clear offer. It asks, it doesn\'t assume: perhaps the plan has changed.', html: UX.s(P('t text "Carry on with Tern?" size=22 weight=700\na text "Saturday, 10:15. 2 adults, 2 children, 2 bicycles. $60" size=16\nn text "There are still 12 places" size=15 color=soft\nb button "Carry on" kind=main w=fill\nc button "Start again" kind=quiet w=fill')) },
  { t: '21:42, on the laptop', p: 'Typing the card number is easier on the laptop. "Send to another device" gives a link. It opens the same booking, but <b>no payment data</b> travel with it.', html: UX.s(P('t text "Carry on elsewhere" size=22 weight=700\na text "This link opens your booking. It\'s valid for 24 hours." size=16\nb button "Copy the link" kind=second w=fill\nc button "Send it by email" kind=second w=fill')) },
  { t: 'And the places?', p: 'Meanwhile, others are buying. So the place is held for 10 minutes only when it comes to paying, and it says so honestly. No countdown to frighten people.', cards: [['held', '10 minutes', 'teal'], ['said', 'beforehand', 'moss']] }
]
});
})();
