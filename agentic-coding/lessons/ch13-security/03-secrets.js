window.LESSONS.push({
  id: 'secrets',
  title: 'Secrets',
  summary: 'Keeping keys out of files, logs and the conversation.',
  sections: [
    {
      heading: 'A key in the conversation is a key in the world',
      html: `
<p>Whatever lands in a conversation gets sent to the maker, lies in a log on your computer, perhaps gets into a summary, into a memory note, into a commit. Not out of malice. It's simply text.</p>
<p>So the rule is: <b>the agent needs access to what the key does, but never to the key itself.</b> It may run <code>npm run deploy</code>. It needn't know how the password goes.</p>
`
    },
    {
      heading: 'The habits',
      html: `
<ul><li><b>Not in the project.</b> A password manager or the environment of the server. <code>.env</code> for development only with worthless keys, and in <code>.gitignore</code></li><li><b>Forbid reading:</b> <code>Read(.env)</code> in <code>deny</code>. And remember: a program can still do it</li><li><b>Small keys:</b> able to do little, running out soon, one for each purpose</li><li><b>A scanner before the commit</b> (for example gitleaks). Code hosts look as well: GitHub blocks known patterns when pushing</li><li><b>Don't paste logs in without looking.</b> They like to contain addresses and tokens</li></ul>
`
    },
    {
      heading: 'If it has happened',
      html: `
<p><b>Changing it is the only repair.</b> Not deleting the commit, not cleaning the history: robots search public repositories, and find a key within minutes. In this order: 1. make the old key invalid, 2. create a new one, 3. look at what happened with the old one, 4. tidy up.</p>
`
    }
  ],
  exercises: [
    {
      id: 'secrets-1',
      title: 'Black it out',
      instructions: `<p>Before a log goes to an agent, anything secret has to be blacked out. Write the function.</p>`,
      kind: 'code',
      files: {
      'redact.js': `// Blacks out keys, email addresses and phone numbers in a text.
function redact(text) {
  return text;
}

console.log(redact('18:02 order by ada@example.com, phone 0170 5550133, key mk_live_41c9fe20'));`
    },
      goals: [
      { t: 'Keys such as <code>mk_live_...</code> and <code>mk_test_...</code> become [key]', js: `return redact('a mk_live_41c9fe20 b') === 'a [key] b' && redact('mk_test_9a8b7c6d') === '[key]';` },
      { t: 'Email addresses become [email]', js: `return redact('by ada@example.com, today') === 'by [email], today' && redact('x bea.jam+shop@upper-mill.example y') === 'x [email] y';` },
      { t: 'Phone numbers become [phone], but amounts and times stay', js: `return redact('phone 0170 5550133') === 'phone [phone]' && redact('18:02 cost 1950 cents, order 4711 [key] a@b.example') === '18:02 cost 1950 cents, order 4711 [key] [email]';` }
    ],
      done: 'A good filter. It isn\'t perfect, so look over it once yourself.',
      hint: 'Three times <code>replace</code>: <code>/mk_(live|test)_\\w+/g</code>, <code>/[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+/g</code>, and for the phone <code>/\\b0\\d{2,4}[ \\/-]?\\d{5,}\\b/g</code>.',
      solution: `=== redact.js
// Blacks out keys, email addresses and phone numbers in a text.
function redact(text) {
  return text
    .replace(/mk_(live|test)_\\w+/g, '[key]')
    .replace(/[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+/g, '[email]')
    .replace(/\\b0\\d{2,4}[ \\/-]?\\d{5,}\\b/g, '[phone]');
}

console.log(redact('18:02 order by ada@example.com, phone 0170 5550133, key mk_live_41c9fe20'));`
    }
  ],
  quiz: [
    { q: 'A key was in a public commit for two minutes. What do you do first?', options: ['Delete the commit', 'Make the key invalid', 'Hope'], answer: 1, explain: 'Robots are faster than you.' },
    { q: 'How can an agent deploy without knowing the key?', options: ['Not at all', 'It has to memorise it once, and the tool deletes the key from the conversation after that', 'It starts a command, and the key is in the environment of that command, on the server'], answer: 2, explain: 'Access to the effect, not to the key.' },
    { q: 'What\'s a "small" key?', options: ['One that can do little and runs out soon', 'One with few characters', 'One for small projects'], answer: 0, explain: 'If it leaks, little is lost.' }
  ],
  project:
  {
    id: 'secrets-p',
    title: 'Search for keys',
    instructions: `<p>Go looking in your project, and in what surrounds it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where did you search, and with which words?', placeholder: '...', rows: 4 }, { label: '2. What did you find? (Don\'t write it down here!)', placeholder: '...', rows: 4 }, { label: '3. Which of them are you going to change?', placeholder: '...', rows: 4 }, { label: '4. Where do they live from now on?', placeholder: '...', rows: 4 }, { label: '5. What will stop the next one?', placeholder: '...', rows: 4 }],
    checklist: ['I also searched the history (`git log -p`)', 'Found keys were changed, not only deleted'],
    model: `<p><b>Where:</b> project, history, logs, the tool's notes. "key", "token", "secret", "password", "BEGIN".</p>
<p><b>Found:</b> two. One in the first commit of 2024.</p>
<p><b>Change:</b> both. One of them still worked!</p>
<p><b>Live:</b> password manager, and on the host in the settings.</p>
<p><b>Stop:</b> gitleaks in <code>npm run check</code>.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
