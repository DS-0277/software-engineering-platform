window.LESSONS.push({
  id: 'github-copilot',
  title: 'GitHub Copilot',
  summary: 'From an issue to a pull request, without opening an editor.',
  sections: [
    {
      heading: 'More than suggestions',
      html: `
<p><b>GitHub Copilot</b> began in 2021 with grey text that finished your line. That still exists. Today, Copilot also has chat, an agent in the editor and in the terminal, and the part we're looking at here: the <b>cloud agent</b>.</p>
<p>You assign it an issue, the way you'd assign it to a colleague. It works on GitHub's computers and comes back with a branch and a pull request.</p>
`
    },
    {
      heading: 'What to know about the cloud agent',
      html: `
<p>Checked in December 2026:</p>
<ul><li>It works on a throwaway machine that GitHub Actions starts. At most <b>59 minutes</b> at a time</li><li>One task, one repository, one branch, one pull request</li><li>It uses up Actions minutes and AI credits of your plan</li><li>It reads instructions from the repository, so everything from Chapter 7 counts here too</li><li>It has to keep to your branch rules: what's protected stays protected</li></ul>
<p>The other tools offer something similar by now. The idea is the same everywhere: <b>the issue is the brief</b>. If only the title is in it, you'll get what the title says.</p>
`
    },
    {
      heading: 'What makes an issue good enough',
      html: `
<p>Compare these two:</p>
<p>"Phone number broken" and "Honey & Jam: phone numbers that start with 0 lose the 0 when saved. Expected: 0170 1234 stays 0170 1234. The form is in <code>src/pages/stall.js</code>. Add a test with this number."</p>
<p>The first one is a note to yourself. The second one is a brief, and Chapter 5 is all about writing such briefs.</p>
`,
      tip: 'The agent\'s pull request isn\'t finished work. It\'s a suggestion by somebody who has never seen your market. Review it like any other, and don\'t let the one who handed out the task be the only one who approves it.'
    }
  ],
  exercises: [
    {
      id: 'github-copilot-1',
      title: 'An issue an agent can work with',
      instructions: `<p>Bea calls: "When I save my phone number, the zero at the front is gone!" You look: she typed 0170 1234, and the page now shows 1701234. The form is in <code>src/pages/stall.js</code>. Write the issue.</p>`,
      kind: 'doc',
      title: 'New issue',
facts: '<b>What you know</b><ul><li>Stall: Honey &amp; Jam. Typed: <b>0170 1234</b>. Shown after saving: <b>1701234</b></li><li>The form is in <code>src/pages/stall.js</code></li><li>Tests: <code>npm test</code></li><li>Nothing else about the form should change</li></ul>',
parts: [
  { id: 'title', label: 'Title', hint: 'What goes wrong, in one line', rows: 1, need: [[{ min: 5, max: 16 }, '5 to 16 words'], [['zero', '0'], 'Names what gets lost'], [['phone', 'number'], 'Says where']] },
  { id: 'how', label: 'What happens, and what should happen?', rows: 4, need: [[['0170'], 'The number that was typed'], [['1701234', '170 1234'], 'What came out of it'], [['should', 'expected', 'must', 'stay', 'keep'], 'What should happen instead']] },
  { id: 'where', label: 'Where?', rows: 1, need: [[['stall.js'], 'The file']] },
  { id: 'done', label: 'Finished when ...', rows: 2, need: [[['test'], 'A test'], [['only', 'nothing else', 'no other', 'not change', 'don\'t change', 'leave'], 'What it should leave alone']] }],
check: ['Somebody who has never met Bea could work with it', 'It says what is seen, not only what I suspect'],
      hint: 'Typed, shown, expected: these three make up most of a good bug report.',
      solution: `title: Stall page: phone numbers lose the zero at the front when saved
how: Bea types 0170 1234 and presses Save. The page then shows 1701234. It should show exactly what was typed: 0170 1234.
where: The form is in src/pages/stall.js.
done: There is a test that saves 0170 1234 and gets 0170 1234 back, and npm test is green. Only the phone number, nothing else in the form changes.`
    }
  ],
  quiz: [
    { q: 'What does Copilot\'s cloud agent work with?', options: ['With your open editor: it takes over the keyboard and types while you\'re watching it do so', 'With an issue, on a throwaway machine at GitHub, and it returns a pull request', 'With pictures only'], answer: 1, explain: 'That\'s why the issue has to be complete.' },
    { q: 'Who has to look at the agent\'s pull request?', options: ['Nobody, it tested itself', 'Only the agent', 'A person who can judge the change'], answer: 2, explain: 'It\'s a suggestion, not finished work.' },
    { q: 'What\'s missing in the issue "Phone number broken"?', options: ['What was typed, what was seen, what is expected, and where', 'An exclamation mark', 'The name of the model, and how many steps it may take for the repair'], answer: 0, explain: 'An agent fills gaps with guesses.' }
  ],
  project:
  {
    id: 'github-copilot-p',
    title: 'Three of your own issues',
    instructions: `<p>Take three things that annoy you about a program or page of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Issue 1: title, typed, seen, expected', placeholder: '...', rows: 4 }, { label: '2. Issue 2', placeholder: '...', rows: 4 }, { label: '3. Issue 3', placeholder: '...', rows: 4 }, { label: '4. Which one would you give to an agent first, and why?', placeholder: '...', rows: 4 }, { label: '5. Which one isn\'t ready yet? What\'s missing?', placeholder: '...', rows: 4 }],
    checklist: ['Every issue has an example with real values', 'The one for the agent can be checked by a machine'],
    model: `<p><b>1:</b> "Sorting by date puts March after November." Seen: Mar, Nov, Apr. Expected: Mar, Apr, Nov.</p>
<p><b>2:</b> "Running club: the page is wider than the phone." Seen on 390 pixels: the table sticks out.</p>
<p><b>3:</b> "The start page is boring."</p>
<p><b>First:</b> number 1. Three dates in, three dates out, that's a test.</p>
<p><b>Not ready:</b> number 3. Nobody can tell when it's finished.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
