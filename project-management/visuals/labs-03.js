/* Tools inside the lessons of chapter 3 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('one-page-case', {
    kind: 'doc',
    title: 'Business case: a café in the garden, Mill Lane',
facts: '<b>Your notes</b><ul><li>In the afternoon the shop is half empty. Customers stay 18 minutes on average.</li><li>In a garden centre in Oakford that opened a café, customers now stay 50 minutes and buy 12% more plants.</li><li>Café: $90,000 to build, $6,500 running costs a month. Expected: $9,800 a month, about half of it in the first winter.</li><li>Coffee van on weekends, rented: $1,100 a month, expected $1,900 a month.</li><li>Doing nothing: costs nothing now. Sales on Mill Lane have fallen 4% a year for three years.</li></ul>',
parts: [
  { id: 'why', label: 'Why?', hint: 'What is happening today? With a number', rows: 2, need: [[{ number: true }, 'A number that shows how large it is'], [{ min: 8, max: 45 }, 'One or two sentences, not more'], [{ not: ['we need a café', 'we need a cafe'] }, 'The problem, not the solution']] },
  { id: 'ways', label: 'Which ways are there?', hint: 'Three, one of them is ...', rows: 4, need: [[['café', 'cafe'], 'The café'], [['van'], 'A smaller way'], [['nothing', 'as it is'], 'What happens if we do nothing']] },
  { id: 'money', label: 'What does it bring and cost?', hint: 'Once and every month', rows: 3, need: [[{ all: [['90,000', '90.000', '90k']] }, 'What it costs once'], [{ all: [['6,500', '6500']] }, 'What it costs every month'], [{ all: [['9,800', '9800']] }, 'What it brings in']] },
  { id: 'risk', label: 'What could turn the sum around?', hint: 'The one or two largest doubts', rows: 2, need: [[['winter', 'fewer', 'guests', 'permission', 'staff', 'more expensive'], 'A real doubt, not "none"'], [{ min: 6 }, 'What it would mean']] },
  { id: 'ask', label: 'What do you recommend, and what do you need?', hint: 'One clear step', rows: 2, need: [[['recommend', 'suggest', 'propose'], 'A recommendation'], [{ money: true }, 'How much money you need now'], [{ date: true }, 'Until when you need the answer']] }
],
check: ['Rosa could decide with this page alone', 'I would show it to somebody who is against the café'],
    solution: `why: Customers on Mill Lane stay only 18 minutes, and sales there have fallen by 4% a year for three years.
ways: 1. A café in the garden. 2. A rented coffee van on weekends, to try it out.
+ 3. We do nothing, and sales probably go on falling.
money: The café costs $90,000 once and $6,500 a month. It should bring in $9,800 a month, and about half of that in the first winter.
risk: If fewer guests come in winter than we think, the first year ends with a loss.
ask: I recommend planning the café in detail. For that I need $4,000 now, and your answer by 5 February.`
  });

  DESK.lab('write-the-charter', {
    kind: 'doc',
    title: 'Project charter: garden café',
facts: '<b>What Rosa said</b><p>"I want people to stay in our garden, even when it rains. If 60 people a day come in summer, I am happy. It has to open <b>before the garden festival on 15 May 2027</b>. More than <b>$90,000</b> is not possible, and I would like you to keep a bit of that for surprises.</p><p>The second terrace is a nice dream, but not now. And please no catering for weddings!</p><p>Tom builds, Omar takes care of the kitchen. You lead it. Buy what you need, but <b>ask me if something costs more than $2,000</b>."</p>',
parts: [
  { id: 'purpose', label: 'Purpose', hint: 'What will be better afterwards?', rows: 2, need: [[['stay', 'rain', 'come back', 'meet'], 'What gets better for people'], [{ max: 30 }, 'One sentence']] },
  { id: 'goals', label: 'Goals you can check', hint: 'What, how much, until when?', rows: 3, need: [[{ all: ['60'] }, 'How many guests'], [{ all: [['14 may', 'may 14', '15 may', 'may 15']] }, 'The date'], [{ not: ['lovely', 'nice', 'great', 'beautiful', 'successful'] }, 'No words that nobody can measure']] },
  { id: 'scope', label: 'In and out', hint: 'In: ... Out: ...', rows: 3, need: [[{ all: ['in:', 'out:'] }, 'Both, in and out'], [['terrace'], 'The terrace is on the right side'], [['catering', 'wedding'], 'The other thing Rosa doesn\'t want']] },
  { id: 'limits', label: 'Money and limits', hint: 'How much, with what reserve?', rows: 2, need: [[{ all: [['90,000', '90.000', '90000', '90k']] }, 'The budget'], [['reserve', 'surprise', 'aside'], 'Something for surprises']] },
  { id: 'people', label: 'People', hint: 'Who does what?', rows: 2, need: [[{ all: ['rosa', 'tom', 'omar'] }, 'Rosa, Tom and Omar with their roles'], [['sponsor'], 'Who the sponsor is']] },
  { id: 'may', label: 'What the project manager may decide', hint: 'Up to ...', rows: 2, need: [[{ all: [['2,000', '2000', '2.000']] }, 'Up to which amount'], [['ask', 'rosa decides', 'above', 'more than'], 'What happens above it']] }
],
check: ['It fits on one page', 'Tom would understand what is expected of him', 'I could ask Rosa to sign it today'],
    solution: `purpose: People stay longer in our garden and come back, even when it rains.
goals: The café opens by 14 May 2027, the day before the garden festival.
+ In July and August 2027, 60 guests a day come on average.
scope: In: building, kitchen, 30 seats, door to the garden.
+ Out: a second terrace, catering for weddings.
limits: $90,000 in total. Of that, 10% are kept as a reserve for surprises.
people: Sponsor: Rosa. Project manager: me. Building: Tom. Kitchen: Omar.
may: I decide about purchases up to $2,000. If something costs more than that, I ask Rosa.`
  });

  DESK.lab('the-first-meeting', {
    kind: 'sim',
    text: `<p>Nine people sit in the project room. Some have never met. You have one hour. At the end you need <b>clarity</b> (what are we doing?) of at least 70, and <b>trust</b> of at least 60. Your hour must not run out.</p>`,
    meters: { clear: ['Clarity', 30], trust: ['Trust', 40], time: ['Minutes left', 60, '', 0, 60] },
scenes: {
  a: { t: '9:00', p: 'Everybody is there except Omar. The conversations are quiet. How do you begin?', c: [
    { a: 'Wait for Omar. It would be rude to start without him.', e: 'time-12 trust-5', r: 'Twelve minutes pass. Eight people learn that being on time doesn\'t pay.' },
    { a: 'Start on time. Everybody says their name, and one thing they are good at.', e: 'time-8 trust+15', f: 'names', r: '"I am Milo, and I can carry six chairs at once." People laugh. Omar comes in and says: "I am Omar, and I can be late."' },
    { a: 'Start with the slides. There is a lot to get through.', e: 'time-3 trust-5', r: 'You are efficient. Two people don\'t know who the person beside them is.' } ] },
  b: { t: 'The purpose', p: 'Now the café has to come to life. Who explains it, and how?', c: [
    { a: 'Rosa tells in three minutes about the woman who asks every week whether she can sit down somewhere.', e: 'time-5 clear+20 trust+10', r: 'Now everybody knows whom they are building for. Nobody will forget the woman.' },
    { a: 'You show the business case with all the numbers.', e: 'time-15 clear+10', r: 'The numbers are right. Two people look out of the window.' },
    { a: 'You skip it. They have all read the charter.', e: 'clear-5', r: 'Three have read it. Nobody says who.' } ] },
  c: { t: 'The plan', p: 'Tom frowns while you show the site drawing. He says nothing.', who: '', c: [
    { a: '"Tom, you are frowning. What do you see that we don\'t?"', e: 'time-6 trust+15 clear+10', f: 'gate', r: '"The entrance is 2.10 metres wide. The digger is 2.30." Silence. Then Ida knows that the neighbour has a wider gate.' },
    { a: 'You go on. If it were important, Tom would say so.', e: '', r: 'Tom doesn\'t say so.', later: [2, 'clear-20 trust-10', 'After the meeting Tom says in the corridor: "The digger doesn\'t fit through the gate, by the way." Everybody has already left.'] },
    { a: '"Are there any questions?"', e: 'time-2', r: 'Nobody has any. That is what this question is like.', later: [2, 'clear-15', 'In the corridor: "The digger doesn\'t fit through the gate, by the way."'] } ] },
  d: { t: 'An argument', p: 'Mina: "I need the internet line by March." Tom: "Cables come last, they always do." Both get louder.', c: [
    { a: '"Good that this comes up today and not in March. What is the latest day for each of you?" You write both on the board.', e: 'time-8 clear+15 trust+10', r: 'It turns out that an empty pipe in the wall is enough. Mina didn\'t know that, and Tom didn\'t know that Mina didn\'t know.' },
    { a: 'You decide: "Internet in March. Next point."', e: 'time-2 clear+5 trust-15', r: 'It is decided. Tom folds his arms.' },
    { a: 'You ask both to talk about it later.', e: 'time-1 trust-5', r: 'Later never comes, but March does.' } ] },
  e: { t: 'The last part', p: 'The hour is nearly over. How do you end it?', c: [
    { a: 'Everybody says what they do first and by when. You write it on the board. Then the team agrees on three rules.', e: 'time-14 clear+20 trust+10', r: '"Bad news on the same day" gets the most votes. It comes from Milo.' },
    { a: 'You thank everybody and promise to send the minutes.', e: 'time-2 clear-5', r: 'You send four pages. Two people open them.' },
    { a: 'You read out ten rules for working together that you prepared.', e: 'time-8 trust-15 clear+5', r: 'They are good rules. They are yours.' } ] },
  end: { t: 'After the meeting' }
},
ends: [
  [function (m) { return m.clear >= 70 && m.trust >= 60 && m.time > 0; }, 'good', 'The team has started', 'On the way out, Tom and Mina are drawing a pipe on a napkin. You talked less than half of the time, and that was the trick.'],
  [function (m) { return m.clear >= 55 || m.trust >= 55; }, 'mixed', 'Half a start', 'Either people know what to do but not each other, or the other way round. Look at which moment somebody wanted to say something and you went on.'],
  [function () { return true; }, 'bad', 'Nine people, nine projects', 'Everybody is polite, and everybody leaves with a different picture. In week three it will come out.']
],
    goals: [
      { t: 'Clarity of at least 70', f: function (s, h) { return (h.over && h.m.clear >= 70); } },
      { t: 'Trust of at least 60', f: function (s, h) { return (h.over && h.m.trust >= 60); } },
      { t: 'You finished within the hour', f: function (s, h) { return (h.over && h.m.time > 0); } }
    ],
    hint: 'Start on time, let others explain, and look at the faces. If somebody frowns, that is the most important slide.',
    solution: `2
1
1
1
1`
  });
})();
