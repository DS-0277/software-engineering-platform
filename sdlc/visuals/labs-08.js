/* Tools inside the lessons of chapter 8 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('win-the-budget', {
    kind: 'doc',
    title: 'Proposal: a test system that sets itself up',
facts: '<b>What you know</b><ul><li>In the last three months, the test system broke <b>9 times</b>. Kofi needed about <b>4 hours</b> each time, and two others waited.</li><li>That\'s about <b>$1,100 a month</b>.</li><li>Ways: do nothing, a bought service for <b>$180 a month</b>, or a script of our own: <b>two weeks</b>, about <b>$6,000</b>, once.</li><li>Kofi\'s guess: afterwards it takes 10 minutes instead of 4 hours.</li><li>You can check it after <b>two months</b>.</li></ul>',
parts: [
  { id: 'problem', label: '1. What\'s the problem?', hint: 'With a number', rows: 2, need: [[{ number: true }, 'A number'], [{ not: ['terrible', 'chaos', 'awful'] }, 'Facts instead of anger']] },
  { id: 'nothing', label: '2. What does it cost to do nothing?', hint: 'Per month', rows: 2, need: [[{ money: true }, 'A sum'], [['month', 'year'], 'For which time']] },
  { id: 'ways', label: '3. Which ways are there?', hint: 'At least two, with prices', rows: 3, need: [[{ all: [['180'], ['6,000', '6000']] }, 'Both prices, so that Noor can compare']] },
  { id: 'ask', label: '4. What do you recommend, and why?', rows: 3, need: [[['because', 'since', 'so that'], 'A reason'], [{ min: 12 }, 'At least twelve words']] },
  { id: 'proof', label: '5. How will we see that it worked?', rows: 2, need: [[{ number: true }, 'Something you can measure'], [['two months', '2 months'], 'When you\'ll look at it']] }
],
check: ['Noor could say no without anybody losing face', 'I named the weak side of my own suggestion'],
    solution: `problem: The test system broke 9 times in three months. Each time Kofi needed 4 hours, and two others had to wait.
nothing: About $1,100 a month in lost time.
ways: Do nothing. A bought service for $180 a month. Or our own script, two weeks of work, about $6,000 once.
ask: We recommend trying the bought service first, because it's ready on Monday and we can stop at any time. Its weak side: we depend on somebody else.
proof: After two months we look at the numbers: a repair takes under 10 minutes, and nobody has waited longer than that.`
  });

  DESK.lab('one-page-charter', {
    kind: 'doc',
    title: 'Charter: Plant Clinic',
facts: '<b>From the talk with the sponsor, Mira (runs Little Oak)</b><ul><li>Goal for the client: half as many lost calls (12 a day now) by <b>November</b>.</li><li>Goal for the studio: at least <b>12% profit</b>, and an example to show others.</li><li>$48,000, start 11 January, first version <b>3 May 2027</b>.</li><li>Not in it: chat, shop, AI.</li><li>Noor leads. Alone: up to <b>$1,000</b> and up to <b>3 days</b>. Beyond that: Mira.</li><li>Worries: the old label printer. Jonas is away for the whole of March. Rosa\'s texts come late.</li><li>Over when: accepted, support agreement signed, everything handed over.</li></ul>',
parts: [
  { id: 'why', label: 'Why?', hint: 'One goal with a number and a date', rows: 2, need: [[{ number: true }, 'A number'], [['november'], 'By when']] },
  { id: 'not', label: 'What isn\'t in it?', rows: 1, need: [[(t) => ['chat', 'shop', 'ai'].filter((w) => new RegExp('\\b' + w, 'i').test(t)).length >= 2, 'At least two things']] },
  { id: 'may', label: 'Who leads, and what may they decide alone?', rows: 2, need: [[['noor'], 'A name'], [{ all: [['1,000', '1000']] }, 'How much money'], [{ all: [['3 days', 'three days']] }, 'How much time'], [['mira'], 'Who decides beyond that']] },
  { id: 'risk', label: 'The greatest risks', rows: 3, need: [[(t) => ['printer', 'jonas', 'text'].filter((w) => t.toLowerCase().includes(w)).length >= 2, 'At least two from the talk']] },
  { id: 'over', label: 'Over when?', rows: 2, need: [[['accepted', 'acceptance'], 'The acceptance'], [['support', 'handed over', 'handover'], 'What happens afterwards']] }
],
check: ['It fits on one page', 'Jonas could explain the goal without looking'],
    solution: `why: Half as many lost calls at the clinic (12 a day today) by November.
not: Chat, a shop, recognising diseases with AI.
may: Noor leads. Alone up to $1,000 and up to three days of delay. Beyond that, Mira decides.
risk: The old label printer can't be reached by the new program. Jonas is away in March. Rosa's texts come too late.
over: When Fern & Field has accepted it, the support agreement is signed and everything is handed over.`
  });

  DESK.lab('the-first-week', {
    kind: 'sim',
    who: 'The team', meters: { calm: ['Calm', 50], speed: ['Speed', 50], trust: ['Trust', 50] },
scenes: {
  a: { t: 'Monday: 43 messages', p: 'At noon you have 43 new messages in five channels. Jonas writes: "Why didn\'t you answer? I asked at 10:14!"', c: [
    { a: 'Turn on all sounds and answer everything at once.', e: 'calm-20 speed-10', r: 'You answer 60 messages and don\'t write a single line.' },
    { a: '"Suggestion: urgent things by phone. In the channel, we answer within half a day. OK for everybody?"', e: 'calm+20 speed+5 trust+5', r: 'Five thumbs. Jonas: "I didn\'t even need it that quickly."' },
    { a: 'Leave the channels.', e: 'calm+5 trust-20', r: 'It\'s quiet. On Wednesday you\'re the only one who doesn\'t know that the meeting has moved.' } ] },
  b: { t: 'Tuesday: the waiting review', p: 'Your first change has been waiting for a review for a day and a half. Nobody means any harm. Everybody thought somebody else would do it.', c: [
    { a: 'Merge it without a review.', e: 'speed+5 trust-20', r: 'It works. But now Priya reads all your changes twice.' },
    { a: 'Wait. They\'ll see it at some point.', e: 'speed-20', r: 'On Thursday you begin something new. Now you have two things open.' },
    { a: '"Shall we say: a review begins within four working hours, and small changes come first? I\'ll begin with yours."', e: 'speed+20 trust+10', r: 'The next one takes 50 minutes.' } ] },
  c: { t: 'Wednesday: "done"', p: 'Priya says: "Booking is done." Elif looks at it: no tests, and it doesn\'t work on the phone.', c: [
    { a: '"Let\'s write down what done means for us: reviewed, tested, tried on a phone, text checked."', e: 'trust+15 speed+10 calm+5', r: 'Six points on the wall. Priya: "Then it isn\'t done yet. By Friday."' },
    { a: '"Priya, that isn\'t done."', e: 'trust-15', r: 'Right in the matter. But Priya had another "done" in mind, and nobody had said anything.' },
    { a: 'Say nothing, and repair it in the evening.', e: 'calm-15 speed-5', r: 'Next week it\'s the same again.' } ] },
  d: { t: 'Friday, 21:40', p: 'The test system is down. Kofi gets a message from Rosa on his private phone. For the third time this month.', c: [
    { a: '"Kofi is good at it, he should do it."', e: 'calm-20 trust-10', r: 'In June Kofi looks for another job.' },
    { a: 'Nobody answers after 18:00, ever.', e: 'calm+10 trust-5', r: 'All right for the test system. And when the real one is down on Saturday?' },
    { a: '"We take turns, one week each. Only for the real system. Whoever is called gets half a day off."', e: 'calm+15 trust+15', r: 'Kofi puts his phone into the drawer for the first time this month.' } ] },
  z: { t: 'Friday evening', p: 'The first week is over. You look at the wall.' }
},
ends: [[function (m) { return m.calm >= 70 && m.speed >= 70 && m.trust >= 70; }, 'good', 'Four rules on the wall', 'None of them came from a boss. That\'s why they\'re kept. In March, you\'ll look at them again.'], [function (m) { return m.calm >= 40 && m.trust >= 40; }, 'mixed', 'A few rules, a few gaps', 'It works. Which of the four situations will come back next week?'], [function () { return true; }, 'bad', 'Unwritten rules', 'Everybody does their best, and everybody is annoyed. Nobody has said what they expect from the others.']],
    goals: [
      { t: 'Reach an end in which calm, speed and trust are all high', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'In every situation, suggest a rule for all instead of a solution for today.',
    solution: `2 3 1 3`
  });

  DESK.lab('ask-for-comments', {
    kind: 'doc',
    title: 'RFC: where do the photos go?',
facts: '<b>Your notes</b><ul><li>300 photos a week, about <b>4 MB</b> each. That\'s about 62 GB a year.</li><li>Idea: photos in an <b>object storage</b> (a service for files), and only the name in the database.</li><li>Other ways: the photo <b>in the database</b> (easy, but every backup gets huge). On the <b>server\'s own disk</b> (gone when the server is replaced).</li><li>Could go wrong: a photo is uploaded, but the booking is never sent. Then it lies there for ever.</li><li>Open: how long do we keep them? Who may see them?</li><li>Decision on <b>5 February</b>.</li></ul>',
parts: [
  { id: 'goal', label: 'What do we want to reach, and what not?', rows: 3, need: [[{ number: true }, 'How much is it about?'], [['not'], 'Something that isn\'t part of it']] },
  { id: 'idea', label: 'The suggestion', rows: 2, need: [[['object storage'], 'Where the photos go'], [['database'], 'What stays in the database']] },
  { id: 'else', label: 'What else we thought of', rows: 3, need: [[{ all: ['database', ['disk', 'server']] }, 'Both other ways'], [['because', 'but', 'gone', 'huge'], 'Why not']] },
  { id: 'risk', label: 'What could go wrong?', rows: 2, need: [[['never', 'without', 'left', 'nobody', 'for ever', 'forever'], 'The photo that belongs to nobody']] },
  { id: 'open', label: 'Open questions, and by when?', rows: 2, need: [[(t) => /\?/.test(t), 'A real question'], [{ date: true }, 'A date']] }
],
check: ['Somebody who disagrees would find their view in it', 'It can be read in five minutes'],
    solution: `goal: A safe place for about 300 photos a week of 4 MB each. It's not about recognising diseases in them.
idea: The photos go into an object storage. In the database there's only the name of the file and who it belongs to.
else: In the database itself: easy, but every backup gets huge. On the server's own disk: gone as soon as the server is replaced.
risk: A photo is uploaded, but the form is never sent. It would lie there without an owner. Suggestion: delete such photos after a day.
open: How long do we keep the photos? Who may see them? Please write your answers by 5 February.`
  });
})();
