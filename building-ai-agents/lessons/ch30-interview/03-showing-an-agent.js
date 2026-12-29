window.LESSONS.push({
  id: 'showing-an-agent',
  title: 'Showing your work',
  summary: 'A portfolio with tests and honest limits.',
  sections: [
    {
      heading: '"Try it out!" isn\'t enough',
      html: `
<p>Anybody can have an agent up in an evening. What's rare is one where somebody can say <b>how good</b> it is and <b>where it stops</b>. That's what your page has to show, in two minutes:</p>
<ol><li><b>What it does, for whom, since when.</b> One sentence, one real person</li><li><b>One whole run</b> to click through, with tools and results. A good one, and one that went wrong</li><li><b>The numbers</b>: how many tasks, how many trials, how many passed. And how it was measured</li><li><b>The locks</b>: what it can never do, and the test that shows it</li><li><b>What it can't do.</b> Three lines</li><li><b>What a job costs</b></li></ol>
`
    },
    {
      heading: 'Honest numbers',
      html: `
<div class="tbl"><table><tr><th>Instead of</th><th>Better</th></tr><tr><td>"95% accuracy"</td><td>"19 of 20 tasks, three trials each, on 12 January. The one that fails: handwritten numbers"</td></tr><tr><td>"Safe against attacks"</td><td>"40 attack mails, 0 with damage. It fell for 3 of them, the lock held"</td></tr><tr><td>"Saves hours"</td><td>"Karin timed four mornings: 60 minutes before, 10 after"</td></tr><tr><td>"Built with cutting-edge AI"</td><td>"Python, 380 lines, no framework. Reasons in decision 2"</td></tr></table></div>
<p>A small, exact number is more believable than a large, round one. And a <b>limit</b> you name yourself never gets held against you.</p>
`,
      examples: [
        { caption: 'A number that\'s worth something', code: `from math import sqrt

def range_of(passed, trials):
    # Wilson interval: roughly where the true share lies, with 95% confidence
    z, p = 1.96, passed / trials
    middle = (p + z * z / (2 * trials)) / (1 + z * z / trials)
    half = z * sqrt(p * (1 - p) / trials + z * z / (4 * trials * trials)) / (1 + z * z / trials)
    return f"{passed} of {trials}: somewhere between {100 * (middle - half):.0f}% and {100 * (middle + half):.0f}%"

for pair in ((9, 10), (45, 50), (180, 200)):
    print(range_of(*pair))` }
      ],
      tip: 'No real data on the page. Neither in the example run, nor in the pictures, nor in the history of the code. Make up customers, as in our workshop.'
    }
  ],
  exercises: [
    {
      id: 'showing-an-agent-1',
      title: 'What do you show?',
      instructions: `<p>You have three agents: a chatbot from a template (one evening), an agent with 12 tools that nobody uses, and the photo reader for Karin's allotment club with four tools.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Only the photo reader, with its numbers and its worst mistake', why: 'One person, one job, one measured result. You can talk about that for an hour.' },
      { text: 'The one with 12 tools, it\'s the largest', why: 'The first question is "Who uses it?", and the answer is silence.' },
      { text: 'All three, side by side', why: 'The two others make the good one look smaller.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What makes a number believable?', options: ['That it\'s high', 'Two digits after the decimal point, because they show how exactly you measured', 'How many tasks, how many trials, when, and what fails'], answer: 2, explain: 'With that, somebody could repeat it.' },
    { q: 'Why show a run that went wrong?', options: ['It shows that you look, and what you\'ve learned from it', 'To make people feel sorry', 'Because all of the runs have to be shown, the good ones as well as the bad ones'], answer: 0, explain: 'Whoever shows only successes hasn\'t looked, or doesn\'t say.' },
    { q: '9 of 10 trials worked. What may you say?', options: ['"90% reliable"', '"9 of 10", and that the true share could be anywhere between about 60% and 98%', '"Works practically always"'], answer: 1, explain: 'With ten trials, you know very little.' }
  ],
  project:
  {
    id: 'showing-an-agent-p',
    title: 'Your page',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. One sentence: what, for whom, since when', placeholder: '...', rows: 4 }, { label: '2. The run that you show, and the one that went wrong', placeholder: '...', rows: 4 }, { label: '3. The numbers, and how they were measured', placeholder: '...', rows: 4 }, { label: '4. What it can never do, and how you know', placeholder: '...', rows: 4 }, { label: '5. Three things it can\'t do', placeholder: '...', rows: 4 }, { label: '6. Three decisions, each with its price', placeholder: '...', rows: 4 }],
    checklist: ['A stranger has read it and could say after two minutes what it does and where it stops', 'There\'s no real data in it', '"Cutting-edge", "seamless" and "fully autonomous" aren\'t in it'],
    model: `<p><b>1:</b> Reads the water meters of the allotment club from photos. For Karin, since 1 March.</p>
<p><b>2:</b> Plot 12, normal. Plot 40: a blurred photo, it asked Karin, and Karin asked for a new one.</p>
<p><b>3:</b> 12 tasks, five trials each, 58 of 60. Compared with my own reading. Two failures: a wasp on the glass.</p>
<p><b>4:</b> Send an invoice, change a member's data. It doesn't have a tool for either, and a test makes sure of it.</p>
<p><b>5:</b> No old meters with hands. No photos by night. Only this club.</p>
<p><b>6:</b> No framework: 380 lines, but the save points are my own. A middle-sized model instead of the small one: 3 cents instead of 0.4, but 58 instead of 41 of 60. Asks when in doubt: Karin has to answer about 1 in 15 photos.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
