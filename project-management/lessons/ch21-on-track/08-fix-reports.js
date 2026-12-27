window.LESSONS.push({
  id: 'fix-reports',
  title: 'Fix-it set: reports that hide trouble',
  summary: 'Five reports, and what they\'d have to say.',
  sections: [
    {
      heading: 'Reading between the lines',
      html: `
<p>None of these reports lies. And yet nobody would know after reading them that something's burning. Your job: read the facts, and write it so that Rosa can act.</p>
<p>Three questions for each:</p>
<ol><li>What will she assume after reading this? Is it true?</li><li>What's missing?</li><li>What should she do now?</li></ol>
`,
      tip: 'If you catch yourself looking for a gentler word, stop. That\'s the place where the report has to become clearer.'
    }
  ],
  exercises: [
    {
      id: 'fix-reports-1',
      title: 'Ticket 1: The watermelon',
      instructions: `<p>The report says: "Green. All good, small delay with the kitchen." Read the facts and rewrite it.</p>`,
      kind: 'doc',
      title: 'Status kitchen, 16 April',
facts: '<b>The facts</b><ul><li>The oven comes on 20 May. The opening is on 14 May.</li><li>A hired oven from 10 May would cost $650 for a month.</li><li>For that, Rosa has to say yes by 21 April.</li></ul>',
parts: [{ id: 'r', label: 'The report, two or three sentences', rows: 4, start: 'Green. All good, small delay with the kitchen.', need: [[['red', 'amber'], 'The right light'], [['20 may'], 'When the oven comes'], [['14 may', 'opening', 'after the opening'], 'What that means'], [['650'], 'What the way out costs'], [['21 april'], 'By when you need an answer'], [{ not: ['all good', 'small delay'] }, 'No fog']] }],
      solution: `r: Red. The oven comes on 20 May, six days after the opening. A hired oven for a month costs $650. Please decide by 21 April.`
    },
    {
      id: 'fix-reports-2',
      title: 'Ticket 2: Busy instead of finished',
      instructions: `<p>"This week we held 6 meetings, coordinated with 3 suppliers and worked intensively on the documents." Write what was finished.</p>`,
      kind: 'doc',
      title: 'Week 15',
facts: '<b>What really happened</b><ul><li>The contract with the kitchen builder is signed.</li><li>The floor has been accepted, without defects.</li><li>The sign is still missing: the printer is waiting for the text from Rosa, since 7 April.</li></ul>',
parts: [{ id: 'd', label: 'Finished', rows: 2, need: [[['contract'], 'The contract'], [['floor'], 'The floor'], [{ not: ['meetings', 'coordinated', 'intensively', 'worked on'] }, 'Results, no activities']] }, { id: 'n', label: 'Needed', rows: 2, need: [[['rosa', 'you', 'your'], 'From whom'], [['text'], 'What exactly'], [['sign', 'printer'], 'What for'], [{ date: true }, 'By when (choose a date)']] }],
      solution: `d: The contract with the kitchen builder is signed. The floor is accepted, without defects.
n: Rosa, please send the text for the sign by 20 April. The printer has been waiting for it since 7 April.`
    },
    {
      id: 'fix-reports-3',
      title: 'Ticket 3: The 90%',
      instructions: `<p>"The app is 90% finished." For five weeks. What do you write instead?</p>`,
      kind: 'doc',
      title: 'Status app',
facts: '<b>You had it shown to you</b><ul><li>9 of 14 stories are finished and live.</li><li>In the last four weeks, 2, 3, 1 and 2 were finished.</li><li>So for the remaining 5: probably two to four weeks.</li></ul>',
parts: [{ id: 'a', label: 'The status in two sentences', rows: 3, start: 'The app is 90% finished.', need: [[['9 of 14', '9 of the 14', 'nine of 14', 'nine of fourteen'], 'What is finished, counted'], [['two to four', '2 to 4', 'three', '3 weeks'], 'The forecast, as a range or a number of weeks'], [['week', 'weeks'], 'In weeks'], [{ not: ['90%', '90 %'] }, 'No felt percentages']] }],
      solution: `a: 9 of 14 stories are finished and live. At the speed of the last four weeks, the other 5 will take two to four weeks.`
    },
    {
      id: 'fix-reports-4',
      title: 'Ticket 4: The hidden overspend',
      instructions: `<p>"Costs: $71,400. Within budget." Budget at this point: $66,000. Total budget: $87,000 plus $3,000 reserve. Say it openly.</p>`,
      kind: 'doc',
      title: 'Costs on 22 April',
facts: '<b>From the earned value table</b><ul><li>Work worth $66,000 has been done and $71,400 has been paid for it.</li><li>If it goes on like this, the whole thing will cost about $94,000.</li><li>That is $4,000 over the $90,000 that Rosa has.</li><li>Leaving out the shelf wall saves $4,300.</li></ul>',
parts: [{ id: 'c', label: 'What Rosa has to know', rows: 4, start: 'Costs: $71,400. Within budget.', need: [[['94,000', '94000', '94k'], 'The forecast for the end'], [['90,000', '90000', '90k', '4,000', '4000'], 'Compared with what is there'], [['shelf', 'shelves'], 'A way out'], [['4,300', '4300'], 'What it brings'], [{ not: ['within budget'] }, 'No reassurance']] }],
      solution: `c: If it goes on like this, the café will cost $94,000. That is $4,000 more than the $90,000 we have. If we leave out the shelf wall, we save $4,300 and stay within it. Do you agree?`
    },
    {
      id: 'fix-reports-5',
      title: 'Ticket 5: Nobody\'s to blame',
      instructions: `<p>"There was a communication problem, as a result of which mistakes were made with the invitations." Write it so that you can learn from it, without putting anybody in the stocks.</p>`,
      kind: 'doc',
      title: 'What happened with the invitations',
facts: '<b>What happened</b><ul><li>400 invitations gave 13 May instead of 14 May.</li><li>The date was taken from an old draft, because there were two files.</li><li>On the same day, a correction was sent to all 400.</li><li>From now on there is only one page with dates. Tess looks after it.</li></ul>',
parts: [{ id: 'w', label: 'What happened?', rows: 2, need: [[['400'], 'How many'], [['13 may'], 'What was wrong'], [{ not: ['communication problem', 'mistakes were made', 'noor'] }, 'No fog and no culprit']] }, { id: 'y', label: 'How could it happen?', rows: 2, need: [[['two files', 'old draft', 'old file', 'two versions', 'old version'], 'The cause in the way of working']] }, { id: 'f', label: 'What did we do, and what is different now?', rows: 2, need: [[['correction', 'corrected'], 'The repair'], [['one page', 'one place', 'single page', 'one list'], 'The change'], [['tess'], 'Who looks after it']] }],
      solution: `w: 400 invitations went out with 13 May instead of 14 May.
y: There were two files with dates, and the text came from the old draft.
f: A correction went to all 400 on the same day. Dates are now on one page only, and Tess looks after it.`
    }
  ],
  quiz: [
    { q: '"Within budget, $71,400 spent." What\'s the essential thing that\'s missing?', options: ['The cents', 'What has been achieved for it, and how it\'ll end', 'The name of the accountant', 'Nothing'], answer: 1, explain: 'Without earned value, a sum spent says nothing.' },
    { q: '"There was a communication problem." What do you write instead?', options: ['Who was to blame', 'What exactly happened, how it could happen, and what\'s different now', 'Nothing at all', '"It won\'t happen again"'], answer: 1, explain: 'Specific about the matter, without a culprit.' },
    { q: '"90% finished", for five weeks. What do you ask for?', options: ['95% by Friday', 'What\'s finished, counted: how many of how many, and shown', 'More detail in the percentage', 'Overtime'], answer: 1, explain: 'Countable instead of felt.' }
  ],
  project:
  {
    id: 'fix-reports-p',
    title: 'A letter to report writers',
    instructions: `<p>Write half a page for a colleague who has to write a status report for the first time.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The three most important rules', placeholder: '...', rows: 4 }, { label: '2. Two phrases that they should never use, and what to write instead', placeholder: '...', rows: 4 }, { label: '3. What do they do if they\'re afraid to write red?', placeholder: '...', rows: 4 }, { label: '4. How do they check in 30 seconds whether it\'s good?', placeholder: '...', rows: 4 }],
    checklist: ['It would\'ve prevented all five tickets', 'It takes away the fear of red', 'It fits onto half a page'],
    model: `<p><b>Rules:</b> (1) What do you need from the reader? That comes first. (2) Results, no activities. (3) Agreed, forecast, last week.</p>
<p><b>Never:</b> "Almost finished": count. "Minor delays": which day instead of which.</p>
<p><b>Afraid of red:</b> Call before you send it. Red means "I need you", not "I've failed". And I'll be sitting next to you the first time.</p>
<p><b>30 seconds:</b> Give it to somebody from another department. If they can say what's wrong and what somebody has to do, send it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
