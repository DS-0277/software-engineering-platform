window.LESSONS.push({
  id: 'reporting-a-bug',
  title: 'Reporting a bug',
  summary: 'Steps, expected, seen, evidence.',
  sections: [
    {
      heading: '"It doesn\'t work"',
      html: `
<p>Four words, and the agent begins to guess. It looks for the most common cause of such mistakes, finds something that could be it, and repairs that. Perhaps it was even broken. But it wasn't <i>your</i> bug.</p>
<p>A useful report has four parts:</p>
<ol><li><b>Steps:</b> how can anyone make it happen? As few as possible</li><li><b>Expected:</b> what should have happened?</li><li><b>Seen:</b> what happened instead? Word for word, not in your words</li><li><b>Evidence:</b> the message, the log line, the exact input</li></ol>
`
    },
    {
      heading: 'The most important sentence',
      html: `
<p>"<b>First, make it happen yourself, and show me.</b>" An agent that has seen the bug can also see that it's gone. Without that, it repairs on suspicion, and says "should work now".</p>
<p>And right after it: "Write a test that fails because of it. Then repair it." That's how the bug gets caught for good.</p>
`,
      tip: 'You may write down your guess about the cause, but as a guess: "I suspect the phone number is stored as a number. Check that first." Otherwise the agent looks for proof of your idea instead of the cause.'
    }
  ],
  exercises: [
    {
      id: 'reporting-a-bug-1',
      title: 'Bea\'s zero',
      instructions: `<p>Bea rings up: "The app has eaten my number again! I typed it in properly, and it's just wrong. On my old phone. The others don't have that. It's always been like this." You ask, and find out more. Write the report.</p>`,
      kind: 'doc',
      title: 'Bug report',
facts: '<b>What you found out on the phone</b><ul><li>Page "My stall", field Phone</li><li>Typed in: <code>0170 5550133</code></li><li>After saving, the page shows: <code>1705550133</code></li><li>It happens on every phone if you type a zero in front</li><li>In the log: <code>stall saved {"phone":1705550133}</code>, without quotation marks</li></ul>',
parts: [
  { id: 'steps', label: 'Steps', hint: 'So that anybody can repeat it', rows: 3, need: [[['my stall', 'page', 'open'], 'Where you begin'], [['0170'], 'What exactly is typed in'], [['save', 'saving'], 'What you do then']] },
  { id: 'want', label: 'Expected', rows: 2, need: [[['0170'], 'The number as it was typed in']] },
  { id: 'got', label: 'Seen', rows: 2, need: [[['1705550133'], 'The number as it\'s shown, exactly']] },
  { id: 'proof', label: 'Evidence', rows: 2, need: [[['log', 'phone":', 'quotation', 'number'], 'The line from the log, or what\'s odd about it'], [['every', 'all', 'any phone', 'not only', 'not the old'], 'On which devices it happens']] },
  { id: 'ask', label: 'What the agent should do', rows: 2, need: [[['test', 'reproduce', 'make it happen'], 'First show it, with a test'], [['then', 'after', 'before'], 'In which order']] }],
check: ['There\'s no guess about the cause in the steps', 'Somebody who has never seen the app could repeat it'],
      solution: `steps: Open the page "My stall". Type 0170 5550133 into the field Phone. Press Save.
want: The page shows 0170 5550133, just as it was typed in.
got: It shows 1705550133. The zero in front is missing.
proof: The log says stall saved {"phone":1705550133}, a number without quotation marks. It happens on every phone, not only on Bea's.
ask: First make it happen, with a test that fails. Then repair it, and show that the test is green.`
    }
  ],
  quiz: [
    { q: 'What\'s the first thing the agent should do with a bug?', options: ['Repair the most suspicious place, and see whether the message is gone', 'Make it happen itself, ideally with a test that fails', 'Apologise'], answer: 1, explain: 'Only those who\'ve seen it can see that it\'s gone.' },
    { q: '"It says something about an error." What\'s better?', options: ['The message, word for word', '"It\'s a serious error"', 'A longer description in your own words'], answer: 0, explain: 'In the exact words there\'s often the file and the line.' },
    { q: 'How do you bring in your suspicion?', options: ['Not at all', 'As a fact, to save time', 'As a suspicion that should be checked first'], answer: 2, explain: 'Otherwise the agent looks for proof of your idea.' }
  ],
  project:
  {
    id: 'reporting-a-bug-p',
    title: 'A report that\'s worth having',
    instructions: `<p>Find a real fault in an app that you use, and report it. (If you like, send it to the makers.)</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Steps, as few as possible', placeholder: '...', rows: 4 }, { label: '2. Expected', placeholder: '...', rows: 4 }, { label: '3. Seen, word for word', placeholder: '...', rows: 4 }, { label: '4. Evidence', placeholder: '...', rows: 4 }, { label: '5. What did I leave out when shortening the steps? Was it needed after all?', placeholder: '...', rows: 4 }],
    checklist: ['I followed my own steps once more, and it happened again', 'Guesses are marked as guesses'],
    model: `<p><b>Steps:</b> open the calendar app. New appointment on 31 March. Repeat: monthly.</p>
<p><b>Expected:</b> 30 April, or a question.</p>
<p><b>Seen:</b> the appointment is simply missing in April.</p>
<p><b>Evidence:</b> screenshot of April and May. Version 14.2.</p>
<p><b>Left out:</b> at first I thought it had to be in the evening. It isn't.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
