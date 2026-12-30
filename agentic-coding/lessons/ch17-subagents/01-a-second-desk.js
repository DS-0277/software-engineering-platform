window.LESSONS.push({
  id: 'a-second-desk',
  title: 'A helper with its own desk',
  summary: 'Why a separate context helps.',
  sections: [
    {
      heading: 'The desk gets full',
      html: `
<p>"Where in the project do we send emails?" To answer that, the agent reads twenty files. The answer is one sentence. But the twenty files stay on the desk, for the rest of the session (Lesson 6.1).</p>
<p>A <b>subagent</b> solves that. The main agent sends off a helper with a question. The helper has <b>its own empty desk</b>, reads the twenty files there, and comes back with one sentence. Its desk is cleared away. On the main desk lies one line.</p>
`
    },
    {
      heading: 'What a helper knows, and what it doesn\'t',
      html: `
<div class="tbl"><table><tr><th>It gets</th><th>It doesn't get</th></tr><tr><td>the brief that the main agent writes for it</td><td>your conversation</td></tr><tr><td>the project's instructions</td><td>what the main agent has already read</td></tr><tr><td>the tools that you allow it</td><td>the other helpers' results</td></tr><tr><td></td><td>anything that comes in later</td></tr></table></div>
<p>So the helper is in the same position as an agent in a new session: <b>it knows only what's in the brief.</b> And you see only what it reports back.</p>
`
    },
    {
      heading: 'The built-in ones',
      html: `
<p>You use helpers without noticing. Claude Code has a searcher (<code>Explore</code>, read only), one for planning, and a general one. It decides by itself, or you ask for it: "Have a helper find out where emails are sent. I only want the places." Codex has <code>explorer</code> and <code>worker</code> in the same way.</p>
`
    }
  ],
  exercises: [
    {
      id: 'a-second-desk-1',
      title: 'Does the helper know that?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['It knows', 'It doesn\'t'],
      items: [
      { text: 'The rules in the project\'s instructions', bucket: 'It knows', why: 'They\'re loaded for it as well' },
      { text: 'That you said an hour ago that Honey & Jam comes first', bucket: 'It doesn\'t', why: 'Your conversation stays with the main agent' },
      { text: 'The question that it was sent off with', bucket: 'It knows', why: 'That\'s its brief' },
      { text: 'What the other helper has just found out', bucket: 'It doesn\'t', why: 'Helpers don\'t see each other' },
      { text: 'That the main agent has already read price.js', bucket: 'It doesn\'t', why: 'So it\'ll read it again' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the main reason for a subagent?', options: ['The main agent\'s desk stays clear', 'It\'s cleverer, because it only has one task', 'It\'s cheaper'], answer: 0, explain: 'It reads a lot and reports little.' },
    { q: 'What does a helper know about your conversation?', options: ['Everything', 'Nothing, except what\'s in its brief', 'The last ten messages'], answer: 1, explain: 'Whatever it should know has to be in there.' },
    { q: 'What do you see of a helper\'s work?', options: ['Every file that it\'s read, always', 'Nothing', 'Its report'], answer: 2, explain: 'That\'s why it\'s important what you ask it to report.' }
  ],
  project:
  {
    id: 'a-second-desk-p',
    title: 'One question, two ways',
    instructions: `<p>Try out the difference in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A question for which many files have to be read', placeholder: '...', rows: 4 }, { label: '2. How full is the shelf before and after, without a helper?', placeholder: '...', rows: 4 }, { label: '3. And with one?', placeholder: '...', rows: 4 }, { label: '4. Was the short answer enough? What was missing?', placeholder: '...', rows: 4 }],
    checklist: ['I looked at the numbers with /context', 'Both ran in a new session'],
    model: `<p><b>Question:</b> "Where is the time zone used?"</p>
<p><b>Without:</b> 12% to 41%.</p>
<p><b>With:</b> 12% to 14%.</p>
<p><b>Missing:</b> the line numbers. Next time: "with file and line".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
