window.LESSONS.push({
  id: 'meet-market-day',
  title: 'Meet Market Day',
  summary: 'The app you\'ll build, its people, and your role.',
  sections: [
    {
      heading: 'Saturday at Linden Square',
      html: `
<p>Every Saturday from 8:00 to 12:00, there's a farmers' market at Linden Square. <b>Mara</b> runs it. By nine, Abel's rye bread is gone, and by ten, Mara's phone has rung thirty times: "Could you put one aside for me?"</p>
<p>So Mara wants an app. Neighbours look at the stalls during the week, pre-order what they'd like, and pick it up on Saturday. Mara calls it <b>Market Day</b>.</p>
`
    },
    {
      heading: 'The people',
      html: `
<ul><li><b>Mara</b> runs the market. The one who says what is needed</li><li><b>Abel</b> bakes bread, 40 rye loaves a week and not one more</li><li><b>Ines</b> grows vegetables: Green Acre. Never knows on Monday what'll be ripe on Friday</li><li><b>Tomas</b> makes cheese and sells it by weight, which will annoy your data model</li><li><b>Bea</b> has honey and jam, and a phone from 2017</li><li><b>Sam</b> is a friend of yours who reviews your code and asks the uncomfortable questions</li><li><b>You</b> build it, with agents</li></ul>
`
    },
    {
      heading: 'The rules that hurt when they\'re wrong',
      html: `
<p>Most of Market Day is ordinary: lists, pages, a form. A few rules aren't, and you'll meet them again and again:</p>
<ul><li>Pre-orders <b>close on Friday at 18:00</b>. Up to and including then, cancelling is free too. After that, the bread is in the oven</li><li>There's a <b>limited number</b> of everything. Two people mustn't get the last loaf</li><li>Money is counted in <b>whole cents</b></li><li>A neighbour sees only their own orders, a stall only its own</li></ul>
`
    },
    {
      heading: 'What it\'s built with',
      html: `
<p>Deliberately boring things: <b>JavaScript</b>, <b>Node</b> (version 26, the one with long support), <b>SQLite</b> as the database, and pages that the server puts together. Agents have seen millions of examples of all of these, everything runs on one small computer, and there's little that can go out of date by Easter.</p>
<p>You'll always see two commands: <code>npm test</code> runs the tests, and <code>npm run check</code> runs everything that can be checked.</p>
`
    }
  ],
  exercises: [
    {
      id: 'meet-market-day-1',
      title: 'Mara\'s first wish',
      instructions: `<p>Mara writes: "Can the page say how long people can still order?" Give your agent this job. There are two details that only you know.</p>`,
      kind: 'agent',
      task: '<p>On the start page there should be a sentence such as "Orders close in 5 hours". What you know from Mara: orders close on <b>Friday at 18:00</b>. After that, it should say <b>"Orders are closed"</b>.</p><p>In the code, time is counted in hours since Monday 0:00, so Friday 18:00 is <b>hour 114</b>.</p>',
files: { 'src/closing.js': '// time is counted in hours since Monday 0:00\nexport function closingText(hour) {\n  return \'\';\n}', 'test/closing.test.js': 'test(\'it returns a text\', () => {\n  expect(typeof closingText(10)).toBe(\'string\');\n});' },
facts: [{ id: 'when', t: 'When it closes', say: 'Orders close on Friday at 18:00, that is hour 114.', need: [['friday', '114'], ['18', '114', '6 pm', '6pm']] }, { id: 'after', t: 'What it says afterwards', say: 'After that it says "Orders are closed".', need: [['are closed', 'orders closed', '"closed"', 'is closed', 'say closed', 'says closed', 'shows closed', 'show closed']] }, { id: 'goal', t: 'The wish', say: 'closingText should say how many hours are left, for example "Orders close in 5 hours".', need: [['hours', 'how long', 'time left', 'countdown', 'close in', 'closes in']] }],
hiddenName: 'Mara tries it out',
hidden: 'test(\'Friday 13:00: five hours left\', () => { expect(closingText(109)).toBe(\'Orders close in 5 hours\'); });\ntest(\'Friday 20:00: closed\', () => { expect(closingText(116)).toBe(\'Orders are closed\'); });',
run: function (b) {
  if (!b.has('goal') && !b.has('when')) return [['read', 'src/closing.js'], ['say', 'There\'s an empty function <code>closingText</code>. What should it say?']];
  var h = b.has('when') ? 114 : 120, S = [['read', 'src/closing.js']];
  if (!b.has('when')) S.push(['say', 'I didn\'t find a closing time anywhere, so I\'ve taken <b>the end of Friday</b>, hour 120. That\'s usual for weekly orders.']);
  S.push(['edit', 'src/closing.js', '// time is counted in hours since Monday 0:00\nconst CLOSES = ' + h + ';\n\nexport function closingText(hour) {\n' + (b.has('after') ? '  if (hour > CLOSES) return \'Orders are closed\';\n' : '') + '  return \'Orders close in \' + (CLOSES - hour) + \' hours\';\n}'], ['test']);
  S.push(['say', b.has('after') ? 'The start page can now show how long people can order.' : 'The start page now shows the hours left. (Somebody who looks on Friday at 20:00 will read "' + (h - 116) + ' hours".)']); return S;
},
      goals: [
      { t: 'Mara is happy with both times', f: function (s, h) { return (h.hid); } },
      { t: 'The agent\'s own test is green', f: function (s, h) { return (h.ok); } }
    ],
      done: 'The agent\'s own test was green in every version, even in the wrong ones. Keep that in mind until Chapter 9.',
      hint: 'Two things only you know: the exact time, and what the page says afterwards.',
      solution: `> closingText should say how many hours are left, for example "Orders close in 5 hours". Orders close on Friday at 18:00, that is hour 114. After that it says "Orders are closed".`
    }
  ],
  quiz: [
    { q: 'When do pre-orders for Market Day close?', options: ['Thursday at noon', 'Friday at 18:00', 'Saturday at 8:00'], answer: 1, explain: 'Up to and including Friday 18:00. That little word will keep us busy.' },
    { q: 'Why is the technology boring on purpose?', options: ['Agents know it well, it\'s small, and little of it goes out of date', 'Mara asked for it', 'New things are always bad, and boring ones never have any faults at all'], answer: 0, explain: 'Boring means: many examples, few surprises.' },
    { q: 'What\'s Sam\'s part?', options: ['Decides which features Mara gets and what they cost', 'Pays the bill', 'Reviews your code and asks uncomfortable questions'], answer: 2, explain: 'A second pair of eyes that didn\'t write it.' }
  ],
  project:
  {
    id: 'meet-market-day-p',
    title: 'Ask Mara',
    instructions: `<p>You're meeting Mara tomorrow, for half an hour. Prepare for it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three questions about how it works today', placeholder: '...', rows: 4 }, { label: '2. Three questions about what happens when something goes wrong', placeholder: '...', rows: 4 }, { label: '3. One thing I\'d leave out of the first version, and what I\'d say to Mara about it', placeholder: '...', rows: 4 }, { label: '4. What would I like to take home: a paper, a photo, a number?', placeholder: '...', rows: 4 }],
    checklist: ['At least one question is about the last loaf', 'No question can be answered with only yes or no', 'The thing I\'d leave out has a reason'],
    model: `<p><b>Today:</b> How does an order get to Abel now? What does your list look like on Friday evening? Who writes it?</p>
<p><b>Wrong:</b> What happens if somebody doesn't pick up their bread? What do you do when two people want the last one? What if it rains and the market doesn't open?</p>
<p><b>Leave out:</b> paying online. "Let's see first whether people pre-order at all. Paying at the stall works today."</p>
<p><b>Take home:</b> a photo of last Friday's list, names covered.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
