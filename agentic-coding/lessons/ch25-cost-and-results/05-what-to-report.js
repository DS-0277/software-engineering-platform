window.LESSONS.push({
  id: 'what-to-report',
  title: 'What to report',
  summary: 'Outcomes instead of lines of code.',
  sections: [
    {
      heading: '"87% of our code is written by AI"',
      html: `
<p>That sounds impressive and says nothing. It doesn't say whether the code's needed, whether it's right, or whether anybody's happier because of it. A number like that has only one effect: <b>people optimise it.</b></p>
<div class="tbl"><table><tr><th>Bad measure</th><th>What happens</th><th>Better</th></tr><tr><td>Lines of code</td><td>more lines</td><td>problems solved for customers</td></tr><tr><td>Tokens used</td><td>somebody lets agents run at night</td><td>cost per finished task</td></tr><tr><td>Number of pull requests</td><td>split up and unnecessary ones</td><td>time from the idea to being online</td></tr><tr><td>"Hours saved" (estimated)</td><td>wishful thinking</td><td>measured: Lesson 25.3</td></tr><tr><td>Acceptance rate of suggestions</td><td>clicking yes</td><td>how often something is taken back</td></tr></table></div>
`
    },
    {
      heading: 'Always in pairs',
      html: `
<p>One number alone can be cheated. Two that hold each other in check can't be, as easily: <b>speed and quality.</b></p>
<ul><li>Time from the ticket until it's online <b>and</b> how often something breaks after a release</li><li>Finished tasks <b>and</b> how long a pull request waits</li><li>Costs per task <b>and</b> what the team says ("Do you still understand the code?")</li></ul>
<p>And measure <b>teams, not people.</b> As soon as Ana is compared with Bo, both will stop telling the truth.</p>
`
    },
    {
      heading: 'Three sentences for the management',
      html: `
<p>"In four weeks, we've caught up on 41 tests, and in the process, found two real faults. Reviews now take longer: 26 hours instead of 11. We suggest smaller pull requests, and we'll report again in a month." <b>What was achieved, what it cost, what comes next.</b></p>
`
    }
  ],
  exercises: [
    {
      id: 'what-to-report-1',
      title: 'The report for the first quarter',
      instructions: `<p>Write to Mara and the second market. Two of the numbers don't look good. They belong in it too.</p>`,
      kind: 'doc',
      title: 'Market Day, three months with agents',
facts: '<b>Your notes</b><ul><li>From the wish to being online: 9 days before, 4 now (middle value)</li><li>Taken back after a release: 1 of 20 before, 3 of 31 now</li><li>Costs: $610 for tokens in three months</li><li>Orders per Saturday: from 83 to 190</li><li>Waiting for the first review: from 11 to 26 hours</li><li>84,000 lines of code were written</li></ul>',
parts: [
  { id: 'out', label: 'What it\'s brought', rows: 2, need: [[['190', 'orders'], 'What the customers notice'], [['4 days', '9'], 'Speed, with before and after']] },
  { id: 'cost', label: 'What it\'s cost', rows: 2, need: [[['610'], 'Money'], [['26', 'review', 'wait'], 'And who pays for it with time']] },
  { id: 'bad', label: 'What\'s got worse', rows: 2, need: [[['3 of 31', 'taken back', 'back'], 'Quality']] },
  { id: 'next', label: 'What we\'ll change', rows: 2, need: [[['smaller', 'limit', 'test', 'review'], 'One concrete thing'], [['month', 'january', 'april', 'week', 'quarter', 'by '], 'By when we\'ll look again']] },
  { id: 'line', label: 'What we\'re deliberately not reporting, and why', rows: 1, need: [[['lines'], 'The number that says nothing']] }],
      solution: `out: Orders per Saturday rose from 83 to 190. From a wish until it's online: 4 days instead of 9.
cost: $610 for tokens. And a pull request now waits 26 hours for a review instead of 11.
bad: We had to take back 3 of 31 releases, before it was 1 of 20.
next: Smaller pull requests, and a limit for reviews. We'll look at both numbers again in a month.
line: Lines of code. We wrote many of them, but nobody has any use for that number.`
    }
  ],
  quiz: [
    { q: '"87% of our code comes from AI." What does that say about the benefit?', options: ['Nothing', 'That the team\'s 87% faster', 'That 13% are bad'], answer: 0, explain: 'It\'s an amount, not an outcome.' },
    { q: 'Why report numbers in pairs?', options: ['It looks fuller', 'One holds the other in check, for example speed and quality', 'Two numbers look more serious, and nobody asks any questions then'], answer: 1, explain: 'One alone can be cheated.' },
    { q: 'Whom do you measure?', options: ['Each person, with a table', 'Only the best', 'The team, never the individual people'], answer: 2, explain: 'Otherwise, the numbers will be pretty and wrong.' }
  ],
  project:
  {
    id: 'what-to-report-p',
    title: 'Your three sentences',
    instructions: `<p>Write a report on your last four weeks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was achieved, for whom?', placeholder: '...', rows: 4 }, { label: '2. The pair: one number for speed, one for quality', placeholder: '...', rows: 4 }, { label: '3. What did it cost, money and time?', placeholder: '...', rows: 4 }, { label: '4. What got worse?', placeholder: '...', rows: 4 }, { label: '5. What comes next, and when will you look again?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s no number in it that can be cheated easily without its partner', 'Something that isn\'t good is in it'],
    model: `<p><b>Achieved:</b> the choir can see who has which key. Nobody's asked for two weeks.</p>
<p><b>Pair:</b> 3 days from the wish to online. 1 of 6 changes taken back.</p>
<p><b>Costs:</b> one month of Pro, 11 evenings.</p>
<p><b>Worse:</b> I'm not quite sure how the sending of emails works any more.</p>
<p><b>Next:</b> have it explained to me, and add tests. Again on 1 February.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
