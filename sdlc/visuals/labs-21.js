/* Tools inside the lessons of chapter 21 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('agreed-attack', {
    kind: 'sim',
    who: 'Rosa', meters: { trust: ['Trust', 60], safe: ['Safety', 40] },
scenes: {
  a: { t: 'Before it begins', p: 'Specialist Ines would like to start on Monday. "All right with you?"', c: [
    { a: '"Sure, go ahead!"', e: 'safe-10 trust-5', r: 'On Monday, the live system is down for an hour. Nobody had said which system was meant.' },
    { a: '"First the paper: staging only, 12 to 16 April, no overloading, telephone number for serious finds. And our host has to agree."', e: 'safe+15 trust+10', r: 'Ines: "Exactly. If you hadn\'t asked, I would have."' },
    { a: '"Better not. What if you find something?"', e: 'safe-20', r: 'Others will find it, without calling you.' } ] },
  b: { t: 'What does she get?', p: 'Ines asks what she\'ll be given.', c: [
    { a: 'Nothing. A real attacker doesn\'t get anything either', e: 'safe+5', r: 'She spends three of five days finding out what you could have told her in an hour.' },
    { a: 'Two test accounts, the list of roles, a map of the architecture', e: 'safe+20', r: 'After an hour, she\'s where it gets interesting.' },
    { a: 'Kofi\'s password for everything', e: 'safe-15 trust-10', r: 'Then there\'s nothing left to test.' } ] },
  c: { t: 'Wednesday, 15:10', p: 'Ines calls: "I can download all photos. The storage is open to anybody who knows the address." Is it like that on the live system as well?', c: [
    { a: '"Please put it in the report"', e: 'safe-20', r: 'The report comes in two weeks.' },
    { a: 'Check live at once, close it, look in the log whether somebody was in there, inform Rosa', e: 'safe+20 trust+15', r: 'Closed after 20 minutes. The log shows: nobody. Rosa: "Good that you\'re calling me and not the newspaper."' },
    { a: 'Close it and say nothing to Rosa', e: 'safe+10 trust-25', r: 'It\'s in the report. In bold.' } ] },
  d: { t: 'The report', p: '14 findings: 1 critical (closed), 3 high, 10 low. Mira asks: "So we failed?"', c: [
    { a: '"No. We\'ll repair the three high ones this week, with a test each. The ten go on the list with dates. Ines checks again on 26 April."', e: 'safe+20 trust+10', r: 'That\'s what the money was spent for.' },
    { a: '"The ten low ones first, they\'re quick"', e: 'safe-5', r: 'Ten ticks, three open doors.' },
    { a: '"The report is exaggerated"', e: 'safe-10 trust-15', r: 'It has pictures.' } ] },
  z: { t: '26 April', p: 'Ines checks once more.' }
},
ends: [[function (m) { return m.safe >= 100 && m.trust >= 85; }, 'good', 'The doors are closed, and everybody knows why', 'Permission first, good preparation, a call instead of a report for the worst, and tests so that it stays closed.'], [function (m) { return m.safe >= 55; }, 'mixed', 'Safer than before', 'But somewhere time or trust was lost. Where?'], [function () { return true; }, 'bad', 'The report lies in a drawer', 'A penetration test that nothing follows from is expensive paper.']],
    goals: [
      { t: 'Reach the end in which the doors are closed', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Paper first, help the tester, act at once on the critical one, then by severity.',
    solution: `2 2 2 1`
  });

  DESK.lab('where-lost', {
    kind: 'sim',
    who: 'Mr. Okafor', meters: { trust: ['At ease', 50], learn: ['What you learn', 0] },
scenes: {
  a: { t: 'The beginning', p: 'Mr. Okafor holds the phone at arm\'s length. "I\'m not good with these things."', c: [
    { a: '"It\'s quite easy, you\'ll see!"', e: 'trust-15', r: 'If it isn\'t easy for him, he now believes it\'s his fault.' },
    { a: '"We\'re testing the app, not you. If something\'s difficult, it\'s our mistake. Please say aloud what you\'re thinking."', e: 'trust+20 learn+5', r: 'His shoulders drop.' },
    { a: '"Shall I do it for you?"', e: 'trust-5', r: 'Then you\'ll learn how you do it.' } ] },
  b: { t: 'The task', p: 'What do you ask him to do?', c: [
    { a: '"Press \'Book\' in the bottom bar and choose Tuesday."', e: 'learn+0', r: 'He presses. You\'ve tested whether he can hear.' },
    { a: '"Your lemon tree has yellow leaves. Please find somebody to look at it."', e: 'learn+20', r: 'He looks for "lemon tree". There\'s no such thing. Interesting.' },
    { a: '"Just try everything out."', e: 'learn+5', r: 'He reads the terms and conditions.' } ] },
  c: { t: '40 seconds of silence', p: 'He\'s looking at the page and doing nothing.', c: [
    { a: '"Up there on the right!"', e: 'learn-10', r: 'He finds it. And you\'ll never know why he hadn\'t.' },
    { a: 'Wait, and after a while: "What are you looking for right now?"', e: 'learn+25 trust+5', r: '"Where it says that somebody comes. I don\'t want to book anything, I want help."' },
    { a: 'Look at your watch', e: 'trust-20', r: 'He sees it.' } ] },
  d: { t: 'He\'s done it', p: 'Three minutes 50. What do you ask at the end?', c: [
    { a: '"Did you like it?"', e: 'learn+0 trust+5', r: '"Very nice." People are polite.' },
    { a: '"What was the hardest moment? What did you expect there?"', e: 'learn+20 trust+10', r: '"The word \'slot\'. I thought of a letterbox."' },
    { a: '"Would you pay for it?"', e: 'learn+5', r: '"Perhaps." That says little.' } ] },
  e: { t: 'Back at the studio', p: 'Jonas: "One person, 81 years old. That\'s an exception."', c: [
    { a: '"You\'re right."', e: 'learn-10', r: 'The next four also stumbled over "slot".' },
    { a: '"Then let\'s look at the video. Afterwards, four more people. If two of them stumble over the same thing, we\'ll change it."', e: 'learn+25', r: 'After 40 seconds of silence in the video, Jonas says quietly: "Oh dear."' },
    { a: '"You\'ve got no idea about older people"', e: 'trust-10', r: 'True or not, now it\'s about Jonas.' } ] },
  z: { t: 'Two weeks later', p: 'It now says: "Find a time". Mr. Okafor needs 1 minute 20.' }
},
ends: [[function (m) { return m.learn >= 90 && m.trust >= 75; }, 'good', '"slot" has disappeared', 'You asked for a goal instead of a click, kept quiet at the right moment, and showed the video instead of arguing.'], [function (m) { return m.learn >= 30; }, 'mixed', 'You\'ve learned something', 'And helped him in a few places where silence would have told you more.'], [function () { return true; }, 'bad', '"Very nice"', 'He was polite, you were helpful, and nobody knows where people get lost.']],
    goals: [
      { t: 'Learn as much as possible, and Mr. Okafor feels at ease', f: function (s, h) { return (h.end === 'good'); } }
    ],
    solution: `2 2 2 2 2`
  });

  DESK.lab('beyond-features', {
    kind: 'stack',
    from: 'load', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'red', t: 'The test lives in the repository and turns the pipeline red if p95 goes over 2 seconds', no: { jmeter: 'Clicked together in a program of its own. Possible in a pipeline, but tiring to read and review.', hand: 'Friends with phones don\'t give a number, and never the same thing twice.' } },
  { id: 'js', t: 'The team writes it in a language that it knows already (TypeScript or JavaScript)', no: { locust: 'Good, but in Python.' } }
],
weights: { easy: 0, code: 0, much: 0, see: 0, pipe: 0 },
    goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Much load" isn\'t so important here (at most 2), "Fits the pipeline" is (at least 4)', f: function (s, h) { return (h.weight('much') <= 2 && h.weight('pipe') >= 4); } },
      { t: 'Choose between the last two, with a reason of at least eight words', f: function (s, h) { return (['k6', 'gatling'].includes(h.pick) && h.why >= 8); } }
    ],
    ask: [
      { q: '"And if we need 100,000 visitors at once?"', options: [['Then we buy a faster laptop', 'One computer isn\'t enough for that.'], ['Then the need changes, and with it perhaps the tool. For 300 it doesn\'t matter', 'Choose for your own rush, not for that of others.'], ['Then Plant Clinic is finished', 'Then Rosa opens a bottle.']], answer: 1 }
    ],
    solution: `out jmeter red
out hand red
out locust js
weight pipe 5
weight easy 4
weight code 4
weight see 3
weight much 1
pick k6
why text Written in the language we know, small to begin with, and it turns the pipeline red by itself.`
  });
})();
