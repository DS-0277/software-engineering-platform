/* Tools inside the lessons of chapter 11 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('choose-web', {
    kind: 'stack',
    text: `<p>The needs come from the drivers. The weights are up to you, as long as you can explain them.</p>`,
    from: 'web', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'share', t: 'Screens and rules are shared with the phone app and the front desk program, in TypeScript', no: { html: 'Finished pages from the server can\'t be used in a phone app or in a program without internet.', htmx: 'It needs the server for each step. Paul\'s program has to work without one.', astro: 'It\'s made for pages of text, not for programs that work without internet.' }, yes: { react: 'With React Native, the phone app thinks the same way.' } },
  { id: 'two', t: 'At least two people in the team can already work with it', no: { svelte: 'Nobody at Little Oak has worked with it yet.', angular: 'Nobody at Little Oak has worked with it yet.' }, yes: { vue: 'Jonas and a former colleague know it from the bicycle project.' } }
],
weights: { learn: 3, hire: 3, speed: 3, app: 3, calm: 3 }, why: 'Why this one? What would have to happen for another one to be right?',
    goals: [
      { t: 'Five fall out because of a need', f: function (s, h) { return (h.needsDone && h.left.length === 2); } },
      { t: 'You\'ve set the weights yourself: at least two are 4 or 5, and at least one is 0, 1 or 2', f: function (s, h) { return (['learn','hire','speed','app','calm'].filter(c => h.weight(c) >= 4).length >= 2 && ['learn','hire','speed','app','calm'].some(c => h.weight(c) <= 2)); } },
      { t: 'One of the two is chosen, with a reason of at least twelve words', f: function (s, h) { return (h.pick && h.left.includes(h.pick) && h.why >= 12); } }
    ],
    ask: [
      { q: 'The numbers say Vue is a little ahead. The team wants React because of the phone app. Is that allowed?', options: [['No, the table decides', 'The table is a tool for thinking, not a judge.'], ['Yes. Then the shared way of thinking is a need or a weight that was missing in the table. Write it down.', 'The reason goes into the decision record.'], ['Yes, and nobody has to know why', 'In a year somebody will ask.']], answer: 1 }
    ],
    hint: 'Three can\'t be used without a server or aren\'t made for programs. Two are known to nobody in the team. Then set the weights.',
    solution: `out html share
out htmx share
out astro share
out svelte two
out angular two
weight hire 5
weight app 5
weight speed 3
weight learn 2
weight calm 3
pick react
why text React, because the phone app can use React Native and share code and ways of thinking. If there were no phone app, Vue would be just as right.`
  });

  DESK.lab('choose-mobile', {
    kind: 'stack',
    from: 'mobile', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'money', t: 'Both platforms by June, with one and a half people', no: { native: 'Two apps, two languages, two times testing. That isn\'t possible with one and a half people.' }, yes: { rn: 'One code base for both.', flutter: 'One code base for both.' } },
  { id: 'push', t: 'Notifications that arrive reliably, on the iPhone too, without people having to do anything special first', no: { pwa: 'On the iPhone, a web page only gets notifications once somebody has put it on the home screen by hand.' }, yes: { kmp: 'Uses what the phone has.' } }
],
weights: { cost: 3, feel: 3, device: 3, hire: 0, update: 3 }, why: 'Which reason counts most, and what will you miss?',
    goals: [
      { t: 'What fails a need is ruled out', f: function (s, h) { return (h.needsDone); } },
      { t: 'The team\'s knowledge counts: "People" is 4 or 5', f: function (s, h) { return (h.weight('hire') >= 4); } },
      { t: 'The winner is also your choice, with a reason of at least ten words', f: function (s, h) { return (h.pick && h.pick === h.top && h.why >= 10); } }
    ],
    ask: [
      { q: 'What would change if Little Oak consisted of three Kotlin developers?', options: [['Nothing', 'The team is one of the strongest reasons.'], ['Then Kotlin Multiplatform would be the obvious choice, with the same needs', 'The best tool is often the one that people know.'], ['Then they\'d need Flutter', 'That would be new for all three.']], answer: 1 }
    ],
    hint: 'One needs too many people, and one can\'t send notifications reliably on the iPhone. Then turn up "People".',
    solution: `out native money
out pwa push
weight hire 5
weight cost 5
weight feel 3
weight device 3
weight update 4
pick rn
why text Our developers know TypeScript and React, so web page and app can share rules. We'll miss the last bit of polish that a native app would have.`
  });

  DESK.lab('choose-desktop', {
    kind: 'stack',
    from: 'desktop', only: ['electron', 'tauri', 'dotnet'], can: ['weight', 'pick'], weights: { cost: 5, light: 0, device: 0, hire: 5, same: 3 }, why: 'What does it depend on? What do you have to try out first?',
    goals: [
      { t: '"Light" counts 4 or 5, because Paul\'s computer has 4 GB', f: function (s, h) { return (h.weight('light') >= 4); } },
      { t: '"Same everywhere" counts 0 or 1: there\'s exactly one kind of computer', f: function (s, h) { return (h.weight('same') <= 1); } },
      { t: 'Your choice is the winner, with a reason of at least twelve words', f: function (s, h) { return (h.pick === h.top && !!h.pick && h.why >= 12); } }
    ],
    ask: [
      { q: 'What would you try out first, before the decision is final?', options: [['Whether the old label printer prints at one click, on the real old computer', 'The riskiest point, for one day of work (Lesson 3.6).'], ['How quickly the program starts on your new laptop', 'Of course it\'s quick there.'], ['Whether the logo looks good', 'Not a risk.']], answer: 0 }
    ],
    hint: 'Paul\'s computer is old, and nobody needs the Mac. Turn up "Light" and turn down "Same everywhere".',
    solution: `weight light 5
weight same 0
weight device 4
weight cost 4
weight hire 2
pick tauri
why text Paul's computer only has 4 GB, so the small program counts most. Before that we try whether the old label printer works with it.`
  });

  DESK.lab('decision-one', {
    kind: 'doc',
    title: 'Decision 7: what we build the three surfaces with',
facts: '<b>What you know</b><ul><li>Three surfaces, one and a half developers for them, all with TypeScript and React.</li><li>Paul: Windows, 4 GB, printer, hours without internet.</li><li>Tried out: the label printer works with Tauri (one day, on the real computer). A 4 MB photo with a weak signal works with Expo.</li><li>Looked at: Vue with Nuxt, Flutter for everything, two native apps, Electron.</li><li>Weak side: Tauri needs a little Rust, and only Priya knows some.</li><li>Decided on <b>12 February 2027</b> by Noor, Theo, Priya and Jonas.</li></ul>',
parts: [
  { id: 'ctx', label: 'Situation', hint: 'What does it depend on?', rows: 3, need: [[{ all: [['internet', 'offline']] }, 'Working without internet'], [['typescript', 'react'], 'What the team can do']] },
  { id: 'dec', label: 'Decision', hint: 'We take ...', rows: 3, need: [[{ all: [['next'], ['tauri'], ['expo', 'react native']] }, 'All three surfaces by name']] },
  { id: 'alt', label: 'Also looked at', hint: 'What, and why not?', rows: 3, need: [[(t) => ['vue', 'flutter', 'native app', 'electron'].filter((w) => t.toLowerCase().includes(w)).length >= 2, 'At least two others'], [['because', 'but', 'too', 'would'], 'With a reason']] },
  { id: 'con', label: 'Consequences', hint: 'What gets easier, what gets harder?', rows: 3, need: [[['rust'], 'The honest weak side'], [['priya', 'jonas', 'second', 'learn'], 'What we do about it']] },
  { id: 'again', label: 'We\'ll look at it again when ...', rows: 2, need: [[['if', 'when'], 'A signal'], [{ min: 6 }, 'At least six words']] }
],
check: ['Somebody who wasn\'t there understands it in three minutes', 'The others are described fairly'],
    solution: `ctx: Three surfaces with one and a half developers who know TypeScript and React. At the front desk it has to go on for hours without internet.
dec: Web page with Next.js, front desk with Tauri, phone app with React Native and Expo. Types, rules and tokens are shared, the screens aren't.
alt: Flutter for everything would be possible, but Dart would be new to all of us and the web page would be weaker for search engines. Electron is too heavy for a computer with 4 GB.
con: One way of thinking for all three. Tauri needs a little Rust, and only Priya knows some. Jonas learns it with her in March.
again: If Paul gets a new computer, or if the Rust part grows beyond 500 lines.`
  });
})();
