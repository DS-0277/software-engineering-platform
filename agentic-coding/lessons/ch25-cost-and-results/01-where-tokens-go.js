window.LESSONS.push({
  id: 'where-tokens-go',
  title: 'Where tokens go',
  summary: 'Long sessions, helpers, large outputs.',
  sections: [
    {
      heading: 'A bill with a surprise',
      html: `
<p>Bo's session on Tuesday: 80 steps, $6.40. "But I only wrote ten sentences!" That's right. Your sentences cost practically nothing. What costs is that <b>with every step, the whole desk is read again</b> (Lesson 6.3).</p>
<p>Where the tokens go, in a typical long session:</p>
<div class="tbl"><table><tr><th>What</th><th>Share, roughly</th></tr><tr><td>Reading everything again, from the cache</td><td>the largest number by far, but cheap per piece</td></tr><tr><td>New things to read: files, output from the terminal</td><td>a lot, at the full price</td></tr><tr><td>What the model writes and thinks</td><td>few, but the most expensive ones</td></tr><tr><td>Your own sentences</td><td>hardly anything</td></tr></table></div>
`
    },
    {
      heading: 'The four big ones',
      html: `
<ol><li><b>Long sessions.</b> Step 80 carries the 79 before it. Twice as long costs nearly <b>four times</b> as much</li><li><b>Loud tools.</b> 3,000 lines of test output, of which two matter. And they stay on the desk until the end</li><li><b>Helpers and teams.</b> Each one reads up on everything itself. Agent teams use around seven times as many tokens</li><li><b>The cache has cooled down.</b> After a long break, everything's read once at the full price. That's normal, only don't be surprised</li></ol>
`
    },
    {
      heading: 'Looking',
      html: `
<ul><li><b>Claude Code:</b> <code>/usage</code> for the session and your limits, <code>/context</code> for what's on the desk</li><li><b>Codex:</b> <code>/status</code></li><li><b>Grok Build:</b> in the account under usage</li><li>Teams: the provider's dashboard, by person or project</li></ul>
<p>With a fixed monthly plan, you don't pay per token, but there are limits per five hours and per week. The same things use them up.</p>
`
    }
  ],
  exercises: [
    {
      id: 'where-tokens-go-1',
      title: 'Bo\'s bill',
      instructions: `<p>80 steps. On average, 100k are on the desk, and they're read again at each step. 400k are read anew, 60k are written. Prices per million: from the cache $0.20, new $4, written $20.</p>`,
      kind: 'sheet',
      sheet: `Item | k tokens | $ per million | Costs in $
Read again: 80 steps x 100k | . | 0.2 | .
Read anew | 400 | 4 | .
Written | 60 | 20 | .
Total | . | . | .
Costs with half the desk (50k) | . | . | .
!width A 280
!format D2:D6 $0.00`,
      goals: [
      { t: 'The tokens that are read again are right', f: function (s, h) { return (h.near(h.v('B2'), 8000)); } },
      { t: 'The total is right', f: function (s, h) { return (h.near(h.v('D5'), 4.4)); } },
      { t: 'With half the desk, everything else staying the same', f: function (s, h) { return (h.near(h.v('D6'), 3.6)); } }
    ],
      done: '8 million tokens read again and yet only $1.60. The 60k written cost nearly as much as that.',
      hint: '<code>B2</code> is <code>=80*100</code>. Costs: <code>=B2*C2/1000</code>. For the last row: only the first item is halved.',
      solution: `B2: =80*100
D2: =B2*C2/1000
D3: =B3*C3/1000
D4: =B4*C4/1000
D5: =D2+D3+D4
D6: =D2/2+D3+D4`
    }
  ],
  quiz: [
    { q: 'Why does a session that\'s twice as long cost nearly four times as much?', options: ['Twice as many steps, and each one reads a desk that\'s twice as full', 'The model gets tired and needs more tokens for the same work after an hour or so', 'Because of the taxes'], answer: 0, explain: 'Length times fullness.' },
    { q: 'What makes up the smallest part of the bill?', options: ['Files read', 'What the model writes', 'Your own sentences'], answer: 2, explain: 'So: never save on the brief.' },
    { q: 'What do output lines of a loud test run cost?', options: ['The full price once. After that, they\'re in the memory of the tool and cost nothing more', 'At first the full price, and then a little more with every following step', 'Nothing'], answer: 1, explain: 'They stay on the desk.' }
  ],
  project:
  {
    id: 'where-tokens-go-p',
    title: 'Your last long session',
    instructions: `<p>Open the usage of your longest session this week.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many steps, how much money (or percent of the limit)?', placeholder: '...', rows: 4 }, { label: '2. What was on the desk at the end? The three biggest things', placeholder: '...', rows: 4 }, { label: '3. Which of them was no longer needed? Since when?', placeholder: '...', rows: 4 }, { label: '4. Which tool was the loudest?', placeholder: '...', rows: 4 }, { label: '5. Where should the session have been cut?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really looked and not guessed'],
    model: `<p><b>Session:</b> 64 steps, 31% of the five-hour limit.</p>
<p><b>On the desk:</b> output of the tests (38k!), a file with city names (22k), my instructions (3k).</p>
<p><b>Not needed:</b> the city names, since step 5.</p>
<p><b>Loudest:</b> npm test, with one line for each of 412 tests.</p>
<p><b>Cut:</b> after the first commit, at step 30.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
