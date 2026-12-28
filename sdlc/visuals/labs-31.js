/* Tools inside the lessons of chapter 31 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('interview-room', {
    kind: 'sim',
    who: 'The interview', meters: { clear: ['Clear', 40], real: ['Close to reality', 40], time: ['Minutes left', 10, '', 0, 10] },
scenes: {
  a: { t: 'The question', p: 'Mr. Silva: "Our drivers are supposed to photograph machines on building sites when handing them over. Which stack would you choose?"', c: [
    { a: '"React Native with Expo, PostgreSQL and Kubernetes."', e: 'clear+5 real-20 time-1', r: 'He writes down one word. You can\'t read it, but it\'s short.' },
    { a: '"May I ask you three things first? How many drivers, with which phones, and is there reception on the sites?"', e: 'clear+15 real+20 time-1', r: '"60 drivers, Android phones from us. Reception? Often none at all." He\'s smiling.' },
    { a: '"That depends."', e: 'clear-10 time-1', r: '"On what?" It\'s quiet.' } ] },
  b: { t: 'Who\'s building it?', p: 'Ms. Brandt: "What else would you like to know?"', c: [
    { a: '"Who\'ll build it and look after it, and what\'s there already?"', e: 'real+20 time-1', r: '"Three developers. All of them C#. There\'s a rental system with an API."' },
    { a: '"Which colours does your company use?"', e: 'real-10 time-1', r: '"Orange." She looks at the clock.' },
    { a: '"Nothing, I\'ve got enough."', e: 'real-10', r: 'You don\'t know that the team only knows C#. That\'ll come back.' } ] },
  c: { t: 'The musts', p: 'You draw a line on the paper. What\'s above it?', c: [
    { a: '"Musts: works without reception, photos don\'t get lost, three C# people can look after it. Only Android."', e: 'clear+20 real+10 time-2', r: '"Only Android, right. I hadn\'t even noticed that that\'s an answer."' },
    { a: '"Must be modern, scalable and secure."', e: 'clear-10 time-1', r: '"As opposed to old, small and open?"' },
    { a: 'List 14 requirements', e: 'clear-5 time-4', r: 'At number nine, somebody looks out of the window.' } ] },
  d: { t: 'The candidates', p: '"So, what\'s it going to be?"', c: [
    { a: '".NET MAUI. Period."', e: 'clear+5 real+5 time-1', r: '"And why not something else?" You\'d have liked to say that yourself.' },
    { a: '"Two candidates: .NET MAUI, because your people know C#. Or Kotlin, natively: better with camera and offline, but nobody here knows it. A web app\'s out, because storing photos reliably without reception is hard there."', e: 'clear+20 real+15 time-2', r: 'Both of them are writing now.' },
    { a: '"React Native, I know that best."', e: 'real-15 time-1', r: '"You do. And when you\'re on holiday?"' } ] },
  e: { t: 'The decision', p: 'Mr. Silva: "And which one would you take?"', c: [
    { a: '"MAUI, because three people can look after it. I\'d be giving up some comfort with the camera. So first, I\'d try out for two days: 20 photos, flight mode, app closed, reception back. If one gets lost, we\'ll take Kotlin."', e: 'clear+20 real+20 time-2', r: '"What if we said we\'re going to hire a Kotlin person anyway?" "Then that changes a must, and I\'d calculate again."' },
    { a: '"Both are good, that\'s up to you."', e: 'clear-15 time-1', r: 'They wanted to see how you decide.' },
    { a: '"The one with more stars on GitHub."', e: 'real-15 time-1', r: 'It\'s a joke, isn\'t it?' } ] },
  f: { t: 'The contradiction', p: 'Ms. Brandt: "I think that\'s wrong. A web page would be quite enough."', c: [
    { a: '"No, that doesn\'t work."', e: 'clear-5 real-5', r: 'She was a developer for 15 years.' },
    { a: '"You\'re right, then a web page."', e: 'clear-15', r: 'She only wanted to see whether you\'d fall over.' },
    { a: '"That would be much cheaper, and I\'d prefer it. My worry is a photo that\'s lost without reception. If you know a way of doing it reliably, I\'ll try that out first."', e: 'clear+10 real+10 time-1', r: '"Good. That was the best thing you\'ve said." There wasn\'t a way, by the way.' } ] },
  z: { t: 'The door', p: 'You shake hands.' }
},
ends: [[function (m) { return m.clear >= 95 && m.real >= 95 && m.time >= 1; }, 'good', '"When could you start?"', 'You asked, sorted out the musts, compared two, decided, named a price and a doubt, and stayed friendly when somebody disagreed.'], [function (m) { return m.clear >= 50 && m.real >= 50; }, 'mixed', '"We\'ll be in touch"', 'There were good parts in it. Where did you answer before you\'d asked, or avoid deciding?'], [function () { return true; }, 'bad', '"Thank you for coming"', 'You know the names of the tools. They wanted to hear how you think. Once more from the start.']],
    goals: [
      { t: 'Get to the question "When could you start?"', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Ask, set musts, name two candidates, decide with a price, and stay open when somebody contradicts you.',
    solution: `2 1 1 2 1 3`
  });

  DESK.lab('your-journey', {
    kind: 'doc',
    title: 'One change, from start to end',
facts: '<b>Reminder</b><ul><li>One real change. A small one is best.</li><li>What did <b>you</b> do, what did others do?</li><li>A number at the beginning and one at the end.</li><li>And something that isn\'t good yet. That\'s the part that people believe.</li></ul>',
parts: [
  { id: 'why', label: '1. Where did it come from?', hint: 'A person with a problem, if possible with a number', rows: 2, need: [[{ min: 8 }, 'A whole sentence'], [{ number: true }, 'A number']] },
  { id: 'build', label: '2. How was it built?', hint: 'Size, tests, what did you do yourself?', rows: 3, need: [[['test', 'example', 'tried'], 'How was it checked?'], [['i ', 'my '], 'Your own part']] },
  { id: 'eyes', label: '3. Who else looked at it, and what did they find?', rows: 2, need: [[{ min: 6 }, 'Who and what']] },
  { id: 'live', label: '4. How did it go live, and how would it have got back?', rows: 2, need: [[['live', 'release', 'command', 'pipeline', 'published', 'store'], 'The way there'], [['back', 'undo', 'switch', 'copy'], 'The way back']] },
  { id: 'after', label: '5. What was different afterwards?', rows: 2, need: [[{ number: true }, 'The second number']] },
  { id: 'but', label: '6. What isn\'t good yet in your way of working?', hint: 'And what are you doing about it?', rows: 2, need: [[{ min: 8 }, 'Something honest'], [{ not: ['nothing', 'perfect', 'everything is fine', 'too much of a perfectionist'] }, 'Really honest']] }
],
check: ['Read aloud, it takes about two minutes', 'No buzzword without an example', 'Nobody in it comes off badly'],
    solution: `why: Tom from the tool library was phoning people for 2 hours every week because of tools that hadn't been brought back.
build: I wrote three examples with him, turned them into tests, and built a list that's printed every Thursday. It took me two evenings.
eyes: Karl used it while I kept quiet. He found that a closed day was counted as late.
live: One command copies it to the old laptop. The version from before stays there, and I tried out that going back takes two minutes.
after: Tom now needs 20 minutes a week, and 3 tools are late instead of 14.
but: Nobody except me can change it. That's why I'm writing one page on how it works, and Ana's trying it out in March.`
  });
})();
