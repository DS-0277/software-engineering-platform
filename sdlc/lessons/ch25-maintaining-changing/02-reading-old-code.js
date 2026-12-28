window.LESSONS.push({
  id: 'reading-old-code',
  title: 'Reading code you did not write',
  summary: 'Finding your way in an old system, without reading all of it.',
  sections: [
    {
      heading: 'Like a strange town',
      html: `
<p>In a strange town, you don't read every house number. You look for the station, the river and the main street. With code, it's the same:</p>
<ol><li><b>Use it</b> first. What does it do? For whom?</li><li><b>Where does it begin?</b> The first page, the start of the program, the list of addresses</li><li><b>Follow one single thing</b> all the way through: one order, one booking</li><li><b>Where are the data?</b> The tables often tell you more than the code</li><li><b>What did people change often?</b> Git shows you which files are hot</li><li><b>Draw it</b>, badly, on one sheet. Then show it to somebody who knows it: "Is it like that?"</li></ol>
<p>What you don't do on the first day: rewrite something because it's ugly. Ugly code has often survived a lot. The strange line with "+ 1" was once somebody's bad night.</p>
`
    },
    {
      heading: 'Tools that help you read',
      html: `
<ul><li>The <b>editor</b>: "Go to definition", "Who calls this?"</li><li><b>Git</b>: <code>git log</code> for a file, <code>git blame</code> for a line. Not to find somebody to blame, but to find the <i>reason</i></li><li>The <b>debugger</b>: stop once in the middle and look at how you got there</li><li>An <b>AI assistant</b>: "Explain to me what happens between the click and the database, with the names of the files." Very good for a first map. But check it: it'll also explain to you, in a friendly voice, what the lying comment says</li></ul>
`,
      tip: 'Write down everything that surprises you during the first two weeks. After that, you\'ll be used to it and won\'t see it any more. Your list is a present for the team.'
    }
  ],
  exercises: [
    {
      id: 'reading-old-code-1',
      title: 'You find a line: `total = total + 1; // don\'t delete!!`',
      instructions: `<p>Nobody in the team knows why it's there.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look in Git for when it was added and with which words. If that doesn\'t help: a test that shows what happens without it', why: 'Often the reason is right there: "Rounding fault of the cash register, see email from 3.2.2016".' },
      { text: 'Leave it for ever, somebody will have had a reason', why: 'Then the fear grows, line by line.' },
      { text: 'Write a second comment underneath: "Really don\'t!"', why: 'Now there are two lines that nobody understands.' },
      { text: 'Delete it, it\'s obviously nonsense', why: 'In March, the tax office\'s numbers won\'t match.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What do you do first in a strange system?', options: ['Read all the files in alphabetical order', 'Use it, find where it begins, and follow one thing all the way through', 'Tidy up'], answer: 1, explain: 'One main street is worth more than a hundred house numbers.' },
    { q: 'A comment and the code contradict each other. Which one\'s right?', options: ['The code tells you what happens. Which of them is <i>wanted</i>, you have to find out', 'Always the comment', 'The older one'], answer: 0, explain: 'Comments don\'t run.' },
    { q: 'What\'s <code>git blame</code> good for?', options: ['Finding the guilty person', 'Deleting old lines', 'Finding out when and why a line was written'], answer: 2, explain: 'An unlucky name for a useful tool.' }
  ],
  project:
  {
    id: 'reading-old-code-p',
    title: 'A map of a strange town',
    instructions: `<p>Take code that you didn't write: from work, or an open source project. One hour.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does it do, for whom?', placeholder: '...', rows: 4 }, { label: '2. Where does it begin?', placeholder: '...', rows: 4 }, { label: '3. One thing, all the way through: which files does it pass?', placeholder: '...', rows: 4 }, { label: '4. Where are the data, and who changes them?', placeholder: '...', rows: 4 }, { label: '5. What surprised you?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve drawn it on one sheet', 'I\'ve changed nothing', 'I\'ve checked one comment that turned out to be right, or wrong'],
    model: `<p><b>What:</b> a small program for printing labels, open source.</p>
<p><b>Begins:</b> <code>main.py</code>, one function per button.</p>
<p><b>One label:</b> button, <code>layout.py</code>, <code>printer.py</code>. Three files out of 40!</p>
<p><b>Data:</b> a file with templates. Only the settings page changes it.</p>
<p><b>Surprise:</b> the width is in "dots", not millimetres. It's nowhere in the instructions.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
