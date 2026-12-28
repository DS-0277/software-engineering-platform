window.LESSONS.push({
  id: 'safe-code',
  title: 'Safe code and safe parts',
  summary: 'The mistakes that come back every year, and the parts that aren\'t yours.',
  sections: [
    {
      heading: 'Never trust what comes from outside',
      html: `
<p>Most holes have the same root: something from outside is treated as if it were from inside.</p>
<ul><li><b>Broken access control</b> (number 1 in the OWASP Top 10 of 2025): the server doesn't ask, "Is this <i>your</i> visit?"</li><li><b>Injection:</b> a text becomes a command. In SQL, in HTML (called XSS), in the shell</li><li><b>Wrong settings:</b> test account still active, storage open, error page with details</li><li><b>Swallowed errors</b> (new in the list in 2025): something goes wrong while checking, and the program lets people through</li></ul>
<p>The rules for this are short: check on the server, not only on the page. Hand values over separately, never glue them into a command. When in doubt: <b>no</b>. And don't invent your own encryption or sign-in.</p>
`
    },
    {
      heading: 'The parts that aren\'t yours',
      html: `
<p>240 packages, written by people whom you don't know. Every now and then, one is taken over and gets a present for you inside. What helps:</p>
<ul><li><b>Fewer packages.</b> Ten lines of your own instead of a package for ten lines</li><li><b>Lock file:</b> exactly these versions, with their checksum</li><li><b>Wait a few days</b> with brand new versions</li><li><b>Look at it</b> before you add one: who looks after it, since when, how many use it? Is the name typed correctly? <code>expres</code> isn't <code>express</code></li><li><b>Careful with names suggested by an AI.</b> Sometimes it invents packages, and somebody has registered the invented name</li><li><b>SBOM:</b> a list of ingredients (software bill of materials). When there's news of a hole, you'll know in one minute whether you're affected</li></ul>
`,
      tip: 'If a key has ended up in Git, deleting it isn\'t enough. It\'s in the history, and robots search for such keys within minutes. Block the key at the service <i>first</i>, then tidy up.'
    }
  ],
  exercises: [
    {
      id: 'safe-code-1',
      title: 'A key has landed in the public repository',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Block the key at the service at once', 'Make a new one, and put it into the settings, not into the code', 'Look in the service\'s log: did anybody use it?', 'Tell those who have to know', 'Switch on a check that stops keys before they\'re uploaded']
    }
  ],
  quiz: [
    { q: 'What\'s number 1 in the OWASP Top 10 of 2025?', options: ['Weak passwords', 'Broken access control: the server doesn\'t check whether you may do it', 'Old browsers'], answer: 1, explain: '"Is this your visit?" is the most important question on the server.' },
    { q: 'The service with the rights is down. What does the check answer?', options: ['No', 'Yes, so that nobody gets annoyed', 'Perhaps'], answer: 0, explain: 'When in doubt: closed.' },
    { q: 'What\'s an SBOM for?', options: ['For cooking', 'To make the package smaller', 'To know at once whether a part with a new hole is in your product'], answer: 2, explain: 'The list of ingredients of your software.' }
  ],
  project:
  {
    id: 'safe-code-p',
    title: 'Your outside door',
    instructions: `<p>Look at all the places where something comes into your product from outside.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The list: forms, files, addresses, other programs', placeholder: '...', rows: 4 }, { label: '2. Where is each one checked? On the server?', placeholder: '...', rows: 4 }, { label: '3. Where does a text end up in a command, a query or a page?', placeholder: '...', rows: 4 }, { label: '4. How many packages do you use? Which one could you drop?', placeholder: '...', rows: 4 }, { label: '5. What happens if a check fails? Does it say yes or no?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried one of them with odd input', 'There\'s no key in the code, I searched for it', 'One package less'],
    model: `<p><b>Outside:</b> three forms, the search, one file to import.</p>
<p><b>Checked:</b> Django does most of it on the server. The import: nothing at all.</p>
<p><b>Commands:</b> the search used to be glued together. Now with a placeholder.</p>
<p><b>Packages:</b> 11. One was for writing dates nicely. Gone.</p>
<p><b>If a check fails:</b> the import carried on. Now it stops and says at which line.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
