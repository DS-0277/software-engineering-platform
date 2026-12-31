/* Pictures and small labs of chapter 25 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone, BOX = 'width:100%;box-sizing:border-box;max-width:360px;margin:12px auto;background:#f6ecd8;border:2px solid #7a5637;border-radius:14px;padding:16px;color:#2e241b;font-size:17px';

UX.axes('push-map', {
text: 'To the right: the person knows what happens. Upwards: the person benefits.',
x: ['hidden', 'open'], y: ['only the company benefits', 'the person benefits'],
items: [['"You sail often. A ten-trip card saves you $36"', .9, .9, 'Open, true, and good for the person. <b>This is help.</b> Leila has been waiting for that hint for years.', 'teal'],
 ['A larger "Continue" button', .8, .62, 'It pushes a little, but in the direction in which the person wanted to go anyway.', 'moss'],
 ['Newsletter already ticked', .28, .2, 'Many don\'t see it. The company relies on that. <b>A trick,</b> and in the EU it doesn\'t count as consent.', 'persimmon'],
 ['The ten-trip card slips into the basket', .15, .3, 'Priya\'s idea. Some may even benefit. But nobody decided it. <b>A trick,</b> and forbidden in many places.', 'red'],
 ['Pension contribution, set by default', .55, .82, 'Employees are told, and can say no. Many save more that way. Well known, and hotly debated: is a good purpose enough?', 'lake'],
 ['Large advertisement, marked as such', .88, .3, 'Helps mostly the company. But everybody can see what it is. That\'s allowed.', 'mustard']]
});

UX.hot('speedy', {
screen: P('t text "Tern from $9*" size=24 weight=700\nh frame fill=red pad="6 10" radius=6\n  h1 text "Only 04:59 left at this price!" color=cream weight=600\np text "17 people are looking at this trip" color=persimmon\ni check "Travel insurance $12.50" on=true\nn check "Don\'t send me no news" on=false\nf text "+ service fee $9.90 (last step)" color=faint size=11\nb button "YES, SAVE NOW!" w=fill kind=main\nx text "No, I like paying too much" color=faint size=11 talign=center w=fill'),
parts: { t: ['Bait price', 'Nobody pays $9. The little star leads to: "Children, Tuesdays, November". <b>Drip pricing</b> together with the fee below.'], h: ['False hurry', 'Reload the page: 04:59 again. <b>Fake urgency.</b> A real deadline is allowed: "Reserved until 14:20".'], p: ['False popularity', 'The number is made by chance. <b>Fake social proof.</b> If it\'s true, it may be there.'], i: ['Already ticked', '<b>Preselection.</b> For extra costs, that\'s forbidden in the EU, for example.'], n: ['Trick wording', 'Tick or not? A double "no". <b>Trick wording</b> only has one purpose: that you give up.'], f: ['Hidden costs', 'In 11 pixels, in pale grey, at the very end. <b>Hidden costs</b> are also the most common reason why people give up a purchase.'], x: ['Shame', '<b>Confirmshaming:</b> whoever says no is supposed to feel stupid.'] },
all: 'Seven tricks on one page. And there\'s an eighth: the "no" is so small that it looks like a footnote (visual interference).', o: { rough: true }
});

BENCH.judge('ask-moment', {
items: [
  { q: 'Notifications, so that Leila hears about cancellations.', options: [['At the first start', 'Leila doesn\'t know the app yet. "No" is the safe answer.'], ['After the first purchase: "Shall we tell you if the 18:20 is cancelled?"', 'Now everybody understands what it\'s good for.'], ['Never, just write it in the help section', 'Then it helps nobody.']], answer: 1 },
  { q: 'Location, for the way to the pier.', options: [['When somebody taps on "Show me the way"', 'The reason is on the button.'], ['Always, also in the background', 'For a walk of four minutes?'], ['When registering', 'What does registering have to do with my location?']], answer: 0 },
  { q: 'The camera, to scan a paper ticket.', options: [['At the start, together with the others', 'A stack of questions. Everything gets refused.'], ['On tapping "Scan a ticket", with a sentence before it', 'Clear and once only.'], ['By post', 'Well.']], answer: 1 },
  { q: 'Contacts, so that friends can be invited.', options: [['Load the whole address book', 'That\'s the data of 300 people who were never asked.'], ['Let people choose one contact, or share a link', 'It works entirely without this permission.'], ['Ask every week', 'Nagging.']], answer: 1 }
],
end: 'The rule: ask at the moment at which the benefit is visible. And if there\'s a way without asking, take it.'
});

UX.lab('count-steps', function (b) {
  var W = { 'Speedy Isles': { 'join': ['Join now!'], 'leave': ['Account', 'Contract details', 'Manage contract', 'End subscription', 'Are you really sure?', 'Why? (choose 1 of 9)', 'No, no discount', 'No, not a break either', 'Ring us (Mon to Thu, 10 to 12)', 'Wait on hold: 14 minutes', 'Send a letter'] }, 'Lantern Ferries': { 'join': ['Take the card', 'Confirm: $12 a month'], 'leave': ['My card', 'End the card', 'Confirm: ends on 30 June'] } }, C = Object.keys(W), c = 0, m = 'join', i = 0, box = el('div', { style: BOX }), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), seen = {};
  function draw() { var L = W[C[c]][m]; box.replaceChildren(el('div', { text: C[c] + ': ' + (m === 'join' ? 'joining' : 'leaving'), style: 'font-weight:700;margin-bottom:12px' })); if (i < L.length) { box.appendChild(el('button', { type: 'button', text: L[i], onclick: function () { i++; draw(); }, style: 'font:600 16px system-ui,sans-serif;width:100%;min-height:48px;border:0;border-radius:10px;padding:8px 12px;white-space:normal;background:' + (m === 'leave' && !c ? '#dfcda6;color:#2e241b' : '#17695f;color:#fff8ea') })); box.appendChild(el('div', { text: 'Clicks so far: ' + i, style: 'margin-top:12px;font-size:15px' })); say.className = 'sf-r'; say.textContent = i ? 'Go on.' : 'Click the button.'; }
    else { seen[C[c] + m] = L.length; box.appendChild(el('div', { text: m === 'join' ? '✓ You\'re in.' : '✓ You\'re out.', style: 'font-size:22px;font-weight:700' })); box.appendChild(el('div', { text: L.length + (L.length === 1 ? ' step' : ' steps'), style: 'margin-top:8px' })); say.className = 'sf-r ' + (L.length > 5 ? 'bad' : 'good'); say.innerHTML = L.length > 5 ? '<b>1 step in, 11 steps out.</b> Would you ever subscribe to anything here again?' : m === 'leave' ? '<b>2 in, 3 out.</b> One more, because the end date has to be confirmed. That\'s fair.' : c ? 'With the price on the button. Now try leaving.' : 'One click, without a price. Now try leaving.'; } }
  var s1 = UX.seg(C, function (k) { c = k; i = 0; draw(); }, 'Company'), s2 = UX.seg(['Join', 'Leave'], function (k) { m = k ? 'leave' : 'join'; i = 0; draw(); }, 'What'); [s1, s2, box, say].forEach(function (x) { b.appendChild(x); }); s1.go(0); s2.go(0);
});

UX.tabs('hook-rebuild', {
tabs: [
 ['With hooks', P('t frame dir=row justify=between align=center w=fill\n  t1 text "Day 12!" weight=700 color=persimmon\n  t2 icon name=bell color=red alt="9 messages"\nf frame fill=peach pad=12 radius=10 gap=4 w=fill\n  f1 text "Don\'t lose your streak!" weight=700\n  f2 text "Open the app every day"\nn1 frame fill=sand pad=12 radius=10 w=fill\n  n2 text "10 lighthouses you must see"\nn3 frame fill=sand pad=12 radius=10 w=fill\n  n4 text "Pia has overtaken you!"\nn5 frame fill=sand pad=12 radius=10 w=fill\n  n6 text "Loading more ..." color=soft'), 'Streak, red dot, a competition, a feed without an end. Where\'s the ferry? Nowhere.', 'bad'],
 ['Without', P('t text "18:20 to Alder" size=26 weight=700\np text "Sailing. Pier 2. In 25 minutes."\nb button "Show ticket" w=fill kind=main\nl line\nx text "That\'s all for today." color=soft'), 'Four seconds, then the phone goes back into the pocket. <b>Success is when Leila is gone quickly.</b>', 'good']
], o: { rough: true }
});

FLOW.fold('harm-fold', { text: 'The same idea, seen by six people.', items: [
  ['Mai and friends', 'Meet on deck. <b>Wonderful.</b> That\'s who the idea was made for.', 'moss'],
  ['Somebody with a violent ex-partner', 'The ex sees: 18:20, Alder, alone. <b>Danger to life.</b> For this one person, the feature may never be switched on by itself.', 'persimmon'],
  ['Leila, a nurse', 'Patients see when Leila travels home. Uncomfortable. <b>Who counts as a "friend"?</b>', 'mustard'],
  ['Ines, with the café', 'Burglars see that Ines is on the ferry and the house is empty.', 'plum'],
  ['A 13-year-old', 'Strangers send friend requests. <b>Protection of children.</b>', 'rose'],
  ['Everybody, after a data leak', 'Two years of movements, with names. What for? <b>Delete it after the trip.</b>', 'lake']
] });
})();
