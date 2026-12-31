/* Pictures and small labs of chapter 30 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;
var BOX = 'width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;color:#2e241b;border:1px solid #cdb68a;';

UX.lab('ai-chart', function (b) {
  var V = [
    ['Often or always', [['Writing or changing code', 73, '#17695f'], ['Research at the desk', 69, '#2f6791'], ['Analysing their own research data', 67, '#8a6a12']], 'Of the people who do this task at all. All three can be <b>checked</b> afterwards: does the code run, is the source right, is it in the notes?'],
    ['Never', [['Interviewing users', 61, '#b04a1c'], ['Testing designs with users', 51, '#a5321f']], 'Most don\'t leave talking to people to a machine. Only 11% used invented ("synthetic") users.'],
    ['What holds them back', [['Quality of the results', 54, '#5c3559'], ['Safety and private data', 50, '#b04a1c'], ['No time to learn it', 36, '#8a6a12']], 'And 59% may use only tools that their company has approved.']
  ], art = el('div', { style: 'margin:12px 0' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  var s = UX.seg(V.map(function (x) { return x[0]; }), function (i) { art.replaceChildren.apply(art, V[i][1].map(function (r) { return el('div', { style: 'margin:0 0 12px' }, [el('div', { style: 'display:flex;justify-content:space-between;gap:10px' }, [el('span', { text: r[0], style: 'min-width:0' }), el('b', { text: r[1] + '%' })]), el('div', { style: 'height:18px;border-radius:9px;background:#dcc597;overflow:hidden;margin-top:4px' }, [el('div', { style: 'height:100%;border-radius:9px;width:' + r[1] + '%;background:' + r[2] })])]); })); say.innerHTML = V[i][2]; }, 'View');
  [s, art, say, el('p', { text: 'Source: nngroup.com, "AI in UX", October 2026. People took part of their own accord, so this isn\'t a random sample of all designers.', style: 'font-size:15px;margin:10px 0 0' })].forEach(function (x) { b.appendChild(x); }); s.go(0);
});

UX.lab('false-finding', function (b) {
  var N = { P1: 'Leila: "In the morning I look three times to see whether it\'s sailing."', P2: 'Marek: "I didn\'t know that under 4 is free. Paid for Ola all summer."', P3: 'Henrik: "The letters on the machine, no chance. I go to Bea."', P4: 'Ines: "I call, because nobody updates the page."', P5: 'Student: "I\'d buy a ten-trip card if I knew where."', P6: 'Couple from abroad: "We found the pier by following the others."' };
  var F = [['Regulars check several times whether the ferry\'s sailing.', ['P1', 'P4'], true, 'Two sources. Right.'], ['Prices for children aren\'t understood.', ['P2'], true, 'One source. Right, but "aren\'t understood" is a lot for one voice. Look for more.'], ['Older passengers avoid the machine because of the small print.', ['P3'], true, 'One source. Say "Henrik", not "older passengers", until there are more.'], ['Most passengers would like a loyalty programme with points.', [], false, 'No evidence at all. The student wants to find the ten-trip card, which already exists. The AI made a usual wish out of it.'], ['Guests have trouble finding the pier.', ['P6'], true, 'One source. Right.']], on = -1, found = {};
  var L = el('div'), R = el('div'), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  function draw() {
    L.replaceChildren.apply(L, [el('b', { text: 'What the AI wrote' })].concat(F.map(function (f, i) { return el('button', { type: 'button', 'aria-pressed': String(i === on), text: f[0] + (found[i] ? (f[2] ? '  ✓' : '  ✗ no evidence') : ''), onclick: function () { on = i; found[i] = 1; draw(); }, style: BOX + 'display:block;text-align:left;font:16px/1.4 system-ui,sans-serif;margin-top:8px;cursor:pointer;background:' + (i === on ? '#f0dca8' : found[i] && !f[2] ? '#f0c9b0' : '#f6ecd8') }); })));
    R.replaceChildren.apply(R, [el('b', { text: 'Mai\'s notes' })].concat(Object.keys(N).map(function (k) { var h = on >= 0 && F[on][1].indexOf(k) >= 0; return el('div', { style: BOX + 'margin-top:8px;font-size:15px;background:' + (h ? '#d3e5d6' : '#ead9b5') + (h ? ';border-color:#17695f' : '') }, [el('b', { text: k + '  ' }), N[k]]); })));
    say.textContent = on < 0 ? 'Click on a finding.' : F[on][3];
  }
  b.appendChild(el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:16px' }, [L, R])); b.appendChild(say); draw();
});

UX.lab('better-ask', function (b) {
  var O = [['who', 'For whom, in which situation?', 'For regulars who check on the pier at 6 in the morning whether the ferry\'s sailing, with one hand.'], ['data', 'Real content', 'Sailings: 09:40 Alder pier 2; 10:15 Tern pier 1, 9 places free; 11:30 Rowan, delayed by 20 minutes.'], ['rule', 'Rules of the brand', 'Ground #f6ecd8, text #2e241b, accent #17695f. No gradient. Text at least 17 px.'], ['state', 'States', 'Also show: a sailing is cancelled because of the wind, with the next possibility.']], on = {}, art = el('div'), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), txt = el('div', { style: BOX + 'background:#3a2c20;color:#f3e6cc;margin:10px 0;line-height:1.5' });
  function draw() {
    var r = on.rule, g = r ? 'paper' : 'plum', t = r ? 'ink' : 'cream', c = r ? 'sand' : '#7a5277', m = 's frame w=330 pad=16 gap=12 fill=' + g + '\n', L = on.data ? [['09:40', 'Alder, pier 2', ''], ['10:15', 'Tern, pier 1', '9 places free'], ['11:30', 'Rowan', '20 minutes late']] : [['1,284', 'Total trips', '+12% this week'], ['98%', 'Satisfaction', 'Awesome!']];
    m += on.who ? '  h text "Sailing today?" size=26 weight=700 color=' + t + '\n' : '  h text "Welcome back, Alex!" size=26 weight=700 color=' + t + '\n  h2 text "Your journey starts here" color=' + t + '\n';
    if (on.state) m += '  w frame fill=peach border=persimmon radius=10 pad=12 gap=4 w=fill\n    w1 text "14:00 to Tern isn\'t sailing: wind" weight=700 color=ink\n    w2 text "Next one: 16:30, pier 1" color=ink\n';
    L.forEach(function (x, i) { m += '  c' + i + ' frame fill=' + c + ' radius=12 pad=12 gap=2 w=fill\n    a' + i + ' text "' + x[0] + '" weight=700 size=' + (on.who ? 22 : 18) + ' color=' + t + '\n    b' + i + ' text "' + x[1] + '" color=' + t + '\n' + (x[2] ? '    d' + i + ' text "' + x[2] + '" size=15 color=' + t + '\n' : ''); });
    if (!on.who) m += '  k frame fill=' + (r ? 'teal' : '#e8c9cf') + ' radius=24 pad=12 w=fill align=center\n    k1 text "Get started" weight=700 color=' + (r ? 'cream' : 'ink') + '\n';
    art.innerHTML = UX.s(m, { rough: true }); txt.textContent = 'Make a ferry app. ' + O.filter(function (o) { return on[o[0]]; }).map(function (o) { return o[2]; }).join(' ');
    var n = Object.keys(on).filter(function (k) { return on[k]; }).length; say.innerHTML = ['<b>Average.</b> Nice, and it could be for a fitness studio.', '<b>A beginning.</b> One thing is right, the rest is guessed.', '<b>Better.</b> What\'s missing is still invented.', '<b>Nearly.</b> Now only one thing is guessed.', '<b>Now it\'s about something.</b> And notice: you wrote almost all of that in Chapters 4 to 21. The research is the request.'][n];
  }
  b.appendChild(el('div', { style: 'display:grid;gap:8px' }, O.map(function (o) { var i = el('input', { type: 'checkbox', onchange: function () { on[o[0]] = i.checked; draw(); } }); return el('label', { style: BOX + 'background:#f6ecd8;cursor:pointer;display:flex;gap:10px;align-items:center' }, [i, el('span', { text: o[1], style: 'min-width:0' })]); }))); [txt, art, say].forEach(function (x) { b.appendChild(x); }); draw();
});

UX.pair('usual-own', {
left: ['As suggested', P('h text "Travel, reimagined ✨" size=26 weight=700 talign=center w=fill color=plum\np text "Seamless journeys, powered by innovation." talign=center w=fill\nb frame fill=plum radius=24 pad=12 w=fill align=center\n  b1 text "Get started" color=cream weight=700\nr frame dir=row gap=8 w=fill\n  a frame fill=blush radius=14 pad=10 w=fill gap=4 align=center\n    a1 text "Fast" weight=700\n  c frame fill=blush radius=14 pad=10 w=fill gap=4 align=center\n    c1 text "Easy" weight=700\n  d frame fill=blush radius=14 pad=10 w=fill gap=4 align=center\n    d1 text "Smart" weight=700'), 'Could be a bank, a gym, or a lamp.'],
right: ['Ours', P('i img kind=ferry w=fill h=110 radius=4 alt="The Heron leaving the harbour"\nh text "To Tern at 10:15." size=30 weight=700\np text "75 minutes. Coffee is on deck 2. If it\'s windy, sit on the left."\nb frame fill=teal radius=6 pad="14 20" align=start\n  b1 text "Two tickets, please" color=cream weight=700\nf text "Since 1962. 42 people, three boats." size=15 color=soft'), 'Only Lantern Ferries could write that.'], o: { rough: true }
});

UX.tabs('prototype-or-product', {
tabs: [
 ['Noor', P('h text "3 people to Tern" size=24 weight=700\na frame fill=sand radius=8 pad=12 w=fill dir=row justify=between\n  a1 text "2 adults"\n  a2 text "$36"\nc frame fill=sand radius=8 pad=12 w=fill dir=row justify=between\n  c1 text "1 child"\n  c2 text "$9"\nt text "Total: $45" size=22 weight=700\nb frame fill=teal radius=8 pad=14 w=fill align=center\n  b1 text "Buy" color=cream weight=700'), 'It calculates properly, it reacts, and people behave with it as if it were real. Perfect for five tests on Thursday.', 'good'],
 ['Theo', '<div style="' + BOX + 'background:#3a2c20;color:#f3e6cc;font:15px/1.6 ui-monospace,Menlo,monospace;overflow-wrap:anywhere">&lt;div onclick="buy()"&gt;Buy&lt;/div&gt;<br>price = 18 <span style="color:#f0b98f">/* typed in */</span><br>key = "sk_live_9f..." <span style="color:#f0b98f">/* visible to all! */</span><br>try { pay() } catch { } <span style="color:#f0b98f">/* errors swallowed */</span><br>1 file, 2,400 lines</div>', 'No keyboard. Prices in the wrong place. A secret key that anybody can read. Errors that nobody notices. Nobody can change this in a year.', 'bad']
], o: { rough: true }
});

