/* Tools inside the lessons of chapter 28 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('your-story-bank', {
    kind: 'doc',
    title: 'Story: something went wrong',
parts: [
  { id: 's', label: 'Situation', hint: 'Where, when, who? At most 45 words', rows: 2, need: [[{ min: 8, max: 45 }, 'Two sentences are enough']] },
  { id: 't', label: 'My task', rows: 1, need: [[['i ', 'my', 'me'], 'What was yours in it']] },
  { id: 'a', label: 'What I did', hint: 'Steps, in the first person', rows: 4, need: [[['i '], 'Say "I"'], [{ min: 25 }, 'The longest part'], [['first', 'then', 'after', 'next', 'so i', 'and i'], 'An order that you can follow']] },
  { id: 'r', label: 'Result', rows: 2, need: [[{ number: true }, 'With a number'], [{ min: 8 }, 'What came of it']] },
  { id: 'l', label: 'What I\'ve done differently since then', rows: 1, need: [[['since', 'now', 'always', 'today', 'never', 'before'], 'Something that\'s really changed']] }
],
check: ['It\'s true, every word of it', 'Read aloud, it takes under two minutes', 'Nobody in it comes off badly without having a chance to answer'],
    solution: `s: Last June our club held its summer party for 180 guests in the park. Two days before, the caterer rang and said they could not come.
t: I was responsible for the food and had $900.
a: First I rang the chair and told her at once, without waiting for a solution. Then I made a list of three ways and what each would cost. I called two bakeries and a man with a grill van, and I asked twelve members to bring a salad. I wrote down who brings what so that nobody had to guess.
r: 180 people ate, it cost $840, and the queue was never longer than ten minutes.
l: Since then I always ask suppliers for confirmation ten days before, and I have a second number in my notes.`
  });

  DESK.lab('interview-room', {
    kind: 'sim',
    meters: { clear: ['Clarity', 40], trust: ['They could imagine working with you', 45] },
scenes: {
  a: { t: 'The question', p: '"You take over a project. It\'s two months late. What do you do?"', who: 'Ms Hoffmann', c: [
    { a: '"I motivate the team, and we work overtime."', e: 'clear-10 trust-15', r: 'She writes something down. It isn\'t anything good.' },
    { a: '"May I ask two things first? Late compared with which plan? And does something depend on the date?"', e: 'clear+20 trust+15', r: '"Good questions. The plan\'s nine months old. And yes: a trade fair in ten weeks."' },
    { a: '"First I\'d hold a workshop."', e: 'clear-5', r: '"About what?"' } ] },
  b: { t: 'Structure', p: '"And now?" Mr Adeyemi leans back.', who: 'Mr Adeyemi', c: [
    { a: 'You list 14 measures from the textbook.', e: 'clear-10 trust-5', r: 'All correct. After the sixth, he looks out of the window.' },
    { a: '"Three things, in this order: what\'s really finished, why it\'s late, and which choices we\'ve got until the fair. The first in three days."', e: 'clear+25 trust+10', r: 'He sits up. "How do you find out what\'s really finished?"' },
    { a: '"That depends."', e: 'clear-10', r: '"On what?" "On ... several things."' } ] },
  c: { t: 'Going deeper', p: '"The team says: 80% finished. What do you do with that?"', who: 'Mr Adeyemi', c: [
    { a: '"Then it\'s only 20% now, that can be done."', e: 'clear-15 trust-10', r: 'The last 20%. He smiles sadly.' },
    { a: '"I ask to be shown it. Whatever can\'t be shown and hasn\'t been accepted counts as zero. And I ask what\'s stopping them, without looking for somebody to blame."', e: 'clear+15 trust+20', r: '"And if it\'s 40%?" "Then I tell you on the same day."' },
    { a: '"Then I don\'t trust the team."', e: 'trust-25', r: 'And they think: nor do they trust us, soon.' } ] },
  d: { t: 'The trap', p: '"We could simply put five more people on it. Good idea?"', who: 'Ms Hoffmann', c: [
    { a: '"Yes, that\'ll make it faster."', e: 'clear-10', r: 'Brooks\'s law (Lesson 7.7) would like a word.' },
    { a: '"No, never!"', e: 'clear+5 trust-5', r: 'Often right. But why?' },
    { a: '"For ten weeks, probably not: they\'d first have to learn, and the experienced ones would teach instead of building. Something separate, such as the stand for the fair, could be handed over."', e: 'clear+15 trust+15', r: 'They look at each other. That was the answer that they were waiting for.' } ] },
  e: { t: 'The decision', p: '"We\'re the management. What do you want from us?"', who: 'Ms Hoffmann', c: [
    { a: '"More time."', e: 'clear-5', r: '"The fair doesn\'t move."' },
    { a: '"A choice, in two weeks: a smaller version for the fair, or everything four months later. I\'d recommend the smaller one, and show you what\'d be missing."', e: 'clear+15 trust+15', r: '"What would be missing?" You\'re already in the middle of a real conversation.' },
    { a: '"Nothing, I\'ll manage."', e: 'trust-15', r: 'Brave. And in week 9 they\'ll find out.' } ] },
  end: { t: 'After 25 minutes' }
},
ends: [
  [function (m) { return m.clear >= 90 && m.trust >= 90; }, 'good', '"When could you start?"', 'You didn\'t know everything. But they could see how you think.'],
  [function (m) { return m.clear >= 50 && m.trust >= 50; }, 'mixed', '"We\'ll be in touch"', 'There were good moments. Practise asking questions first and then giving an order.'],
  [function () { return true; }, 'bad', '"Thank you for coming"', 'You answered at once. That was exactly the problem.']
],
    goals: [
      { t: 'Clarity: 90 or more', f: function (s, h) { return (h.over && h.m.clear >= 90); } },
      { t: 'They could imagine working with you: 90 or more', f: function (s, h) { return (h.over && h.m.trust >= 90); } }
    ],
    hint: 'Ask first, then give an order, then a reason.',
    solution: `2
2
2
3
2`
  });
})();
