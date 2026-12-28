/* Tools inside the lessons of chapter 15 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('brief-startup', {
    kind: 'stack',
    from: 'whole', only: ['next', 'spring', 'django', 'unity', 'low'], can: ['out', 'weight', 'pick'],
needs: [
  { id: 'two', t: 'The two can begin tomorrow, without learning a language first', no: { spring: 'Java and Spring would be new for both.', django: 'Python would be new for both. Otherwise a very good candidate.', unity: 'A game engine for a list of garden beds?' }, yes: { next: 'TypeScript all the way.' } },
  { id: 'own', t: 'The map on which neighbours draw their beds with a finger has to be possible', no: { low: 'Drawing on a map is exactly the special wish that finished parts can\'t do.' }, yes: { next: 'In the browser, anything can be drawn.' } }
],
weights: { quick: 0, hire: 0, long: 0, cheap: 0, free: 0 }, why: 'What counts most for these two?',
    goals: [
      { t: 'Four fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Quick first version" gets 5, "Calm for ten years" at most 2', f: function (s, h) { return (h.weight('quick') === 5 && h.weight('long') <= 2); } },
      { t: 'Choose, with a reason of at least eight words', f: function (s, h) { return (h.pick === 'next' && h.why >= 8); } }
    ],
    hint: 'Whoever has money for five months doesn\'t plan for ten years.',
    solution: `out spring two
out django two
out unity two
out low own
weight quick 5
weight cheap 4
weight free 3
weight long 1
pick next
why text Both already know it, and in five months what counts is whether anybody uses it.`
  });

  DESK.lab('three-years-later', {
    kind: 'years',
    brief: '<b>The team:</b> four people, TypeScript, one Kofi. <b>The product:</b> 60 visits a week, slowly growing. Put a stack together and see which of your choices come back to you.',
layers: [
  ['front', 'Web page', [['react', 'React with Next.js', 'The team knows it'], ['new', 'The framework of the month', 'Version 0.9, everybody talks about it'], ['html', 'Pages from the server', 'Hardly any script']]],
  ['back', 'Backend', [['ts', 'TypeScript, one application', 'In modules'], ['micro', 'Eleven small services', 'Like the large companies'], ['rust', 'Rust', 'Very fast, Jonas knows it']]],
  ['data', 'Data', [['pg', 'PostgreSQL, managed', 'The boring choice'], ['mongo', 'MongoDB', 'No fixed shape'], ['sheet', 'A shared spreadsheet', 'Is already there']]],
  ['host', 'Hosting', [['box', 'Containers, run for you', '$70 a month'], ['vm', 'A rented server', '$12 a month, Kofi looks after it'], ['fnall', 'Special services of one cloud', 'Everything ties in with everything else']]]
],
start: { money: 60, speed: 60, trust: 60, team: 60 },
each: function (c) { return { money: (c.back === 'micro' ? -2 : 1) + (c.host === 'vm' ? -1 : 0), speed: c.back === 'ts' ? 1 : -1, team: c.host === 'vm' ? -2 : 0 }; },
events: [
  [1, 'The first version', 'Rosa wants to see something.', [['back=micro', { speed: -10, trust: -5 }, 'Ten weeks went into the roads between the services. There\'s little to see.'], ['back=rust', { speed: -8 }, 'Only Jonas can build. The others wait.'], ['*', { trust: 8 }, 'It works, it\'s there on time, Rosa is pleased.']]],
  [2, 'The plant fair', 'Five times as many visitors on one Saturday.', [['data=sheet', { trust: -25, team: -10 }, 'Two people wrote into the same line. Eleven double bookings.'], ['host=vm', { trust: -8, team: -8 }, 'The one server was too small. Down for two hours, Kofi was at a wedding.'], ['*', { trust: 6 }, 'A second container started by itself. Nobody noticed anything.']]],
  [3, 'Rosa has a question', '"Which plants get ill in spring, by shop?"', [['data=mongo', { speed: -8 }, 'Three days of work, because the links have to be made by hand.'], ['data=sheet', { speed: -5, trust: -4 }, 'Hana counts by hand and miscounts.'], ['*', { trust: 5 }, 'One question in SQL, four minutes.']]],
  [4, 'Jonas leaves', 'A new job in another town.', [['back=rust', { speed: -25, team: -15, money: -10 }, 'Nobody else can read the backend. Four months of searching.'], ['front=new', { speed: -10, team: -6 }, 'Hardly anybody applies who knows the framework.'], ['*', { speed: -4 }, 'Three good applications in two weeks.']]],
  [6, 'The large update', 'Something in the stack is no longer supported.', [['front=new', { money: -18, speed: -15, team: -8 }, 'The framework has been given up. The web page has to be written again.'], ['front=react', { money: -4, speed: -3 }, 'Two weeks of work with good instructions.'], ['*', { money: -1 }, 'Hardly anything to do.']]],
  [7, 'A security hole', 'A widely used package has a hole. Attacks begin the same night.', [['back=micro', { team: -12, trust: -6 }, 'Eleven services have to be repaired, and nobody has a list of which ones use it.'], ['host=vm', { trust: -10, team: -10 }, 'The operating system was affected as well. It hadn\'t been updated for eight months.'], ['*', { team: -2, trust: 2 }, 'One package, one release, one hour.']]],
  [9, 'The price list', 'The host raises its prices by 40%.', [['host=fnall', { money: -20, speed: -5 }, 'Moving would take half a year. So you pay.'], ['host=box', { money: 2, team: -2 }, 'You move to another host over a weekend.'], ['*', { money: -2 }, 'A few dollars more.']]],
  [10, 'More shops', 'Fern & Field takes over two clinics.', [['data=sheet', { trust: -20, speed: -15 }, 'The table has 9,000 lines and crashes.'], ['back=ts&data=pg', { money: 15, trust: 10 }, 'One new column "clinic", two weeks of work.'], ['*', { speed: -6 }, 'It works, but it takes two months.']]],
  [12, 'Looking back', 'Mira asks: "Would you do it like that again?"', [['back=ts&data=pg&host=box', { team: 8 }, 'Nobody can remember a night on which the telephone rang.'], ['*', { team: -3 }, 'There\'s a silence, and then everybody talks at once.']]]
],
    goals: [
      { t: 'Live through three years with any stack', f: function (s, h) { return (h.ran); } },
      { t: 'Find a stack in which none of the four values falls below 45', f: function (s, h) { return (h.ran && Math.min(h.low.money, h.low.speed, h.low.trust, h.low.team) >= 45); } },
      { t: 'Live through at least two different lives', f: function (s, h) { return (h.runs >= 2); } }
    ],
    ask: [
      { q: 'The best stack was the most boring one. Is it always like that?', options: [['Yes, new things are bad', 'Everything proven was new once.'], ['No. But every new thing costs, and you should only pay for it where customers feel it', 'Three coins for new things, as in Lesson 3.3.'], ['No, it was a coincidence', 'Look at which events hurt.']], answer: 1 }
    ],
    hint: 'Run something daring first. Then choose what the team knows, what others run, and what you can leave again.',
    solution: `choose front new
choose back micro
choose data mongo
choose host fnall
run
choose front react
choose back ts
choose data pg
choose host box
run`
  });

  DESK.lab('hard-questions', {
    kind: 'sim',
    who: 'Dr. Brandt', meters: { trust: ['Trust', 45], clear: ['Clarity', 30] },
scenes: {
  a: { t: 'Question 1', p: '"Why not Java? I\'ve seen Java systems that have been running for 20 years."', c: [
    { a: '"Java is outdated."', e: 'trust-20', r: 'He has built three of these systems himself.' },
    { a: '"Java would be a solid choice. Our four people know TypeScript, and our rules also have to run on the web page and at the front desk. With Java we\'d have them twice."', e: 'trust+15 clear+15', r: '"Hm. Twice is bad." He writes something down.' },
    { a: '"You\'re right, we\'ll change to Java."', e: 'trust-10 clear-15', r: 'Rosa looks up. "So you hadn\'t thought about it?"' } ] },
  b: { t: 'Question 2', p: '"And what\'s bad about your solution?"', c: [
    { a: '"Nothing. We\'re very satisfied."', e: 'trust-20', r: '"Then you haven\'t looked properly."' },
    { a: '"Two things. We have to build the admin pages ourselves, about six days. And only Priya knows Rust so far. Jonas is learning it in March."', e: 'trust+20 clear+10', r: 'For the first time he smiles.' },
    { a: '"Everything has advantages and disadvantages."', e: 'clear-10', r: '"Which ones?" He waits.' } ] },
  c: { t: 'Question 3', p: '"What if your host doubles the prices?"', c: [
    { a: '"That won\'t happen."', e: 'trust-15', r: '"In 2023, that\'s what I thought too."' },
    { a: '"Then we\'ll move. We tried it out in February: containers and an ordinary database, one day."', e: 'trust+15 clear+15', r: '"You tried it out?" Now he puts his pen down.' },
    { a: '"We have a contract."', e: 'trust+2', r: '"Until when?" You don\'t know.' } ] },
  d: { t: 'Question 4', p: 'He asks something about encryption that you don\'t know the answer to.', c: [
    { a: 'You say something that sounds right.', e: 'trust-25', r: 'He knows the answer. That was a test.' },
    { a: '"I don\'t know. I\'ll look into it and send you the answer by Thursday."', e: 'trust+12 clear+5', r: '"Good. Most people start talking at this point."' },
    { a: '"That isn\'t important."', e: 'trust-15', r: '"Not to you, perhaps."' } ] },
  e: { t: 'Question 5', p: '"Last one: what would have to happen for you to say it was wrong?"', c: [
    { a: '"Nothing."', e: 'trust-15 clear-10', r: 'So it\'s a belief and not a decision.' },
    { a: '"More than 50 requests a second, or three teams. Or if Paul gets a new computer, then we\'d look at the front desk again. It\'s in decision 7 and 8."', e: 'trust+12 clear+20', r: 'He asks for a copy of the two pages. Not to criticise. For his own clients.' },
    { a: '"We\'ll see."', e: 'clear-10', r: 'Rosa doesn\'t like this sentence at all.' } ] },
  z: { t: 'Afterwards', p: 'Dr. Brandt talks to Rosa for a moment in the corridor.' }
},
ends: [[function (m) { return m.trust >= 90 && m.clear >= 75; }, 'good', '"They know what they\'re doing"', 'It wasn\'t the technology that convinced him, but the weak side, the trial and the "I don\'t know".'], [function (m) { return m.trust >= 45; }, 'mixed', '"Seems all right"', 'He wouldn\'t have done it like that, but he won\'t stand in the way. Where did you become vague?'], [function () { return true; }, 'bad', '"I\'d have a second opinion"', 'The choice may be good. But nobody could tell from your answers.']],
    goals: [
      { t: 'Reach the end in which Dr. Brandt is convinced', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'What did it depend on, what do we give up, what would change our minds? And if you don\'t know something, say so.',
    solution: `2 2 2 2 2`
  });
})();
