window.LESSONS.push({
  id: 'measuring-done',
  title: 'Measuring "done" fairly',
  summary: 'The 90% trap and simple rules.',
  sections: [
    {
      heading: '"Almost finished"',
      html: `
<p>In week 4, the order list is "90% finished". In week 5: 90%. In week 7: 95%. In week 9 it really is finished. This is the <b>90% trap</b>, and everybody has sat in it, also honest people.</p>
<p>What goes wrong? Whoever is asked for a percentage thinks of the time that has passed, or of what has been easy. The unknown is at the end: the tests, the special cases, the permission.</p>
<p>And the whole of earned value hangs on this number. If "% finished" is invented, then so are EV, CPI and the forecast, with two decimal places.</p>
`
    },
    {
      heading: 'Rules instead of feelings',
      html: `
<p>Agree <b>beforehand</b> what counts:</p>
<div class="tbl"><table><tr><th>Rule</th><th>Counts</th><th>Good for</th></tr><tr><td><b>0/100</b></td><td>Nothing until it is really accepted</td><td>Small tasks, up to a week</td></tr><tr><td><b>50/50</b> or 20/80</td><td>Something at the start, the rest at the end</td><td>Tasks over two reports</td></tr><tr><td><b>Milestones</b></td><td>Fixed steps with fixed shares: drawn 20%, built 60%, tested 80%, accepted 100%</td><td>Longer packages</td></tr><tr><td><b>Counted units</b></td><td>14 of 40 metres of fence</td><td>Everything that can be counted</td></tr></table></div>
<p>For work that just goes on (your own project management, for example), the only thing that counts is the time. It's called <i>level of effort</i>, and it should stay small, because it's always "on schedule".</p>
`
    },
    {
      heading: 'Small pieces make it easy',
      html: `
<p>If all packages are smaller than two reports, you need only 0/100. At any moment, only a few are "in progress", and the mistake is small. That's one more reason to cut the work into packages of a few days (Lesson 5.4).</p>
<p>So whenever you catch yourself discussing whether something is 60 or 70% finished, then the package is too large.</p>
`,
      tip: 'Never ask: "How many percent?" Ask: "What can you show me?" and "What is still missing?"'
    }
  ],
  exercises: [
    {
      id: 'measuring-done-1',
      title: 'Which rule?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['0/100', 'Milestones', 'Count'],
      items: [
      { text: 'Clean the windows, one day', bucket: '0/100', why: '' },
      { text: 'Get Ms Lind\'s signature', bucket: '0/100', why: '' },
      { text: 'Build the order list: designed, built, tested, accepted, 12 days', bucket: 'Milestones', why: '' },
      { text: 'Kitchen: planned, delivered, connected, approved', bucket: 'Milestones', why: '' },
      { text: '640 labels are stuck on', bucket: 'Count', why: '' },
      { text: '32 metres of fence', bucket: 'Count', why: '' }
    ]
    },
    {
      id: 'measuring-done-2',
      title: 'Mina says 80%',
      instructions: `<p>"The payment page is 80% done. The only thing missing is the bank's test." The rule says: built 50%, tested 80%, accepted 100%. What do you write in?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '50%, and I ask by when the bank tests.', why: 'No reproach. The test is exactly the part in which it\'s most likely that something comes up.' },
      { text: '65%, in the middle.', why: 'Now you\'ve invented a third number.' },
      { text: '0%, it isn\'t finished.', why: 'That\'s another rule. Agreed is agreed.' },
      { text: '80%, she must know.', why: 'The rule says 80% only after the test.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is the 90% trap?', options: ['90% of all projects are late', 'Work is reported as almost finished for weeks, because the unknown rest is underestimated', 'One should work only 90% of the time', '10% reserve isn\'t enough'], answer: 1, explain: 'It\'s hardly ever a lie. It\'s a feeling that\'s asked for a number.' },
    { q: 'Which rule fits a task of two days?', options: ['Milestones', 'An estimated percentage', '0/100: it counts only when it is accepted', 'Level of effort'], answer: 2, explain: 'The mistake is small, because the task is small.' },
    { q: 'Why does this matter for earned value?', options: ['Because of the taxes', 'Because EV is calculated from it, and so are all indexes and forecasts', 'Because PV depends on it', 'It doesn\'t matter'], answer: 1, explain: 'Nonsense in, nonsense out, only with decimals.' }
  ],
  project:
  {
    id: 'measuring-done-p',
    title: 'Your rules',
    instructions: `<p>For five tasks of a project of yours:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Task, size in days, and which rule fits', placeholder: '...', rows: 4 }, { label: '2. For the milestone tasks: the steps with their shares', placeholder: '...', rows: 4 }, { label: '3. How would you have answered the question "How far are you?" without a rule?', placeholder: '...', rows: 4 }, { label: '4. Who checks that a step has been reached?', placeholder: '...', rows: 4 }],
    checklist: ['The rules are agreed before the work begins', 'Tasks up to a week are 0/100', 'The last step is acceptance by somebody else'],
    model: `<p><b>1. Tidy the cellar,</b> 1 day: 0/100. <b>2. Paint the fence,</b> 32 m: count metres. <b>3. Tax return,</b> 6 days spread over a month: papers sorted 30%, entered 70%, checked by Noor 90%, sent 100%. <b>4. Shelf,</b> 2 days: 0/100. <b>5. Learn a piece on the piano:</b> milestones: first page slowly 25%, both pages slowly 60%, at full speed 85%, played to somebody 100%.</p>
<p><b>Without a rule</b> I'd have said "almost finished" about the tax return. By the rule it's at 30%.</p>
<p><b>Checking:</b> Noor. For the piano, my grandmother.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