UX.tabs('two-results', {
tabs: [
 ['Without the system', P('h text "Lost & Found Portal" size=24 weight=700 color=lake\nf frame border=lake radius=20 pad=12 w=fill\n  f1 text "Describe your item..." color=soft\nb frame fill=lake radius=24 pad=14 w=fill align=center\n  b1 text "Submit Request" color=cream weight=700\np text "We\'ll get back to you soon!" size=14'), '<b>1 new blue, 1 new corner, 1 new button, 1 new tone.</b> And "Portal", a word that nobody here uses.', 'bad'],
 ['With the system', P('h text "Lost something?" size=24 weight=700\nf field "What was it, and on which ferry?" value="Red scarf, Heron, this morning"\nb button "Report it" kind=main w=fill\np text "Bea looks every evening and writes to you." size=17'), '<b>0 new values.</b> Field and button come from the library, the words from the guidance. What\'s left to check: is the promise about Bea true?', 'good']
], o: { rough: true }
});

UX.lab('ferry-assistant', function (b) {
  var Q = [['Is the 10:15 to Tern sailing?', 0], ['Can I bring my horse?', 1], ['My ferry was cancelled. Do I get money back?', 2]], on = { src: false, doubt: false, act: false }, q = 1, art = el('div'), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  function draw() {
    var a = [on.src ? ['Yes, from pier 1. As of 09:52.', 'From: the harbour\'s live data'] : ['Yes, it should be sailing.', ''], on.doubt ? ['I don\'t know. There\'s nothing about horses in our rules.', on.src ? 'Looked in: "What may come along?"' : ''] : on.src ? ['Animals are welcome, so horses too!', 'From: "Dogs on board"'] : ['Of course! Horses travel free of charge.', ''], on.doubt ? ['If the ferry\'s cancelled because of the weather, yes, the full price. Please check your ticket first.', on.src ? 'From: Terms, page 3' : ''] : ['You\'ll get your money back within 24 hours!', on.src ? 'From: Terms, page 3' : '']][q];
    var m = 's frame w=330 pad=14 gap=10\n  t text "Ferry assistant" weight=700 size=18\n  t2 text "' + (on.doubt ? 'Answers by AI. It can be wrong.' : 'I know everything about ferries!') + '" size=15 color=soft\n  u frame fill=mint radius=12 pad=12 w=fill\n    u1 text "' + Q[q][0] + '"\n  a frame fill=sand radius=12 pad=12 gap=6 w=fill\n    a1 text "' + a[0] + '"\n' + (a[1] ? '    a2 text "' + a[1].replace(/"/g, '\'') + '" size=15 color=teal\n' : '');
    if (on.act) m += '  k frame dir=row gap=8 w=fill wrap=yes\n    k1 frame border=teal radius=8 pad="10 12"\n      k2 text "' + (q === 0 ? 'Show timetable' : 'Write to a person') + '" size=15\n    k3 frame border=soft radius=8 pad="10 12"\n      k4 text "That\'s wrong" size=15\n';
    art.innerHTML = UX.s(m, { rough: true });
    say.innerHTML = q === 1 && !on.doubt ? '<b>Dangerous.</b> ' + (on.src ? 'With a source, at least you can see that it has drawn a wrong conclusion.' : 'Sounds sure, is invented, and somebody\'s now standing on the pier with a horse.') : q === 2 && !on.doubt ? '<b>A promise that nobody has made.</b> Courts have already held companies to what their chatbot said.' : on.src && on.doubt && on.act ? '<b>This one can be trusted,</b> because it says where it knows it from, where it doesn\'t, and how to reach a person.' : '<b>Better.</b> ' + (!on.src ? 'Where does it know that from?' : !on.act ? 'And what do I do now, if that doesn\'t help?' : 'What if it doesn\'t know?');
  }
  var qs = UX.seg(Q.map(function (x) { return x[0]; }), function (i) { q = i; draw(); }, 'Question');
  b.appendChild(el('div', { style: 'display:grid;gap:8px;margin-bottom:12px' }, [['src', 'Show sources and time'], ['doubt', 'Admit doubt'], ['act', 'Ways on: a person, "That\'s wrong"']].map(function (o) { var i = el('input', { type: 'checkbox', onchange: function () { on[o[0]] = i.checked; draw(); } }); return el('label', { style: BOX + 'background:#f6ecd8;cursor:pointer;display:flex;gap:10px;align-items:center' }, [i, el('span', { text: o[1], style: 'min-width:0' })]); })));
  [qs, art, say].forEach(function (x) { b.appendChild(x); }); qs.go(1);
});

BENCH.judge('credit-cases', {
items: [
  { q: 'A portrait photo of a happy "passenger" for the website, made by AI', options: [['Write "Our regular passenger Tom" under it', 'An invented witness. That\'s deception.'], ['Photograph real passengers, with their consent', 'True, and nicer.'], ['Put it up without saying anything', 'People believe it\'s real.']], answer: 1 },
  { q: 'The new logo should be made by AI', options: [['Collect ideas with AI, draw it yourself', 'Then it\'s your work, and more easily protected.'], ['Take the first result', 'Possibly anybody may copy it, and it may resemble another.'], ['Simply take another company\'s logo as a basis', 'No comment.']], answer: 0 },
  { q: 'Interviews with patients are to be summed up by an AI', options: [['Quickly put them in, nobody will notice', 'Health data. That can have serious consequences.'], ['Clarify consent, approval and contract first, then without names', 'In this order.'], ['Post them in a public chat', 'Please don\'t.']], answer: 1 },
  { q: 'A client asks: "Did you do that yourself?" You had help from AI', options: [['"Yes, everything."', 'It\'ll come out, and then nothing is believed any more.'], ['"The concept and the texts, yes. For the example pictures, I used AI."', 'Clear and confident.'], ['Change the subject', 'That\'s also an answer.']], answer: 1 },
  { q: 'The AI suggests a layout that looks exactly like a competitor\'s', options: [['Take it, the AI is to blame', 'You publish it. You\'re responsible.'], ['Change it so far that it comes from your own content', 'Good. And look at what made it so similar.'], ['Change only the colour', 'Still the same.']], answer: 1 }
],
end: 'In all five cases, the same thing helps: imagine that everybody sees how it came about. Would you be fine with it?'
});
})();
