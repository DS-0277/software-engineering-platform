/* Tools inside the lessons of chapter 9 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('watch-and-note', {
    kind: 'sim',
    who: 'Mrs. Yilmaz', meters: { truth: ['How honest is it?', 50], learn: ['What you learn', 10] },
scenes: {
  a: { t: 'The beginning', p: 'She sits down. "I\'m not good at this computer stuff."', c: [
    { a: '"It\'s quite easy, you\'ll see!"', e: 'truth-20', r: 'If she now can\'t do it, it\'s her fault. She\'ll say nothing.' },
    { a: '"We\'re testing the page, not you. If something doesn\'t work, that\'s exactly what helps us. Please think out loud."', e: 'truth+20 learn+10', r: '"Well then." She puts on her glasses.' },
    { a: 'Explain the page to her first.', e: 'truth-15', r: 'Now you\'re testing whether she can remember it.' } ] },
  b: { t: 'The task', p: 'What do you ask her to do?', c: [
    { a: '"Please click on \'Book a visit\' at the top right."', e: 'truth-20', r: 'She clicks. You\'ve learned that she can hear.' },
    { a: '"What do you think of the page?"', e: 'learn+5 truth-5', r: '"Pretty." That\'s all.' },
    { a: '"Your fern has had brown tips since Sunday. What would you do here?"', e: 'learn+25 truth+10', r: 'She reads. She goes past the big button and looks for a telephone number.' } ] },
  c: { t: 'The silence', p: 'For twenty seconds she looks at the page and does nothing. It hurts you.', c: [
    { a: 'Point at the button.', e: 'truth-20 learn-5', r: '"Ah, there!" Out there, nobody will point.' },
    { a: 'Keep quiet. Count to thirty. Then: "What are you thinking right now?"', e: 'learn+30 truth+5', r: '"It says Upload. I don\'t want to upload anything. I want to show a photo." There it is.' },
    { a: '"Shall we stop?"', e: 'truth-10', r: '"I told you I\'m no good at it."' } ] },
  d: { t: 'The question', p: 'She asks: "Does that cost anything now?"', c: [
    { a: '"No, the photo is free."', e: 'learn+5', r: 'Now she knows. The next four won\'t.' },
    { a: '"What would you expect?"', e: 'learn+20 truth+5', r: '"Well, $25, it says so down there. So I\'d rather not." It said nowhere that the photo is free.' },
    { a: '"You can read that!"', e: 'truth-25', r: 'You couldn\'t have learned less.' } ] },
  e: { t: 'Afterwards', p: 'She\'s gone. You have five minutes before the next one.', c: [
    { a: 'Write down: what she did, what she said, where she stopped. No solutions yet.', e: 'learn+15', r: 'After five people, there are three things that four of them stumbled over.' },
    { a: 'Rebuild the page right away.', e: 'learn-10', r: 'Now each of the five sees a different one.' },
    { a: 'Trust your memory.', e: 'learn-10', r: 'In the evening you only remember what you\'d already thought before.' } ] },
  z: { t: 'In the evening', p: 'You look at your notes.' }
},
ends: [[function (m) { return m.learn >= 85 && m.truth >= 80; }, 'good', 'Two words and a sentence', '"Upload" becomes "Show us your plant", and under it stands "Free. Answer within one working day." That took an hour, and it will bring more people than any new function.'], [function (m) { return m.learn >= 35; }, 'mixed', 'You saw half of it', 'Something was there, but you helped or explained in between. What did you say that you\'d better not have said?'], [function () { return true; }, 'bad', '"She liked it"', 'You\'ve learned nothing, and you feel good. That\'s the most dangerous result of a test.']],
    goals: [
      { t: 'Reach the end in which you\'ve really learned something', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Give her a situation instead of an instruction. Bear the silence. Answer questions with a question.',
    solution: `2 3 2 2 1`
  });

  DESK.lab('choose-design-tool', {
    kind: 'stack',
    text: `<p>Little Oak has two clients from public offices who don't allow drawings to be stored on servers of other companies. Hana wants to correct texts in the drawing herself.</p>`,
    crits: [['learn', 'Easy to learn', 'For people who don\'t design all day'], ['hand', 'Handover', 'Sizes, tokens and code for developers'], ['team', 'Working together', 'Several people in one drawing'], ['cheap', 'Cheap', 'For six people, over three years'], ['parts', 'Ready-made parts', 'Kits from others, tutorials']],
options: [
  { id: 'figma', n: 'Figma', note: 'The most widely used, in the browser', s: { learn: 4, hand: 5, team: 5, cheap: 2, parts: 5 } },
  { id: 'penpot', n: 'Penpot', note: 'Open source, can run on your own server', s: { learn: 4, hand: 4, team: 4, cheap: 5, parts: 3 } },
  { id: 'sketch', n: 'Sketch', note: 'Mac program', s: { learn: 4, hand: 3, team: 3, cheap: 3, parts: 4 } },
  { id: 'paper', n: 'Paper and a wall', note: 'Pencil, scissors, tape', s: { learn: 5, hand: 1, team: 3, cheap: 5, parts: 1 } }
],
needs: [
  { id: 'own', t: 'For two clients, drawings have to be on our own server', no: { figma: 'It only runs in Figma\'s own cloud.' }, yes: { penpot: 'Can be run on your own server.', paper: 'Paper isn\'t in any cloud at all.' } },
  { id: 'any', t: 'Hana works on Windows and wants to correct texts herself', no: { sketch: 'The editor is only there for the Mac.' } },
  { id: 'home', t: 'Theo works from home on Fridays', no: { paper: 'The wall stays in the office.' } }
],
weights: { learn: 3, hand: 3, team: 3, cheap: 3, parts: 3 }, can: ['out', 'weight', 'pick'], why: 'Why this one? What will you miss?',
    goals: [
      { t: 'Every tool that fails a need is ruled out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'One tool is chosen from what\'s left', f: function (s, h) { return (h.pick && h.left.includes(h.pick)); } },
      { t: 'The reason has at least ten words', f: function (s, h) { return (h.why >= 10); } }
    ],
    ask: [
      { q: 'In another studio there are no such clients, and all freelancers already know Figma. What do you say?', options: [['"Then take Figma. For you, the first need isn\'t there, and what people already know counts."', 'Other needs, other winner. Both are right.'], ['"Take whatever is newest."', 'That isn\'t a need.'], ['"Penpot is better, look at our table."', 'Our table was made for our needs.']], answer: 0 }
    ],
    hint: 'Three tools each fail one need. Click a tool to see its notes.',
    solution: `out figma own
out sketch any
out paper home
pick penpot
why text We can run it on our own server for the public offices, and Hana can use it in the browser. We'll miss the many ready-made kits.`
  });
})();
