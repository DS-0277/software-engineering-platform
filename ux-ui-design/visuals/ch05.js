/* Pictures and small labs of chapter 5 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;

BENCH.talk('rewrite-question', {
cases: [{ title: 'With Jo, 22, at the pier', who: 'Jo', intro: 'You\'d like to know how Jo buys tickets.', turns: [
  { say: '"Hi. You wanted to ask me something?"', options: [['"Do you like our app?"', '"It\'s okay." End of the story.', 0], ['"How did you get your ticket today?"', '"Funny story. I started on the phone, and then ..." There you go.', 2], ['"Would you buy more tickets if the app was better?"', '"Maybe?" Jo wants to be kind.', 0]], best: 1 },
  { say: '"... and then I went to the window after all."', options: [['"Because the app was too complicated, right?"', '"Yes, probably." You put the reason into Jo\'s mouth.', 0], ['"What happened just before you decided to do that?"', '"It asked me for a code. I looked at my friend, and we both laughed."', 2], ['"Why?"', '"Don\'t know." A bare "why" sounds like an exam.', 1]], best: 1 },
  { say: '"It asked me for some kind of code."', options: [['"That\'s the destination code. It\'s on page 3 of the PDF."', 'Now you\'re explaining. You\'re here to listen.', 0], ['"What did you think it was?"', '"A voucher code! I thought: well, I haven\'t got one, so I can\'t buy."', 2], ['"Did you find it?"', '"No."', 1]], best: 1 },
  { say: '"I thought it was only for people with vouchers."', options: [['"Interesting!"', 'Fine, but then Jo repeats what sounds interesting to you.', 1], ['"So you\'d prefer a list of islands?"', '"Yes, sure." Of course. That was your idea.', 0], ['"And then?"', 'Two words, and Jo tells you about the queue, about Bea and about the ferry that was nearly gone.', 2]], best: 2 }
], end: 'Short, open and curious. The best questions in this talk were the shortest.' }]
});

BENCH.talk('nurse-room', {
cases: [{ title: 'Leila Haddad, 34, after a night shift', who: 'Leila', intro: 'You\'re sitting in the harbour café. The next ferry leaves in 50 minutes.', turns: [
  { say: 'Leila stirs the coffee. "So, what do you want to know?"', options: [['"First: is it all right if I take notes? You can stop whenever you like."', 'Leila nods and relaxes. "Sure."', 2], ['"What do you think of our app?"', '"It works. Sometimes." A closed door, right at the beginning.', 0], ['"I have 32 questions."', 'Leila looks at the clock.', 0]], best: 0 },
  { say: '"All right. Go ahead."', options: [['"What was the last journey home like?"', '"This morning! That was a story." And then it comes.', 2], ['"How often do you travel?"', '"Five times a week." Good to know, but no story yet.', 1], ['"Is the wind often a problem?"', '"Sometimes, yes."', 0]], best: 0 },
  { say: '"At six I got the message that the Puffin stays in the harbour ..."', options: [['"From our app?"', '"No, from Kaya." You\'ve lost a bit of time, but fine.', 1], ['"The message?"', '"From Kaya, who lives beside the harbour. Kaya writes to the whole street, 31 people." Two words, and there\'s a complete warning system.', 2], ['"Yes, we plan to do push messages."', '"Oh, nice." Leila stops telling the story and waits for what you plan.', 0]], best: 1 },
  { say: '"... So then I slept on the couch in the ward room for two hours."', options: [['"Oh, that must have been terrible!"', '"Well, no, it was quite nice, actually." You put a feeling into the room that wasn\'t there.', 0], ['Say nothing and wait.', 'Four seconds. "Actually ... I do that quite often. I\'d rather wait there than at the pier. It\'s warm, and there\'s tea."', 2], ['"Next question: how do you pay?"', 'The couch was the most interesting thing up to now. Gone.', 0]], best: 1 },
  { say: '"I have to go in five minutes."', options: [['"Is there something I should have asked?"', '"Yes. How I know that the ticket is valid for the *next* one. I never know. I always ask Bea." There it is.', 2], ['"Then quickly, three more questions."', 'Three quick answers without any value.', 0], ['"Would you recommend us to a friend?"', '"There\'s no other ferry." True.', 0]], best: 0 }
], end: 'You learned about Kaya\'s 31 neighbours, the couch in the ward room and the question to Bea. None of them was on your list.' }]
});

SCREENS.script('window-one', {
text: 'From your notes, Tuesday, 16:00 to 18:00.',
lines: [
  ['16:05 Bea sells a single to Alder.', null, 'Everyday work. Nothing special.'],
  ['16:11 A woman asks "Is that the last one?" and points at the board. Bea nods.', 'The board doesn\'t say which one is the <b>last ferry</b>. People ask because missing it is expensive.', ''],
  ['16:20 Bea turns the monitor round for Henrik.', 'The price can\'t be seen from outside. And Henrik needs it <b>large</b>.', ''],
  ['16:31 Bea drinks tea.', null, 'Well deserved.'],
  ['16:40 On the glass, there\'s a piece of cardboard: "Next: 17:05, 17:40, 18:20".', 'A home-made display. The official one shows all sailings of the day, and nobody finds the next one.', ''],
  ['17:02 Three people run past the window to the Heron.', 'They already have tickets, and stop for a moment because they don\'t know if they\'re <b>valid</b> for this one.', ''],
  ['17:15 Bea takes a slip of paper from the drawer and writes "Moreau, 4 boxes, paid".', 'There\'s no way to enter boxes in the system. The drawer is the system.', ''],
  ['17:30 A tourist pays with a card.', null, 'It works. That\'s worth noting too, but there\'s nothing to do.']
],
end: 'Five finds in two hours, and in the interview, Bea had said: "I sell tickets."'
});

FLOW.time('marek-week', {
text: 'Each block is an entry. The numbers are days, 1 is Monday.',
tabs: [
  ['Marek', [['sees something', [[1.2, .35, '#8f6207', 'photo']]], ['looks for facts', [[2.5, .3, '#2f6791', 'price'], [3.6, .3, '#2f6791', 'bikes'], [4.7, .5, '#2f6791', 'weather']]], ['buys', [[4.95, .3, '#17695f', 'ticket']]], ['travels', [[5.3, .55, '#b04a1c', 'trip']]], ['remembers', [[6.4, .4, '#a34a61', 'photos']]]], 'The company sees Marek for two minutes on Friday evening. The trip lasts for six days. All the doubts come <b>before</b> the purchase.'],
  ['Leila', [['looks for facts', [[.25, .15, '#2f6791', ''], [1.25, .15, '#2f6791', ''], [2.25, .15, '#2f6791', ''], [3.25, .4, '#2f6791', 'wind']]], ['travels', [[.4, .2, '#b04a1c', ''], [1.4, .2, '#b04a1c', ''], [2.4, .2, '#b04a1c', ''], [3.8, .2, '#b04a1c', '']]]], 'A quick look every morning, four seconds. And on the windy Thursday, seven looks in two hours.'],
  ['Ines', [['prepares', [[.5, .5, '#8f6207', 'boxes'], [3.5, .5, '#8f6207', 'boxes']]], ['rings up', [[1.1, .2, '#a34a61', ''], [4.1, .2, '#a34a61', '']]], ['waits', [[1.4, .9, '#5c3559', 'where?'], [4.4, .9, '#5c3559', 'where?']]]], 'Ines isn\'t on board. The question every time: have my boxes arrived?']
], unit: ' (day)'
});

BENCH.dials('scale-fair', {
controls: [{ id: 'set', label: 'What people can choose', options: [['fair', 'very bad, bad, neither, good, very good'], ['nice', 'fair, good, very good, excellent'], ['push', 'good, very good, fantastic']], value: 'push' }],
run: function (v) { var D = { fair: [['very bad', 14], ['bad', 29], ['neither', 24], ['good', 25], ['very good', 8]], nice: [['fair', 52], ['good', 30], ['very good', 13], ['excellent', 5]], push: [['good', 76], ['very good', 18], ['fantastic', 6]] }[v.set], good = { fair: 33, nice: 48, push: 100 }[v.set]; return { chart: { type: 'bar', x: 'a', y: 'n', height: 230, data: D.map(function (d) { return { a: d[0], n: d[1] }; }) }, cards: [['"good" or better', good + ' of 100', good > 40 ? 'red' : 'moss']], say: v.set === 'fair' ? 'Two on each side and one in the middle. That\'s what people really think: more are annoyed than pleased.' : v.set === 'nice' ? 'Three positive answers and one lukewarm one. Those who are annoyed tick "fair", for lack of anything else.' : '"All our passengers find the app good or better!" True, and worthless. Nothing else could be ticked.', tone: v.set === 'fair' ? 'good' : 'bad' }; },
goals: [['Find the set of answers that shows the real opinion', function (v) { return v.set === 'fair'; }]], tries: [{ set: 'fair' }]
});

BENCH.judge('read-funnel', {
items: [
  { q: 'After which step do most people leave?', table: { head: ['Step', 'People', 'Left since the last step'], rows: [['Start', '1,000', ''], ['Islands', '930', '7%'], ['Date', '610', '34%'], ['Passengers', '540', '11%'], ['Payment', '490', '9%'], ['Ticket', '460', '6%']] }, options: [['On the way through "Date"', 'Right: 320 people get lost there, more than in all the other steps together.'], ['At the payment', 'Only 30 leave there. People who come this far really want the ticket.'], ['At the beginning', '70 of 1,000. Some have only been looking.']], answer: 0 },
  { q: 'What do you know now about the page "Date"?', table: { head: ['Step', 'People'], rows: [['Islands', '930'], ['Date', '610']] }, options: [['The calendar is ugly', 'You can\'t see that here.'], ['That something is wrong there, but not what', 'Exactly. The number says where. For the why, you watch five people.'], ['People don\'t know when they want to travel', 'Possible, but it\'s one explanation among many.']], answer: 1 },
  { q: 'Another day: suddenly only 200 instead of 1,000 people start a booking. What do you think of first?', options: [['The new design is bad', 'Slow down. What else was that day?'], ['Storm, holiday or a failure of the counting', 'Look for simple explanations first.'], ['The passengers have moved to another company', 'All of them, over night?']], answer: 1 }
],
end: 'Numbers show the place. People show the reason.'
});

BENCH.steps('search-words', {
steps: [
  { t: 'The list', p: 'Read it for a moment. What strikes you?', table: { head: ['Search', 'Times', 'Results'], rows: [['is it sailing', '612', '0'], ['timetable', '540', '4'], ['dog', '233', '0'], ['return', '201', '0'], ['bike', '180', '0'], ['jobs', '40', '2']] } },
  { t: 'Zero results', p: 'Four of the six searches find <b>nothing</b>. The content is there: under "Service status", "Animals", "Round trip" and "Cycles".', cards: [['searches with no result', '1,226', 'red']] },
  { t: 'What you do with it', p: 'No new page is needed. The pages get the words of the passengers, and "Is it sailing?" moves to the top of the first page.', cards: [['new pages', '0', 'moss'], ['renamed pages', '4', 'moss']] }
]
});

BENCH.steps('compare-board', {
steps: [
  { t: 'Counting', p: 'First the simple things: how many steps, what does it cost, what do people have to know?', table: { head: ['', 'Railway', 'Airline', 'Cinema', 'Parcel service'], rows: [['Taps', '6', '11', 'not possible', '3'], ['Cost shown before', 'yes', 'at the end', '', 'free'], ['Needs a number', 'no', 'yes, two', '', 'no']] } },
  { t: 'What all of them do', p: 'Everybody shows the old and the new date together before you confirm. So people expect it, and you should do it too.', cards: [['old and new side by side', 'all three', 'teal']] },
  { t: 'What one does better', p: 'The parcel service sends a message with three suggestions: "Tomorrow, Friday or a pick-up point?" No login, one tap. That\'s an idea for windy days!', html: UX.s(P('m frame gap=8 pad=12 fill=card radius=12 border=edge\n  t text "Your parcel comes today. Not at home?" weight=600\n  a button "Tomorrow" kind=second w=fill\n  b button "Friday" kind=second w=fill\n  c button "Pick it up" kind=second w=fill')) },
  { t: 'What nobody does', p: 'Nobody says how full the other date is. For a small ferry with 60 places, that\'s the most important question.', cards: [['free places while changing', 'nobody', 'persimmon']] }
]
});

UX.lab('note-kinds', function (b) {
  var L = [['"I look at the price with the magnifying glass on my phone."', 'Q', 'Word for word. That\'s a find, by the way.'], ['Holds the phone 10 cm from the eyes', 'A', 'You saw it.'], ['Probably hasn\'t found the setting for large letters', 'I', 'A guess. Ask: "Have you changed anything in the settings?"'], ['"At the window, Bea turns the screen round for me."', 'Q', 'A quote about a workaround.'], ['Feels embarrassed about it', 'I', 'Is that what it was? Write down what you saw: "says it quietly, looks away".'], ['Takes the glasses off to read', 'A', 'Unusual, and seen.'], ['Would like an app with a voice', 'I', 'Henrik didn\'t say that. It\'s your idea. Mark it as such.'], ['"I don\'t want to hold up the others."', 'Q', 'That may be the most important sentence of the hour.']], i = 0, ok = 0, line = el('p', { class: 'bn-q' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite', html: 'Choose for each line: a quote, an action or your interpretation.' }), seg = el('div', { class: 'tw-seg' }, [['Q', 'Quote'], ['A', 'Action'], ['I', 'Interpretation']].map(function (k) { return el('button', { type: 'button', text: k[1], onclick: function () { if (i >= L.length) return; var good = L[i][1] === k[0]; if (good) ok++; say.className = 'sf-r ' + (good ? 'good' : 'bad'); say.innerHTML = '<b>' + (good ? 'Right. ' : 'Rather: ' + { Q: 'a quote', A: 'an action', I: 'an interpretation' }[L[i][1]] + '. ') + '</b>' + L[i][2]; i++; show(); } }); }));
  function show() { line.textContent = i < L.length ? (i + 1) + ' of ' + L.length + ': ' + L[i][0] : 'Done: ' + ok + ' of ' + L.length + ' at the first try.'; }
  b.appendChild(line); b.appendChild(seg); b.appendChild(say); show();
});
})();
