window.LESSONS.push({
  id: 'first-small-project',
  title: 'Your first small project',
  summary: 'One day, one plant sale, four people: plan it, run it, and see what your decisions do.',
  sections: [
    {
      heading: 'The plant sale',
      html: `
<p>Before Rosa gives you the café, you get something small. In the greenhouse stand 200 plants that have to go before the new delivery comes. Rosa says: "Do a sale in the yard on Saturday, 6 March. You have $300 and two helpers. <b>I want the greenhouse empty, and I want people to go home happy.</b>"</p>
<p>Look how much is in these three sentences: a goal, a date, a budget, two people and two measures of success. Most real tasks arrive with less. What is missing? You could ask:</p>
<ul><li>Empty at any price? Or is there a lowest price per plant?</li><li>What happens if it rains?</li><li>Who says yes if you need more than $300?</li></ul>
`
    },
    {
      heading: 'A plan that fits on one page',
      html: `
<p>For a project of one week you don't need software. Five lines are enough:</p>
<div class="tbl"><table><tr><th>Work</th><th>Who</th><th>By</th><th>Waits for</th></tr><tr><td>Agree on prices with Omar</td><td>You</td><td>Mon</td><td></td></tr><tr><td>Print signs, post the news online</td><td>Milo</td><td>Wed</td><td>Prices</td></tr><tr><td>Borrow tables from the school</td><td>Ida</td><td>Thu</td><td></td></tr><tr><td>Carry the plants out, label them</td><td>All</td><td>Sat 8:00</td><td>Tables, signs</td></tr><tr><td>Sell</td><td>All</td><td>Sat 10:00</td><td></td></tr></table></div>
<p>The column "waits for" is the most valuable one. It shows that the signs can't be printed before the prices are clear. If Omar has no time on Monday, the Wednesday is in danger too. That is the seed of everything in Chapter 7.</p>
`
    },
    {
      heading: 'Then real life begins',
      html: `
<p>A plan is a comparison: without it you wouldn't notice that something is off. When it is, you have the same three moves as in any large project: do something about it, change the plan, or accept it. All three are fine. Not noticing isn't.</p>
<p>In the exercise below you run the sale yourself. You will not have all the information, and one decision may come back to you two days later. <b>There is more than one good way through.</b> Play it several times and watch the numbers.</p>
`,
      tip: 'After every project, even after one day, write down one thing that you would do again and one that you wouldn\'t.'
    }
  ],
  exercises: [
    {
      id: 'first-small-project-1',
      title: 'Run the plant sale',
      instructions: `<p>You have $300, six days and two helpers, Milo and Ida. Reach the evening of the sale with <b>at least 170 plants sold</b> and <b>happy people</b> (70 or more), and without spending more than you have.</p>`,
      kind: 'sim',
      meters: { sold: ['Plants sold', 0, '', 0, 200], happy: ['Happy people', 60], money: ['Money left', 300, '', -100, 300, '$'] },
scenes: {
  mon: { t: 'Monday', p: 'Omar knows what the plants cost and has ten minutes. You need prices for the signs. What do you ask?', who: '', c: [
    { a: 'Ask for the lowest price per plant that is still all right, and agree on three price groups.', e: 'happy+5', f: 'prices', r: '"$2, $4 and $6," says Omar. "But the olive trees not below $20." Good that you asked.' },
    { a: 'Don\'t bother Omar. You will think of something.', e: '', r: 'You guess: everything costs $5. It saves you ten minutes.', later: [4, 'happy-15 sold-20', 'Omar sees an olive tree for $5 and takes ten of them back inside. People have already queued for them.'] } ] },
  tue: { t: 'Tuesday', p: 'Milo asks: "How do people find out about the sale?" You can spend money on it.', c: [
    { a: 'Posters at the school and the bakery, and a post online. It costs $60.', e: 'money-60', f: 'news', r: 'Milo makes a poster with a big date on it. The bakery puts it in the window.' },
    { a: 'An advertisement in the newspaper for $220.', e: 'money-220', f: 'news', r: 'It looks great. It also eats most of your money.' },
    { a: 'A sign at the gate will do.', e: '', r: 'It is free. It is also read only by those who come anyway.' } ] },
  thu: { t: 'Thursday', p: 'The weather report says 40% rain on Saturday. The school lends you tables, but no tents.', c: [
    { a: 'Rent two tents for $90, to be safe.', e: 'money-90', f: 'dry', r: 'If the budget allows it, this is a good night\'s sleep.' },
    { a: 'Clear the front half of the greenhouse, so that the sale can move inside. It costs an afternoon.', e: 'happy-5', f: 'dry', r: 'Ida groans, but by five o\'clock there is space for six tables.' },
    { a: '40% is less than half. It will be fine.', e: '', r: 'You save money and time today.', later: [1, 'sold-50 happy-20', 'At eleven the rain comes. The signs run, and people run too.'] } ] },
  sat: { t: 'Saturday, 8:00', p: 'Everybody is carrying plants. Ida says: "At ten we open. Who does what?" ', c: [
    { a: 'You split it: Ida sells, Milo helps people carry, you walk around and look for queues.', e: 'happy+20 sold+70', f: 'split', r: 'It feels strange not to sell yourself. But you are the only one who notices the queue at the olive trees.' },
    { a: 'Everybody does what is needed.', e: 'happy-5 sold+50', r: 'All three of you sell. Nobody carries, and nobody sees that the signs are missing on two tables.' } ] },
  noon: { t: 'Saturday, 13:00', p: 'Half of the plants are still there. Two hours are left.', c: [
    { a: 'Bring the news to where people are: Milo takes a trolley with 20 plants to the bakery.', if: 'split', e: 'sold+60 happy+5', r: 'Because Milo isn\'t bound to the till, this works. People follow the trolley back.' },
    { a: 'From now on, two for the price of one, within Omar\'s limits.', if: 'prices', e: 'sold+60 happy+10', r: 'You know how low you may go, so you can decide on the spot.' },
    { a: 'Everything for $1!', e: 'sold+60 happy-20', r: 'The yard gets empty. The people who paid $6 in the morning are not amused, and neither is Omar.' },
    { a: 'Wait. Somebody will come.', e: 'sold+20', r: 'A few do.' } ] },
  last: { t: 'Saturday, 15:00', p: 'The sale closes. Some plants are left, and everyone is tired. What is the last thing you do?', c: [
    { a: 'Give the rest to the school as a thank-you for the tables, and write down three things you learned.', e: 'sold+50 happy+10', if: 'news', r: 'They know about the sale from the poster and come with two cars.' },
    { a: 'Offer the rest to people passing by, then clean up together.', e: 'sold+30 happy+5', r: 'Another half hour, and it is done.' },
    { a: 'Go home. It was a long day.', e: 'happy-10', r: 'On Monday, somebody else has to clean the yard.' } ] },
  end: { t: 'Evening' }
},
ends: [
  [function (m) { return m.sold >= 170 && m.happy >= 70 && m.money >= 0; }, 'good', 'The greenhouse is empty, and people are smiling', 'Rosa looks at the yard and says: "Good. Then let\'s talk about the café." Look back: which decision made another one possible later?'],
  [function (m) { return m.sold >= 130; }, 'mixed', 'Nearly', 'Most plants are gone, but something suffered: the mood, the money, or the last thirty plants. Go back to the moment that cost you the most.'],
  [function () { return true; }, 'bad', 'A long day with many plants left', 'It isn\'t bad luck alone. At least one of your decisions came back later. Which one?']
],
      goals: [
      { t: 'Sell at least 170 plants', f: function (s, h) { return (h.over && h.m.sold >= 170); } },
      { t: 'People are happy (70 or more)', f: function (s, h) { return (h.over && h.m.happy >= 70); } },
      { t: 'You didn\'t spend more than you had', f: function (s, h) { return (h.over && h.m.money >= 0); } }
    ],
      done: 'You asked early, prepared for the rain and shared out the work. Those three habits carry a café too.',
      hint: 'Ask before you guess, prepare for the rain, and give each person one clear job.',
      solution: `1
1
2
1
1
1`
    },
    {
      id: 'first-small-project-2',
      title: 'The sale gets a date',
      instructions: `<p>Rosa asks on Monday, 1 March: "Can it be ready by <b>Friday, 5 March</b>?" Use the planner. The sale itself is on Saturday, so everything has to be finished on Friday evening.</p>
<p>Two things are wrong in the plan. The signs don't wait for the prices, although they can't be printed without them. And labelling was forgotten.</p>`,
      kind: 'plan',
      plan: `start 2027-03-01
deadline 2027-03-05
A | Agree on prices | 1
B | Print signs, post the news | 2
C | Borrow tables | 3
D | Set up the yard | 1 | B, C`,
      can: ['days', 'links', 'add'], show: ['gantt', 'net'],
      goals: [
      { t: 'The signs (B) wait for the prices (A)', f: function (s, h) { return (h.links('B') === 'A'); } },
      { t: 'There is a new task E, "Label the plants", 1 day, that waits for the prices', f: function (s, h) { return (h.has('E') && h.links('E') === 'A' && h.t('E').d === 1 && /label/i.test(h.task('E').name)); } },
      { t: 'Everything is ready by Friday, 5 March', f: function (s, h) { return (s.R.spare >= 0); }, keep: true }
    ],
      ask: [
      { q: 'How many days may borrowing the tables (C) be late, without moving the end?', options: [['One day', 'Setting up starts as soon as C is finished. Try it: write 4 days for C.'], ['None at all', 'C takes three days and so do A and B together. Both ways are critical.'], ['Two days', 'The yard can\'t be set up without tables.']], answer: 1 }
    ],
      hint: 'In the column "Waits for" of B you write <code>A</code>. With <b>+ Task</b> you get a new line.',
      solution: `links B = A
add E | Label the plants | 1 | A`
    }
  ],
  quiz: [
    { q: 'Which column of a small plan is the most valuable?', options: ['The colour', 'What each piece of work waits for', 'The time of day', 'The cost'], answer: 1, explain: 'It shows how a delay travels through the plan.' },
    { q: 'You notice on Wednesday that the signs are late. What are your three moves?', options: ['Shout, wait, or give up', 'Do something about it, change the plan, or accept it', 'Write a report, call a meeting, find somebody to blame', 'Work at night, every time'], answer: 1, explain: 'Accepting it can be right as well, as long as you decide it and don\'t just miss it.' },
    { q: '"I want the greenhouse empty, and I want people to go home happy." What is this?', options: ['A plan', 'A list of tasks', 'A goal with two measures of success', 'A budget'], answer: 2, explain: 'From it you can tell on Saturday evening whether the project has worked.' }
  ],
  project:
  {
    id: 'first-small-project-p',
    title: 'What did you learn from the sale?',
    instructions: `<p>A project ends with learning. Look back at your first run of the plant sale, not at the best one.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was the goal, in Rosa\'s words?', placeholder: '...', rows: 4 }, { label: '2. Which decision helped you most, and why?', placeholder: '...', rows: 4 }, { label: '3. Which one came back to you later? What did you not know then?', placeholder: '...', rows: 4 }, { label: '4. What will you do differently in the café project? One habit is enough', placeholder: '...', rows: 4 }],
    checklist: ['I described a decision, not bad luck', 'I know what I could have asked beforehand', 'My new habit is something I can do next week', 'I would show this to Rosa'],
    model: `<p><b>Goal:</b> An empty greenhouse, and people who go home happy.</p>
<p><b>Helped most:</b> Giving each person one job. I had time to look around, and so I saw the queue.</p>
<p><b>Came back:</b> I didn't ask Omar for the prices. I thought that it would look unprepared. On Saturday he took ten olive trees back, in front of the customers.</p>
<p><b>New habit:</b> Before I decide something that belongs to somebody else's work, I ask for ten minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
