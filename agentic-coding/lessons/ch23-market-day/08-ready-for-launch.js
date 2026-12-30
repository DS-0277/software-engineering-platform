window.LESSONS.push({
  id: 'ready-for-launch',
  title: 'Ready for launch?',
  summary: 'A checklist that an agent and you go through together.',
  sections: [
    {
      heading: 'The Thursday before',
      html: `
<p>On Saturday, 200 people will come. What do you check, and what does the agent check?</p>
<div class="tbl"><table><tr><th>The agent checks</th><th>You check</th></tr><tr><td>all tests, on the live server as well</td><td>an order of your own, on your own phone</td></tr><tr><td>every page at three widths, all states</td><td>whether Mara understands the list</td></tr><tr><td>packages with known holes, secrets in Git</td><td>whether the backup can be restored</td></tr><tr><td>200 orders within ten minutes</td><td>whom Bea calls if it doesn't work</td></tr><tr><td>all links, all pictures with a text</td><td>what's in the privacy notice</td></tr></table></div>
<p>An agent is very good at checklists: thorough, never bored. But give it the list. And ask for <b>proof per line,</b> not ticks: "For each point: what did you do, and what did you see?"</p>
`
    },
    {
      heading: 'The three that get forgotten',
      html: `
<ol><li><b>The way back.</b> One command, and the version from yesterday is online. Tried once!</li><li><b>Someone notices.</b> A message when errors pile up, or when there hasn't been an order on a Friday by noon</li><li><b>The way without a computer.</b> Mara prints the lists on Friday evening. If the server's down on Saturday, the market still takes place</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'ready-for-launch-1',
      title: 'The last three days',
      instructions: `<p>It's Wednesday evening. Nine points are open, and you'll manage about nine points of effort until Friday noon. What has to be done before the launch, and what can wait? Put what's necessary into "Before Saturday", and leave the rest in the backlog.</p>`,
      kind: 'board',
      cards: `L-1 | Try out the way back to the old version once | task | 1 | Backlog | | text=One command
L-2 | Restore the backup, as a test | task | 1 | Backlog | | text=Never done so far
L-3 | Dark colours for the evening | story | 3 | Backlog | | text=Ben has asked for them
L-4 | A message if errors pile up | task | 2 | Backlog | | text=To your phone
L-5 | Print the lists on Friday evening | task | 1 | Backlog | | text=If the server is down
L-6 | Statistics for Mara | story | 5 | Backlog | | text=Charts per stall
L-7 | Access: a second stall tries to see foreign orders | task | 2 | Backlog | | text=Abuse test on the live server
L-8 | One real order from start to finish, with Bea's phone | task | 1 | Backlog | | text=And collect it
L-9 | Animation when ordering | story | 2 | Backlog | | text=Confetti!`,
      columns: 'Before Saturday:6 | Done', can: ['move', 'order'], view: 'board',
      goals: [
      { t: 'The way back, the backup and the printed lists are planned', f: function (s, h) { return (['L-1', 'L-2', 'L-5'].every(x => h.in('Before Saturday').includes(x))); } },
      { t: 'The access test, the message and a real order as well', f: function (s, h) { return (['L-4', 'L-7', 'L-8'].every(x => h.in('Before Saturday').includes(x))); } },
      { t: 'Nothing else: not more than nine points', f: function (s, h) { return (h.points('Before Saturday') <= 9 && h.in('Before Saturday').length === 6); } }
    ],
      done: 'Eight points. And the confetti will be just as nice in two weeks.',
      hint: 'What hurts on Saturday if it\'s missing? Confetti doesn\'t.',
      solution: `move L-1 to Before Saturday
move L-2 to Before Saturday
move L-4 to Before Saturday
move L-5 to Before Saturday
move L-7 to Before Saturday
move L-8 to Before Saturday`
    }
  ],
  quiz: [
    { q: 'What do you ask for with a checklist by the agent?', options: ['Green ticks, and a sentence that everything\'s finished', 'For each point: what was done, and what was seen', 'A summary'], answer: 1, explain: 'A tick is a claim.' },
    { q: 'Which three points are most often forgotten?', options: ['The way back, somebody noticing, and the way without a computer', 'The colours, the fonts and the animations on the very first page', 'Logo, name, address'], answer: 0, explain: 'You only miss them when it\'s too late.' },
    { q: '"The backup runs every night." Is that enough?', options: ['Yes', 'Yes, as long as the disk still has enough room', 'No. It counts once it\'s been restored'], answer: 2, explain: 'Otherwise, it\'s a hope.' }
  ],
  project:
  {
    id: 'ready-for-launch-p',
    title: 'Your launch list',
    instructions: `<p>Write the list for your project, and go through it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What the agent checks, with proof per line', placeholder: '...', rows: 4 }, { label: '2. What you check yourself', placeholder: '...', rows: 4 }, { label: '3. The way back: command, tried out on ...', placeholder: '...', rows: 4 }, { label: '4. How do you find out that something\'s wrong?', placeholder: '...', rows: 4 }, { label: '5. What works without a computer?', placeholder: '...', rows: 4 }],
    checklist: ['Every tick has a proof', 'The way back has been tried out'],
    model: `<p><b>Agent:</b> links, widths, tests against the live page, secrets in Git. (Found one! An old email password.)</p>
<p><b>Me:</b> pass on a real key.</p>
<p><b>Way back:</b> <code>./deploy 1.0</code>, tried yesterday, 40 seconds.</p>
<p><b>Find out:</b> a message if the page doesn't answer.</p>
<p><b>Without:</b> the caretaker keeps the paper list for two more weeks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
