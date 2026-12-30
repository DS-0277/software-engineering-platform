window.LESSONS.push({
  id: 'one-session',
  title: 'One task, one session',
  summary: 'Starting fresh, and why it often wins.',
  sections: [
    {
      heading: 'The urge to go on',
      html: `
<p>The session is running so nicely. It knows the project already. So one more little thing, and another one. After three hours, the closing time, the logo, Bea's phone and a question about dinner are all on one shelf. And the agent starts to put the logo into the closing time.</p>
<p>A new session feels like a loss: "Then I have to explain everything again!" If your project's instructions are good and the decisions are in files, you don't.</p>
`
    },
    {
      heading: 'When to go on, when to begin',
      html: `
<ul><li><b>Begin:</b> new task. After two failed corrections. After a review by "fresh eyes". When you no longer know yourself what's been said</li><li><b>Go on:</b> same task, everything's running, and what lies there is still being used</li></ul>
<p>In Claude Code, <code>/clear</code> empties the shelf, the project instructions are loaded anew, and the old session can still be found under <code>/resume</code>. So nothing gets lost.</p>
`,
      tip: '<code>/clear</code> is the cheapest improvement there is. It costs nothing, takes a second, and makes the next answer better and cheaper.'
    }
  ],
  exercises: [
    {
      id: 'one-session-1',
      title: 'Clear or continue?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Clear', 'Continue'],
      items: [
      { text: 'The closing time is merged, now it\'s about the cheese', bucket: 'Clear', why: 'Another task' },
      { text: 'The test for the closing time is still red, for a clear reason', bucket: 'Continue', why: 'What it needs is lying there' },
      { text: 'It has tried the same wrong repair twice', bucket: 'Clear', why: 'The wrong idea is on the shelf. Take the lesson along, not the attempt' },
      { text: '"And what do we actually have for the start page?", after 90 minutes on the database', bucket: 'Clear', why: 'Nothing from there is needed here' },
      { text: 'You\'ve read the diff and want one name changed', bucket: 'Continue', why: 'It has it right in front of it' }
    ]
    }
  ],
  quiz: [
    { q: 'When is a new session almost always right?', options: ['After ten minutes', 'When a new task begins', 'When it\'s raining'], answer: 1, explain: 'One task, one session.' },
    { q: 'What makes starting afresh painless?', options: ['A larger model that can keep the old conversation in its head', 'A faster connection', 'Good project instructions and decisions in files'], answer: 2, explain: 'Then there\'s nothing to explain again.' },
    { q: 'After two failed corrections, you clear the session. What do you take along?', options: ['The lesson from them, in a sentence or two', 'Both attempts, in full, so that it can compare them', 'Nothing at all'], answer: 0, explain: 'The wrong idea stays behind. What you\'ve learned comes along.' }
  ],
  project:
  {
    id: 'one-session-p',
    title: 'Cut up a day',
    instructions: `<p>Look at a day on which you worked for a long time, with or without an agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. All the topics in the order in which they came', placeholder: '...', rows: 4 }, { label: '2. Where would a new session have begun?', placeholder: '...', rows: 4 }, { label: '3. What would you have had to write down before each cut?', placeholder: '...', rows: 4 }, { label: '4. What did you mix up on that day?', placeholder: '...', rows: 4 }],
    checklist: ['Each session would have had exactly one topic', 'It takes no more than five lines to go on after a cut'],
    model: `<p><b>Topics:</b> login, mail about the flat, login, a colour, login, dinner, colour.</p>
<p><b>Cuts:</b> three sessions: login, colour, and everything private somewhere else.</p>
<p><b>Write down:</b> "Login: expired link shows an empty page. Test is written, red."</p>
<p><b>Mixed up:</b> I'd put the new colour into the login's commit.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
