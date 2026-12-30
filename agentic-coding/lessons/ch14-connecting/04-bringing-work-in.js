window.LESSONS.push({
  id: 'bringing-work-in',
  title: 'Issues, designs and errors',
  summary: 'Bringing work items in, and the result back.',
  sections: [
    {
      heading: 'The way there and back',
      html: `
<p>The most useful connections are those that save you typing: the issue gets read by the agent itself, so does the error report, and the design. And at the end, the result goes back: a pull request that names the issue.</p>
<div class="tbl"><table><tr><th>Comes in</th><th>From</th><th>What to watch out for</th></tr><tr><td>Issue</td><td>code host, planning tool</td><td>Can strangers write in it? (13.1)</td></tr><tr><td>Error report</td><td>monitoring</td><td>Often contains data about people</td></tr><tr><td>Design</td><td>Figma and others</td><td>Names of colours and components are more important than pixels</td></tr><tr><td>Decision</td><td>wiki, chat</td><td>Is it still valid?</td></tr></table></div>
`
    },
    {
      heading: 'What makes a good handover point',
      html: `
<ul><li><b>The number everywhere.</b> Branch <code>63-phone-zero</code>, commit "...(#63)", pull request "Closes #63". Then in half a year, the reason can still be found</li><li><b>The agent asks back in the issue,</b> not in a chat that nobody finds again. (And it's best if it only drafts, and you send)</li><li><b>It doesn't close anything.</b> The merge closes the issue. And a merge is your decision</li></ul>
`,
      examples: [
        { caption: 'From the issue to the pull request, with gh', noRun: true, lang: 'console', code: `$ gh issue view 63
  Phone number loses its zero  (from: Bea)
  ... the agent works on the branch 63-phone-zero ...
$ npm run check
  41 passed
$ gh pr create --draft --title "Keep the zero in phone numbers" --body "Closes #63 ..."` }
      ]
    }
  ],
  exercises: [
    {
      id: 'bringing-work-in-1',
      title: 'From the report to a brief',
      instructions: `<p>Report 118 came in from the monitoring. Turn it into a brief for the agent. Careful: not everything in the report belongs in it.</p>`,
      kind: 'doc',
      title: 'Brief for report 118',
facts: '<b>Error report 118</b><pre>TypeError: Cannot read properties of null (reading \'name\')\n  at stallPage (src/pages/stall.js:22)\nSince: Friday, 14:10 (version 2.8)\nHow often: 37 times, 12 people\nAddress: /stall/fish\nPerson: carla.stein@example.com, phone 0170 5550199</pre><p>There\'s no stall "fish" any more since Friday. Old links still lead there.</p>',
parts: [
  { id: 'goal', label: 'Goal', rows: 2, need: [[['stall'], 'What it\'s about'], [['404', 'message', 'sentence', 'friendly', 'not here', 'no longer'], 'What people should see instead']] },
  { id: 'place', label: 'Place and evidence', rows: 2, need: [[['stall.js:22', 'stall.js', 'line 22'], 'The place in the code'], [['/stall/fish', 'null'], 'How it can be made to happen'], [{ not: ['carla', '0170', '@'] }, 'No personal data']] },
  { id: 'proof', label: 'Proof', rows: 2, need: [[['test'], 'A test for it'], [['118'], 'The number, so that it can be found again']] }],
      solution: `goal: Whoever opens a stall that no longer exists sees "This stall isn't here any more" and status 404, not an error.
place: src/pages/stall.js:22 reads the name of null. It can be made to happen with the address /stall/fish.
proof: A test for an unknown stall, first red, then green. The pull request names report 118.`
    }
  ],
  quiz: [
    { q: 'Why does the issue number go into the branch, commit and pull request?', options: ['Because Git asks for it', 'So that the reason for a change can still be found later', 'For the statistics, so that the finished issues can be counted'], answer: 1, explain: '"Why is that there?" is the most frequent question in two years.' },
    { q: 'An error report contains a customer\'s email address. What do you do?', options: ['Leave it out. The place and the steps are enough', 'Give it along, more is better', 'Write to the customer'], answer: 0, explain: 'The bug has nothing to do with the person.' },
    { q: 'Who closes the issue?', options: ['The agent, when it thinks it\'s finished', 'Nobody', 'The merge, that is your decision'], answer: 2, explain: '"Finished" is what has been reviewed and merged.' }
  ],
  project:
  {
    id: 'bringing-work-in-p',
    title: 'Your thread',
    instructions: `<p>Follow one piece of work in your project from the wish to the result.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where does the wish come in? In what form?', placeholder: '...', rows: 4 }, { label: '2. How does the agent get to it?', placeholder: '...', rows: 4 }, { label: '3. Where does the number appear everywhere?', placeholder: '...', rows: 4 }, { label: '4. Where does the thread break today?', placeholder: '...', rows: 4 }, { label: '5. Who closes it, and when?', placeholder: '...', rows: 4 }],
    checklist: ['In half a year, I\'d be able to find the reason for the change', 'No personal data gets into the brief'],
    model: `<p><b>Comes in:</b> Anna's voice messages.</p>
<p><b>Agent:</b> not at all. I write an issue from it, three sentences.</p>
<p><b>Number:</b> since today in the branch and in the commit.</p>
<p><b>Breaks:</b> nobody tells Anna when it's done.</p>
<p><b>Closes:</b> the merge. And I send Anna a picture.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
