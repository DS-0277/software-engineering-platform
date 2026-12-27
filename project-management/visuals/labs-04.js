/* Tools inside the lessons of chapter 4 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('unhappy-neighbour', {
    kind: 'sim',
    meters: { trust: ['Trust of Mr Berg', 20], money: ['Money spent', 0, '', 0, 6000, '$'], days: ['Days lost', 0, '', 0, 30] },
scenes: {
  a: { t: 'Tuesday', p: 'Mr Berg calls: "I read in the newspaper that I will have a bar behind my bedroom!" He is loud.', who: 'Mr Berg', c: [
    { a: '"It is not a bar, it is a café. Please read the article carefully."', e: 'trust-10', r: 'You are right. He hangs up.' },
    { a: '"You are right to be annoyed that you had to read it in the paper. May I come by today?"', e: 'trust+20', f: 'visit', r: 'A pause. "At five. But I have made up my mind."' },
    { a: '"I will send you our information sheet."', e: 'trust-5', r: 'He gets a sheet with a photo of a cappuccino.' } ] },
  b: { t: 'In his garden', p: 'You are standing by the hedge. It is really quiet here. How do you begin?', c: [
    { a: '"What would be the worst thing about it for you?" And then you listen.', e: 'trust+20', f: 'heard', r: 'It isn\'t the café. His wife works nights and sleeps until two in the afternoon.' },
    { a: 'You explain the advantages: jobs, a meeting place, higher house prices.', e: 'trust-5', r: 'He looks at the hedge while you talk.' },
    { a: 'You offer him free coffee for a year.', e: 'trust-10', r: '"Do you think I can be bought with coffee?"' } ] },
  c: { t: 'Looking for a way', p: 'Tom says that the coffee machine and the ventilation are planned on Mr Berg\'s side.', c: [
    { a: 'You ask Tom to move the ventilation to the street side. $900 and two days.', if: 'heard', e: 'trust+20 money+900 days+2', f: 'moved', r: 'It is on the drawing in ten minutes. In May it would have been $4,000.' },
    { a: 'You promise that nobody will hear anything at all.', e: 'trust+10', f: 'lie', r: 'He is relieved.', later: [2, 'trust-40', 'On the first test day, the ventilation starts at nine. He calls the town.'] },
    { a: 'You offer a second hedge, $1,300.', e: 'trust+5 money+1300', r: 'He says thank you. Hedges don\'t stop noise, and he knows it.' },
    { a: 'You say that the plans are finished.', e: 'trust-15', r: 'He nods slowly. "Then I will talk to the town."', later: [1, 'days+12', 'A letter with nine signatures arrives at the building office. The permission is checked again.'] } ] },
  d: { t: 'The loud week', p: 'The pit has to be dug. Two days will be really loud, whatever you do.', c: [
    { a: 'You ask him which two days are best for his wife, and ring the bell the evening before.', e: 'trust+15 days+1', r: '"Thursday and Friday. She is at her sister\'s then."' },
    { a: 'You put a note into the letterbox: "We apologise for any inconvenience."', e: 'trust-5', r: 'He has read that sentence before.' },
    { a: 'You say nothing. He will notice.', e: 'trust-20', r: 'He notices at 6:50.' } ] },
  end: { t: 'Four weeks later' }
},
ends: [
  [function (m) { return m.trust >= 60 && m.money <= 1500 && m.days <= 5; }, 'good', 'A neighbour with a key', 'Mr Berg isn\'t a fan. But when the alarm of the site goes off on Sunday, he calls you and not the town. The most expensive part was moving the ventilation. The most important one was the question by the hedge.'],
  [function (m) { return m.trust >= 40; }, 'mixed', 'An uneasy peace', 'He doesn\'t write letters any more. But he doesn\'t call you either. Did you find out what it was really about?'],
  [function () { return true; }, 'bad', 'Nine signatures', 'The town checks the permission. It isn\'t the noise that made him angry, but that he had to fight in order to be heard.']
],
    goals: [
      { t: 'Trust of at least 60', f: function (s, h) { return (h.over && h.m.trust >= 60); } },
      { t: 'Not more than $1,500 and 5 days', f: function (s, h) { return (h.over && h.m.money <= 1500 && h.m.days <= 5); } }
    ],
    hint: 'Find out what it is really about before you offer anything.',
    solution: `2
1
1
1`
  });

  DESK.lab('communication-desk', {
    kind: 'doc',
    title: 'Who hears what, 16 April to 14 May',
facts: '<b>What you know</b><ul><li><b>Rosa</b> decides about everything above $2,000. She hates long mails and reads her phone at breakfast.</li><li><b>The five people of the café team</b> start on 3 May. They don\'t know each other yet.</li><li><b>Ms Lind</b> from the town does the safety check on 7 May. She wants documents one week earlier.</li><li><b>Customers</b> ask at the till every day when the café opens.</li></ul>',
parts: [
  { id: 'rosa', label: 'Rosa: what, how often, how?', hint: 'Every Friday ...', rows: 2, need: [[['decide', 'decision'], 'What Rosa has to decide'], [['week', 'friday', 'monday', 'daily', 'every'], 'How often'], [['call', 'talk', 'message', 'minutes', 'phone', 'page'], 'A way that fits: short']] },
  { id: 'team', label: 'The café team', hint: 'Before 3 May they need ...', rows: 2, need: [[{ date: true }, 'A date'], [['meet', 'day', 'talk', 'together', 'show', 'training', 'round'], 'They meet, not only a mail']] },
  { id: 'lind', label: 'Ms Lind from the town', hint: 'By when does she need what?', rows: 2, need: [[['30 april', 'april 30', '29 april', 'april 29', '28 april', 'april 28'], 'One week before the check, so by 30 April'], [['document', 'papers', 'drawing', 'certificate'], 'The documents']] },
  { id: 'cust', label: 'Customers', hint: 'Who tells them, and with which words?', rows: 2, need: [[['till', 'sign', 'poster', 'shop team', 'ida', 'website'], 'Where they already ask'], [['14 may', 'may 14'], 'The date of the opening']] }
],
check: ['Each person gets something different', 'I deleted at least one thing that nobody needs'],
    solution: `rosa: Every Friday morning a message with three lines, and a ten-minute call if there is something to decide.
team: On 3 May they meet for a morning in the café. Everybody gets to know each other, and I show the plan for the first days.
lind: By 30 April she gets all documents: drawings, the kitchen certificate, the escape plan. One call two days before the check.
cust: A sign at every till says: "Our café opens on 14 May." Ida's team knows the answers to the five most frequent questions.`
  });

  DESK.lab('shorten-this', {
    kind: 'doc',
    title: 'Message to Rosa',
facts: '<b>The old message</b><p>Hi Rosa, I just wanted to give you a short update on how things are going. The last week was very busy for all of us. Tom and his team have worked hard on the walls, and I have to say that they look really good. On Wednesday it rained, but they could go on anyway, which was lucky. I also talked to Omar about the chairs. As you know, we had actually chosen the oak chairs. The supplier has now written that the price has risen from $68 to $84 each, which makes a difference of $480 for our 30 chairs. There would also be beech chairs for $61, and Omar thinks that they are just as sturdy. The supplier keeps the offer for beech open until Friday. So perhaps you could think about it at some point and tell me what you think. Otherwise everything is going according to plan, and we should be able to put the roof on next week. Best wishes</p>',
parts: [
  { id: 'subject', label: 'Subject', hint: 'What is it about, and until when?', rows: 1, need: [[['chair'], 'What it is about'], [['friday'], 'Until when'], [{ max: 12 }, 'Not more than 12 words']] },
  { id: 'point', label: 'The point and your recommendation', hint: 'I recommend ...', rows: 3, need: [[['recommend', 'suggest', 'propose'], 'A recommendation'], [['beech', 'oak'], 'Which chairs'], [{ money: true }, 'What it is about in dollars'], [{ max: 45 }, 'Not more than 45 words']] },
  { id: 'rest', label: 'Everything else', hint: 'One sentence is enough', rows: 2, need: [[['plan', 'on time', 'roof', 'next week'], 'Where the building stands'], [{ max: 18 }, 'Not more than 18 words'], [{ not: ['rained', 'busy', 'lucky'] }, 'No weather and no stories']] }
],
check: ['Rosa could answer with one word', 'The message can be read on a phone without scrolling'],
    solution: `subject: Your OK by Friday: beech chairs instead of oak?
point: The oak chairs now cost $84 instead of $68, $480 more in total. I recommend the beech chairs for $61, which Omar finds just as sturdy. All right with you?
rest: Otherwise we are on plan. The roof goes on next week.`
  });

  DESK.lab('the-hard-call', {
    kind: 'sim',
    meters: { trust: ['Rosa\'s trust', 70], calm: ['Calm', 50], days: ['Days until the opening', 9, '', 0, 9] },
scenes: {
  a: { t: 'Wednesday, 16:00', p: 'The inspector says: the extractor over the cooker is too weak. Without a new one, no permission. You don\'t know yet how long that takes.', c: [
    { a: 'Call Rosa now, although you don\'t know everything yet.', e: 'trust+10', f: 'early', r: 'She answers on the second ring.' },
    { a: 'First find out for one hour what is possible, then call.', e: 'trust+5 calm+10', f: 'early options', r: 'You reach the kitchen builder. A new one can be there on Tuesday, for $1,400. At 17:10 you call.' },
    { a: 'Wait until tomorrow. Perhaps the builder has a solution.', e: 'days-1', r: 'You sleep badly.', later: [0, 'trust-25', 'On Thursday morning Rosa meets the inspector at the bakery. "Too bad about your kitchen."'] },
    { a: 'Write a mail. Then she can read it in peace.', e: 'trust-15', r: 'She reads it at 21:30, alone, with nobody to ask.' } ] },
  b: { t: 'The first sentence', p: '"Hello! How is it going?" asks Rosa.', who: 'Rosa', c: [
    { a: '"Good! The tables are great, and the paint is finally dry. There is just one small thing..."', e: 'trust-10 calm-10', r: 'It takes her two minutes to notice that the small thing is a big one.' },
    { a: '"I have bad news: the kitchen didn\'t pass the check. The extractor is too weak."', e: 'trust+10', r: 'A moment of silence. "All right. What does that mean?"' },
    { a: '"Are you sitting down?"', e: 'calm-20', r: 'She now imagines a fire.' } ] },
  c: { t: '"Whose fault is it?"', p: 'Rosa gets louder: "How can that happen nine days before the opening? Who ordered that thing?"', who: 'Rosa', c: [
    { a: '"Omar did."', e: 'trust-15', r: 'It is true. But from now on Omar will tell you bad news last.' },
    { a: '"I should have had it checked earlier. How it could happen, we will look at together afterwards. Now it is about the opening."', e: 'trust+10 calm+15', r: 'She breathes out. "Right. What can we do?"' },
    { a: '"Things like that happen in projects."', e: 'trust-10 calm-10', r: '"Not in mine."' } ] },
  d: { t: 'The ways out', p: 'She wants to know what is possible.', who: 'Rosa', c: [
    { a: '"Two ways. A new extractor on Tuesday for $1,400, then the check on Wednesday: it\'s tight, but possible. Or we open with cold food. I recommend ordering now and preparing the cold menu as a fallback."', if: 'options', e: 'trust+10 calm+15', f: 'decided', r: '"Order it. And talk to the bakery about the cold menu."' },
    { a: '"I don\'t know yet. By tomorrow at noon you will have two or three ways with prices from me."', e: 'trust+5', f: 'decided', r: '"Tomorrow at noon. Good." At 11:40 you call her.' },
    { a: '"We will find something. Don\'t worry."', e: 'trust-15', r: 'She worries.' },
    { a: '"What would you suggest?"', e: 'trust-10', r: '"I pay you so that you suggest something."' } ] },
  e: { t: 'After the call', p: 'It is decided. What do you do in the next ten minutes?', c: [
    { a: 'You write three lines: what was decided, who does what, when you will call again. And you call Omar before he hears it from others.', e: 'trust+10', r: 'Omar swallows. "I have the number of the manufacturer. I\'ll do it at once."' },
    { a: 'You take a deep breath and go home.', e: 'trust-5', r: 'The next morning, Omar and the kitchen builder both have different versions.' } ] },
  end: { t: 'Nine days later' }
},
ends: [
  [function (m, f) { return m.trust >= 85 && f.decided; }, 'good', 'She will call you first next time', 'The café opens with a new extractor and half a cold menu. On the evening of the opening Rosa says: "The call was the moment when I knew that you can do this."'],
  [function (m, f) { return m.trust >= 60; }, 'mixed', 'It has worked out', 'The decision is there, but some trust stayed behind. Which sentence cost the most?'],
  [function () { return true; }, 'bad', 'Now there are two problems', 'The extractor, and the question whether Rosa can rely on you. The second one takes longer to repair.']
],
    goals: [
      { t: 'Rosa\'s trust is at 60 or more', f: function (s, h) { return (h.over && h.m.trust >= 60); } },
      { t: 'There is a decision, or a fixed time for one', f: function (s, h) { return (h.over && !!h.f.decided); } }
    ],
    hint: 'Bad news belongs in the first sentence. And an hour of finding out is not the same as a night of keeping quiet.',
    solution: `2
2
2
1
1`
  });
})();
