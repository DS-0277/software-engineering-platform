window.LESSONS.push({
  id: 'packages',
  title: 'Invented and hostile packages',
  summary: 'Names that shouldn\'t exist, and checks before installing.',
  sections: [
    {
      heading: 'Slopsquatting',
      html: `
<p>A model suggests: <code>npm install express-order-validator</code>. It sounds sensible. It doesn't exist. The model made it up, because it's the kind of name that a package would have.</p>
<p>The trouble: models often invent <b>the same</b> names. So somebody registers these names and puts something hostile in them. It's called <b>slopsquatting</b>. Whoever types in the suggestion without looking installs it. And a package may run a script <b>while it's being installed</b>. By the time you read the code, it has already happened.</p>
`
    },
    {
      heading: 'Five looks before each new package',
      html: `
<ol><li><b>Do we need it at all?</b> For 80% of the small ones: no. Have the ten lines written</li><li><b>Does it exist, and is it the right one?</b> Letter by letter: <code>reqeusts</code>, <code>date-fms</code></li><li><b>How old, how often used?</b> Three weeks old with 40 downloads is no foundation</li><li><b>Who's behind it?</b> A repository with history, several people, an address</li><li><b>What does it do on installation?</b> Look for an install script</li></ol>
<p>Two settings help a lot: <b>no install scripts</b> (<code>npm install --ignore-scripts</code>, or permanently <code>npm config set ignore-scripts true</code>), and <b>a minimum age</b> for new versions, for example seven days. Most hostile versions are found within a few days.</p>
`,
      tip: 'The rule for the note on the door: "Ask before adding a package. Say why, how old it is, and what the alternative without a package would be." And as a lock: <code>Bash(npm install *)</code> in <code>ask</code> (Lesson 12.3).'
    }
  ],
  exercises: [
    {
      id: 'packages-1',
      title: 'What do you do with the suggestion?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Install it', 'Leave it'],
      items: [
      { text: 'A widely used date library, eight years old, millions of downloads a week', bucket: 'Install it', why: 'Name checked letter by letter' },
      { text: 'left-trim-string, one function with three lines', bucket: 'Leave it', why: '<code>trimStart()</code> can do that' },
      { text: 'The name isn\'t found in the registry', bucket: 'Leave it', why: 'Invented. Don\'t register it yourself, either' },
      { text: '9 days old, 60 downloads, an install script that loads something', bucket: 'Leave it', why: 'That\'s what hostile ones look like' },
      { text: 'The official package of your payment service, linked in its documentation', bucket: 'Install it', why: 'Coming from the maker\'s page is the best sign' }
    ]
    }
  ],
  quiz: [
    { q: 'Why is an invented package name dangerous?', options: ['It causes an error message, and the agent then tries out ten other names', 'Somebody may have registered this very name, with hostile content', 'It costs money'], answer: 1, explain: 'Models like to invent the same names again and again.' },
    { q: 'When can a hostile package strike?', options: ['Only when you call a function in it', 'Only on a server', 'Already while it\'s being installed'], answer: 2, explain: 'That\'s why --ignore-scripts helps.' },
    { q: 'What\'s the best question about a new package?', options: ['Do we need it at all?', 'Which version is the newest?', 'Does it have a nice logo?'], answer: 0, explain: 'The safest package is the one that isn\'t there.' }
  ],
  project:
  {
    id: 'packages-p',
    title: 'Look at your packages',
    instructions: `<p>Take three packages from your project, and give each one the five looks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Package 1: needed? age, use, people, script?', placeholder: '...', rows: 4 }, { label: '2. Package 2', placeholder: '...', rows: 4 }, { label: '3. Package 3', placeholder: '...', rows: 4 }, { label: '4. Which one will you get rid of?', placeholder: '...', rows: 4 }, { label: '5. Which setting have you switched on?', placeholder: '...', rows: 4 }],
    checklist: ['At least one of them is one that I didn\'t know by name', 'New packages now need a question'],
    model: `<p><b>1:</b> the map. Yes, 12 years, thousands of users, no script.</p>
<p><b>2:</b> <code>is-weekend</code>. One line. Gone.</p>
<p><b>3:</b> <code>sharp-photos-helper</code>: came in with the agent, 40 users, last change two years ago. Replaced by the original.</p>
<p><b>Rid of:</b> 2 and 3.</p>
<p><b>Setting:</b> ignore-scripts. One package complained, I've allowed that one.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
