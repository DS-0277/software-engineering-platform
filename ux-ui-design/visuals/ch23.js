/* Pictures and small labs of chapter 23 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone, BOX = 'width:100%;box-sizing:border-box;max-width:360px;margin:12px auto;background:#f6ecd8;border:2px solid #7a5637;border-radius:14px;padding:16px;color:#2e241b;font-size:17px';

KT3D.lab('eight-people', { set: 'ferryhall', view: { dist: 11, y: 1.2, z: 0.8, pitch: 0.3, yaw: 0.05 },
  actors: { kiosk: ['t_kiosk', { x: 0, z: 0.1, s: 1.05, tint: 'teal', tag: 'machine', info: ['The ticket machine', 'Small letters, no sound, screen at 1.5 metres, 20 seconds of patience.'] }],
    w: ['t_chair', { x: -3.3, z: 1.6, ry: 0.5, tint: 'persimmon' }],
    w2: ['t_person', { x: -3.3, y: 0.3, z: 1.6, ry: 0.5, s: 0.85, tint: 'lake', tag: 'wheelchair', info: ['Uses a wheelchair', 'Lasting. The screen hangs too high and mirrors the ceiling lamp.'] }],
    b: ['t_person', { x: -2.0, z: 2.2, ry: 0.3, tint: 'plum', tag: 'blind', info: ['Is blind', 'Lasting. The machine doesn\'t say a word. The phone does, if the app has names for its buttons.'] }],
    c: ['cane', { x: -1.62, z: 2.35, ry: 0.3 }],
    d: ['t_person', { x: -0.9, z: 2.9, ry: 0.1, tint: 'moss', tag: 'deaf', info: ['Is deaf', 'Lasting. Never hears the announcement about the change of pier.'] }],
    a: ['t_person', { x: 0.4, z: 2.9, ry: -0.1, tint: 'mustard', tag: 'arm in plaster', info: ['Broke an arm on Tuesday', 'For six weeks. Everything with one hand, and it\'s the wrong one.'] }],
    p: ['t_person', { x: 1.6, z: 2.4, ry: -0.3, tint: 'rose', tag: 'pushchair', info: ['One hand on the pushchair', 'Just now. One thumb is free, and half of the attention.'] }],
    p2: ['t_pushchair', { x: 2.2, z: 2.75, ry: 2.6, tint: 'teal' }],
    s: ['t_person', { x: 3.0, z: 1.8, ry: -0.5, tint: 'butter', tag: 'low sun', info: ['The sun is in the way', 'Just now. Pale grey letters are gone.'] }],
    t: ['t_person', { x: 3.6, z: 0.8, ry: -0.8, tint: 'clay', tag: 'new language', info: ['Speaks little English', 'For a while. Short sentences and pictures help.'] }],
    t2: ['t_case', { x: 4.15, z: 1.1, ry: -0.6, tint: 'lake' }],
    h: ['t_person', { x: 2.0, z: 0.5, ry: -1.0, tint: 'night', tag: 'very tired', info: ['Fourteen hours of night shift', 'Just now. Remembers nothing from the page before.'] }] },
  scenes: [
    { tab: 'Who gets a ticket?', start: ['Eight people', 'One of them has just now managed to buy a ticket. Guess who.'], steps: [
      { t: 'Too high', p: 'The wheelchair user sees the ceiling lamp in the screen, and no letters.', do: { w: { idle: 'shake' }, w2: { idle: 'shake' } } },
      { t: 'Too quiet', p: 'The blind passenger touches a smooth sheet of glass. There\'s nothing to feel and nothing to hear.', do: { w: { idle: 'none' }, w2: { idle: 'none' }, b: { idle: 'shake' } } },
      { t: 'Too fast', p: 'With one hand: money out, wallet back, phone away. "Session ended."', do: { b: { idle: 'none' }, a: { idle: 'shake' }, p: { idle: 'shake' } } },
      { t: 'The result', p: 'Only the deaf passenger has a ticket. And misses the ferry, because the change of pier was only announced.', do: { a: { idle: 'none' }, p: { idle: 'none' }, d: { idle: 'shake' } }, pop: ['red', 'Flow broken', 'Eight passengers, no arrival. Nobody here did anything wrong.', 'close', 'I see'] }
    ] },
    { tab: 'What helps several at once', start: ['Four changes', 'Each was made for one person. Watch who else nods.'], steps: [
      { t: 'Screen lower and tilted', p: 'Made for the wheelchair. Also helps against the sun, and children.', do: { kiosk: { y: -0.25, idle: 'glow' }, w2: { idle: 'nod' }, s: { idle: 'nod' }, d: { idle: 'none' } } },
      { t: 'A voice, and buttons to feel', p: 'Made for the blind passenger. Also helps everybody whose eyes are tired.', do: { b: { idle: 'nod' }, h: { idle: 'nod' } } },
      { t: 'More time, less text', p: 'Made for one hand. Also helps those who are translating in their head.', do: { a: { idle: 'nod' }, p: { idle: 'nod' }, t: { idle: 'nod' } } },
      { t: 'Everything that\'s said is also shown', p: 'Made for the deaf passenger. Also helps everybody in a loud hall.', do: { d: { idle: 'nod' }, kiosk: { idle: 'none' } } }
    ] }
  ] });

BENCH.steps('pour-map', {
steps: [
  { t: 'P: Perceivable', p: 'Can everybody take it in, with eyes, ears or fingers?', cards: [['1.1 Text alternatives', 'The photo of Tern has a description.', 'teal'], ['1.2 Time-based media', 'The safety film has captions.', 'teal'], ['1.3 Adaptable', 'Headings are real headings.', 'teal'], ['1.4 Distinguishable', 'Contrast 4.5 to 1. Text can be enlarged to 200%.', 'teal']] },
  { t: 'O: Operable', p: 'Can everybody work it, with a mouse, keyboard, voice or a switch?', cards: [['2.1 Keyboard accessible', 'Buying a ticket works without a mouse.', 'mustard'], ['2.2 Enough time', '"Would you like more time?"', 'mustard'], ['2.3 Seizures', 'Nothing flashes more than three times a second.', 'mustard'], ['2.4 Navigable', 'You see where the focus is.', 'mustard'], ['2.5 Input modalities', 'Targets of at least 24 by 24.', 'mustard']] },
  { t: 'U: Understandable', p: 'Does everybody understand what\'s written and what happens?', cards: [['3.1 Readable', 'The page says which language it\'s in.', 'rose'], ['3.2 Predictable', 'Help is always in the same place.', 'rose'], ['3.3 Input assistance', 'The error says how to repair it.', 'rose']] },
  { t: 'R: Robust', p: 'Does it also work with aids that we don\'t know?', cards: [['4.1 Compatible', 'Every button has a name, a role and a state that a screen reader can read.', 'lake']] }
]
});

BENCH.judge('which-rule', {
items: [
  { q: 'A ferry company with 42 employees sells tickets online to people in the EU.', options: [['Nothing applies, ferries aren\'t online shops', 'Passenger transport and online selling are both mentioned in the EAA.'], ['Very probably the EAA. Get a lawyer and test against WCAG AA', 'More than 10 people, consumers in the EU, online sales.'], ['Only the ADA', 'That\'s an American law.']], answer: 1 },
  { q: 'An American city with 80,000 inhabitants has a website for bus passes.', options: [['ADA Title II, WCAG 2.1 AA, by 26 April 2027', 'Public body, 50,000 or more.'], ['By 26 April 2028', 'That date is for smaller ones.'], ['The EAA', 'That would only be the case for sales to consumers in the EU.']], answer: 0 },
  { q: 'A potter in Lyon, alone, sells cups through an online shop.', options: [['EAA, exactly like a large company', 'There\'s an exception for very small companies with services.'], ['The exception for very small companies probably applies. An accessible shop is still a good idea', 'More customers, less trouble when the workshop grows.'], ['Online shops of one person are forbidden', 'No.']], answer: 1 },
  { q: 'A private hotel in Florida gets a letter: "Your booking page can\'t be used with a screen reader."', options: [['Ignore it, there\'s no technical rule', 'There are thousands of such lawsuits a year.'], ['Take it seriously: ask a lawyer, and start repairing today', 'Courts usually look at WCAG AA.'], ['Switch off the website', 'Then nobody books at all.']], answer: 1 }
],
end: 'Did you notice? In all four cases, WCAG AA is the sensible answer. Whoever builds that way sleeps better, in whatever country.'
});

UX.eyes('five-eyes', {
screen: P('t text "Alder, 09:40" size=24 weight=700\np text "Pier 2, arrival 10:15" color=soft\nq text "9 places left" color=#c2ad86 size=13\nl line\nr frame dir=row justify=between\n  r1 text "2 adults"\n  r2 text "$24" weight=700\nb button "Pay $24" w=fill kind=main'),
eyes: ['normal', 'blur', 'cloudy', 'sun', 'green', 'gray'],
say: { normal: 'As drawn. Even here, "9 places left" is hard to see.', blur: 'Without glasses. Large and bold survives. 13 pixels don\'t.', cloudy: 'Cataracts, common from 60 onwards. Everything loses contrast.', sun: 'On the pier. What had 4.5 to 1 is just about readable. What had 2 to 1 is gone.', green: 'Green weakness. Teal turns greyish. The word on the button stays.', gray: 'Only grey. If it still works here, colour is never the only sign.' }, o: { rough: true }
});

UX.tabs('reader-view', {
tabs: [
 ['Seen', P('n frame dir=row justify=between align=center\n  n1 icon name=back alt="Back"\n  n2 icon name=heart alt="Favourite"\nt text "Tern" size=28 weight=700\ni img kind=island h=120 radius=10 alt="Tern"\np text "Beach, café, 75 minutes"\nb button "Buy ticket" w=fill kind=main'), 'Everything clear, for eyes.', ''],
 ['Heard, before', '<div style="' + BOX + '"><ol style="margin:0;padding-left:22px"><li>Button</li><li>Button</li><li>Tern</li><li>Image, IMG underscore 4711 dot jpg</li><li>Beach, café, 75 minutes</li><li>Buy ticket</li></ol></div>', 'Two buttons without a name. "Tern" isn\'t a heading, "Buy ticket" isn\'t a button (only a coloured box).', 'bad'],
 ['Heard, after', '<div style="' + BOX + '"><ol style="margin:0;padding-left:22px"><li>Back, button</li><li>Favourite, switch, off</li><li>Tern, heading level 1</li><li>Long, empty beach with a red lighthouse, image</li><li>Beach, café, 75 minutes</li><li>Buy ticket to Tern, button</li></ol></div>', 'Name, role, state. The look hasn\'t changed by a single pixel.', 'good']
], o: { rough: true }
});

UX.lab('keyboard-only', function (b) {
  var old = true, t0 = 0, n = 0, on = false, bar = el('div', { class: 'k3-tabs', style: 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px' }), box = el('div', { style: BOX }), say = el('div', { class: 'sf-r', 'aria-live': 'polite', text: 'Click "Start". The time runs until you\'ve bought.' });
  var st = el('style', { text: '.kbold *:focus,.kbold *:focus-visible{outline:none!important;box-shadow:none!important}.kbnew *:focus,.kbnew *:focus-visible{outline:4px solid #5c3559!important;outline-offset:3px!important}' });
  function B(t, f, more) { return el('button', Object.assign({ text: t, onclick: f, style: 'font:600 16px system-ui,sans-serif;min-height:44px;border:2px solid #7a5637;border-radius:10px;background:#e8d9ba;color:#2e241b;padding:6px 12px' }, more || {})); }
  function done(x) { if (!on) return; if (x !== 'Tern') { say.className = 'sf-r bad'; say.textContent = 'That was a ticket to ' + x + '. Marek wanted to go to Tern. Go on!'; return; } on = false; say.className = 'sf-r good'; say.innerHTML = '<b>Bought: ' + Math.round((Date.now() - t0) / 1000) + ' seconds, ' + n + ' times Tab.</b> ' + (old ? 'You had to count, because nothing showed where you were. Now try the new page.' : 'You always saw where you were, and "Skip to the sailings" saved you the menu.'); }
  function draw() { box.className = old ? 'kbold' : 'kbnew'; var menu = ['Home', 'Islands', 'Prices', 'Offers', 'News', 'About us', 'Jobs', 'Help'].map(function (m) { return B(m, function () { say.className = 'sf-r'; say.textContent = '"' + m + '" was opened. Not now!'; }, { style: 'font:15px system-ui,sans-serif;min-height:36px;border:0;background:#dfcda6;color:#2e241b;border-radius:8px;padding:4px 10px' }); }), L = ['Alder', 'Rowan', 'Tern'].map(function (x) { return el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin-top:10px' }, [el('span', { text: x }), old ? B('Buy', function () { done(x); }) : B('Buy ticket to ' + x, function () { done(x); })]); });
    var skip = B('Skip to the sailings', function () { L[0].lastChild.focus(); }), start = B('Start', function () { on = true; t0 = Date.now(); n = 0; say.className = 'sf-r'; say.textContent = 'Go! Only the keyboard.'; }, { style: 'font:700 16px system-ui,sans-serif;min-height:44px;border:0;border-radius:10px;background:#17695f;color:#fff8ea;padding:6px 18px;margin-bottom:10px' });
    box.replaceChildren.apply(box, [start].concat(old ? [] : [el('div', { style: 'margin-bottom:10px' }, [skip])], [el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px' }, menu)], L)); }
  [['The old page', true], ['The new page', false]].forEach(function (x, i) { var t = el('button', { type: 'button', text: x[0], class: i ? '' : 'on', onclick: function () { old = x[1]; on = false; [].forEach.call(bar.children, function (c) { c.className = c === t ? 'on' : ''; }); say.className = 'sf-r'; say.textContent = 'Click "Start". The time runs until you\'ve bought.'; draw(); } }); bar.appendChild(t); });
  box.addEventListener('keydown', function (e) { if (e.key === 'Tab') n++; }); b.appendChild(st); b.appendChild(bar); b.appendChild(box); b.appendChild(say); draw();
});

UX.lab('calm-screen', function (b) {
  var W = [['ad', 'Offers that change', 1, 'Movement pulls the eye away, and nobody asked for it.'], ['count', 'Countdown in red', 1, 'Stress costs mistakes. Reserved is reserved.'], ['joke', 'Funny texts', 1, 'Whoever is tired has to translate the joke first.'], ['recap', 'Show the chosen trip again', 0, 'Nobody has to remember it.'], ['next', 'Say what comes next', 0, 'Takes away the fear of the button.'], ['help', 'A telephone number', 0, 'The way out, if nothing else works.']], on = { ad: 1, count: 1, joke: 1 }, tick = 0, big = el('div', { style: BOX }), list = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:4px 14px' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  say.textContent = 'Leila, after 14 hours at work. What is there to do on this page? Look for three seconds.';
  function line(t, st) { return el('div', { text: t, style: st || '' }); }
  function draw() { var k = [line('Payment', 'font-size:24px;font-weight:700;margin-bottom:8px')]; if (on.recap) k.push(line('Alder, today 18:20, 1 adult, $12', 'background:#e8d9ba;border-radius:10px;padding:10px;margin-bottom:10px;font-weight:600')); if (on.ad) k.push(line(['20% off ice cream on Tern!', 'New: ferry mugs!', 'Win a weekend!'][tick % 3], 'background:' + ['#e2a93b', '#b8d3c4', '#e3b3a4'][tick % 3] + ';border-radius:10px;padding:10px;margin-bottom:10px;font-weight:700')); if (on.count) k.push(line('Only 4:' + String(59 - tick % 60).padStart(2, '0') + ' left!!', 'color:#a5321f;font-weight:700;margin-bottom:10px'));
    if (on.joke) k.push(line('Ahoy, landlubber! Time to walk the plank of payment!', 'margin-bottom:10px')); if (on.next) k.push(line('Next, you pay. Then the ticket is on your phone.', 'margin-bottom:10px')); k.push(line(on.recap ? 'Pay $12' : 'Continue', 'background:#17695f;color:#fff8ea;border-radius:10px;padding:12px;text-align:center;font-weight:700')); if (on.help) k.push(line('Rather by phone? 555 0142', 'text-align:center;margin-top:10px')); big.replaceChildren.apply(big, k); }
  W.forEach(function (w) { var c = el('input', { type: 'checkbox', checked: !!on[w[0]], style: 'width:20px;height:20px;accent-color:#17695f', onchange: function () { on[w[0]] = c.checked ? 1 : 0; draw(); var good = W.filter(function (x) { return !!on[x[0]] !== !!x[2]; }).length; say.className = 'sf-r ' + (good === 6 ? 'good' : ''); say.innerHTML = w[3] + (good === 6 ? ' <b>Six of six. One page, one task, no fear.</b>' : ' <b>' + good + ' of 6.</b>'); } }); list.appendChild(el('label', { style: 'display:flex;gap:10px;align-items:center;min-height:40px' }, [c, w[1]])); });
  setInterval(function () { if (b.isConnected && (on.ad || on.count) && !matchMedia('(prefers-reduced-motion: reduce)').matches) { tick++; draw(); } }, 1500); b.appendChild(big); b.appendChild(list); b.appendChild(say); draw();
});

UX.lab('caption-edit', function (b) {
  var C = [['Life jackets', '"LIFE JACKETS ARE LOCATED UNDERNEATH EACH AND EVERY ONE OF THE SEATS ON BOARD THIS VESSEL TODAY"', [['Life jackets are under your seat.', 1, 'One line, seven words. Read in two seconds.'], ['LIFE JACKETS ARE LOCATED UNDERNEATH EACH AND EVERY ONE OF THE SEATS ON BOARD THIS VESSEL TODAY', 0, 'Seventeen words in three seconds, all in capitals. Nobody can do that.']]],
    ['A horn sounds', '(no caption)', [['(nothing)', 0, 'Then deaf passengers don\'t know that a signal was given.'], ['[7 short blasts, 1 long blast]', 1, 'Important sounds belong in square brackets.']]],
    ['The captain speaks, off screen', '"Go to the meeting point."', [['Go to the meeting point.', 0, 'Who says that? The person in the picture has the mouth closed.'], ['CAPTAIN: Go to the meeting point.', 1, 'If you can\'t see who\'s speaking, write it.']]],
    ['The way there', '"follow the green science"', [['Follow the green science.', 0, 'Typical of automatic captions: it sounds right and is wrong.'], ['Follow the green signs.', 1, 'Automatic captions are a draft. A person reads them.']]],
    ['Music at the end', '"la la la la"', [['[calm music]', 1, 'Says that nothing important is coming.'], ['la la la la', 0, 'Not helpful.']]]], pick = C.map(function (c) { return c[2].filter(function (o) { return !o[1]; })[0]; }), i = 0, timer = 0;
  var film = el('div', { style: BOX + ';background:#2e241b;color:#f6ecd8;min-height:190px;display:flex;flex-direction:column;justify-content:space-between;gap:12px' }), row = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0' }), opts = el('div', { style: 'display:grid;gap:8px' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  function draw(play) { film.replaceChildren(el('div', { text: 'Scene ' + (i + 1) + ' of 5: ' + C[i][0], style: 'font-size:15px;color:#dfcda6' }), el('div', { text: ['🦺', '📯', '⚓', '🚪', '🎵'][i], 'aria-hidden': 'true', style: 'font-size:44px;text-align:center;line-height:1.2' }), el('div', { text: pick[i][0], style: 'background:#120d08;padding:6px 10px;border-radius:6px;text-align:center;font-weight:600;overflow-wrap:anywhere' }));
    opts.replaceChildren.apply(opts, C[i][2].map(function (o) { return el('button', { type: 'button', class: 'dk-b' + (pick[i] === o ? ' on' : ''), 'aria-pressed': String(pick[i] === o), text: o[0], style: 'text-align:left;white-space:normal;overflow-wrap:anywhere;font:16px system-ui,sans-serif;padding:10px 12px;border-radius:10px;color:#2e241b;border:2px solid ' + (pick[i] === o ? '#17695f' : '#c9b48a') + ';background:' + (pick[i] === o ? '#d3e5d6' : '#f6ecd8'), onclick: function () { pick[i] = o; draw(); } }); }));
    var good = pick.filter(function (o) { return o[1]; }).length; say.className = 'sf-r ' + (pick[i][1] ? 'good' : 'bad'); say.innerHTML = pick[i][2] + ' <b>' + good + ' of 5 are good' + (good === 5 ? '. The film can go on board!' : '.') + '</b>'; [].forEach.call(row.children, function (x, k) { x.className = k === i ? 'on' : ''; }); }
  row.classList.add('k3-tabs'); C.forEach(function (c, k) { row.appendChild(el('button', { type: 'button', text: String(k + 1), 'aria-label': 'Scene ' + (k + 1), style: 'min-width:44px', onclick: function () { i = k; clearInterval(timer); draw(); } })); });
  row.appendChild(el('button', { type: 'button', text: 'Play all', onclick: function () { clearInterval(timer); i = 0; draw(); timer = setInterval(function () { if (i === 4 || !b.isConnected) { clearInterval(timer); return; } i++; draw(); }, 2500); } })); [film, row, opts, say].forEach(function (x) { b.appendChild(x); }); draw();
});

BENCH.dials('find-rate', {
controls: [{ id: 'tool', label: 'Checking tool', options: [['no', 'no'], ['yes', 'yes, 5 minutes']] }, { id: 'key', label: 'Keyboard and zoom', options: [['no', 'no'], ['yes', 'yes, 20 minutes']] }, { id: 'sr', label: 'Screen reader, yourself', options: [['no', 'no'], ['yes', 'yes, 40 minutes']] }, { id: 'ppl', label: 'People who use aids', min: 0, max: 5, step: 1, value: 0 }],
run: function (v) { var left = 40, t = 0; if (v.tool === 'yes') { left *= .6; t += 5; } if (v.key === 'yes') { left *= .75; t += 20; } if (v.sr === 'yes') { left *= .72; t += 40; } left *= Math.pow(.7, v.ppl); t += v.ppl * 60; var f = Math.round(40 - left); return { f: f, t: t, people: v.ppl, bars: [['Found', f, 'teal', f + ' of 40'], ['Still there', 40 - f, 'persimmon', String(40 - f)]], say: '<b>' + (t < 60 ? t + ' minutes' : (t / 60).toFixed(1).replace('.0', '') + ' hours') + ' of work.</b> ' + (f === 0 ? 'Whoever doesn\'t look finds nothing.' : v.ppl === 0 && v.tool === 'yes' && v.key === 'no' && v.sr === 'no' ? 'The quickest gain. But "zero errors" here means "24 still undiscovered".' : v.ppl >= 3 ? 'People find what no tool even asks: whether it makes sense.' : 'Each way finds something else.') }; },
goals: [['Find 15 obstacles in 5 minutes', function (v, r) { return r.f >= 15 && r.t <= 5; }], ['Find at least 30 of 40', function (v, r) { return r.f >= 30; }]], tries: [{ tool: 'yes', key: 'no', sr: 'no', ppl: 0 }, { tool: 'yes', key: 'yes', sr: 'yes', ppl: 3 }]
});

UX.hot('access-notes', {
screen: P('n frame dir=row gap=8 align=center\n  n1 icon name=back alt="Back"\n  n2 text "Alder" size=24 weight=700\nf field "Passengers" value="2" hint="Children under 4 travel free"\ne frame dir=row gap=8 align=center\n  e1 icon name=warn color=red\n  e2 text "Only 9 places left" color=red weight=600\nb button "Pay $24" w=fill kind=main'),
parts: { n1: ['1. Back', 'Button. <b>Name:</b> "Back to the sailings". Focus no. 1.'], n2: ['2. Alder', '<b>Heading level 1.</b> When the page opens, the focus goes here, so that people hear where they are.'], f: ['3. Passengers', 'The label is connected, the hint belongs to the field (<code>aria-describedby</code>). <b>State:</b> an error is read out along with the field. Focus no. 2.'], e: ['4. The message', 'Appears later. <b>Is read out by itself,</b> politely, without moving the focus (<code>role="status"</code>). The icon is decoration: empty.'], b: ['5. Pay', '<b>Name:</b> "Pay $24". While it\'s loading: "Paying". Focus no. 3.'] },
all: 'Five notes, five minutes. Without them, Theo would have had to guess five times.', o: { rough: true }
});
})();
