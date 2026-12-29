window.LESSONS.push({
  id: 'full-shelf',
  title: 'When the shelf is full',
  summary: 'Forgetting, summarising, and what gets lost.',
  sections: [
    {
      heading: 'Something has to go',
      html: `
<p>A long session fills the shelf. When it's nearly full, the tool <b>compacts</b> the conversation: a model writes a summary, and the summary replaces the original. In Claude Code, this happens automatically, or when you type <code>/compact</code>.</p>
<p>It's like the minutes of a long meeting. What was decided is in there. That Mara said in passing "but never on a holiday" is not.</p>
`
    },
    {
      heading: 'What typically gets lost',
      html: `
<ul><li><b>Limits that you mentioned once</b>, early on, in a subordinate clause</li><li>Exact figures and names</li><li><i>Why</i> something was decided. Only that it was</li><li>Attempts that failed, and so they're tried again</li></ul>
<p>What survives: what's in <b>files</b>. Project instructions are loaded again after compacting. A plan in <code>plan.md</code> can be read again. So: <b>anything that matters goes into a file, not only into the chat.</b></p>
`,
      tip: 'You can steer it: <code>/compact Keep the decision about closing time and the list of changed files</code>. But if you have to do that often, the task is too big for one session.'
    }
  ],
  exercises: [
    {
      id: 'full-shelf-1',
      title: 'Make room without losing the point',
      instructions: `<p>The shelf is almost full, and the agent still has to write the last part. Make room. The agent must still know the closing rule and which files have been changed.</p>`,
      kind: 'shelf',
      room: 100,
task: '<p>The last part needs <b>40k</b> of free space. For each thing, you can choose: keep it, summarise it, or take it away. Read what a summary would lose.</p>',
items: [
  { id: 'tools', t: 'Tool instructions', n: 14, c: 'dark', note: 'Always there.', fixed: true },
  { id: 'talk', t: 'Talk with Mara\'s notes', n: 12, c: 'rose', note: 'With "18:00 sharp still counts".', on: true, short: 2, lost: 'that 18:00 sharp still counts' },
  { id: 'tests', t: 'Seven test runs', n: 28, c: 'persimmon', note: 'Six old ones, one current.', on: true, short: 1, lost: 'the full text of old errors' },
  { id: 'files', t: 'List of changed files', n: 1, c: 'moss', note: 'closing.js, start.js, two tests.', on: true },
  { id: 'code', t: 'closing.js and start.js', n: 6, c: 'teal', note: 'As they are now.', on: true },
  { id: 'try', t: 'Two failed attempts', n: 18, c: 'mustard', note: 'With time zones, both wrong.', on: true, short: 1, lost: 'the code of the attempts. "Time zones: not the cause" stays' },
  { id: 'chat', t: 'Chat about other tools', n: 11, c: 'lake', note: 'Interesting, but another topic.', on: true },
  { id: 'spec', t: 'docs/closing.md', n: 1, c: 'plum', note: 'The rule on file: Friday 18:00 sharp still counts.' }],
result: function (h) { var rule = h.full('talk') || h.on('spec'); if (h.free < 40) return { t: 'Still too tight', p: 'Free: ' + h.free + 'k. It needs 40k. Otherwise it gets compacted in the middle of the work, and you don\'t decide what goes.', tone: 'bad' }; if (!h.on('files') || !h.on('code')) return { t: 'Lost the thread', p: 'It no longer knows what it has changed, and writes <code>closing.js</code> a second time.', tone: 'bad' }; if (!rule) return { t: 'Finished, and wrong', p: 'The rule was summarised as "closes on Friday evening". 18:00 sharp no longer counts.', tone: 'bad' }; if (!h.on('try')) return { t: 'Finished, by a detour', p: 'It tried the time zones a third time, because it no longer knew that they weren\'t the cause.', tone: 'mid' }; return { t: 'Finished', p: 'The rule, the files and the lesson from the failed attempts were all there. And the shelf has room.', tone: 'good' }; },
      goals: [
      { t: 'At least 40k are free', f: function (s, h) { return (h.free >= 40); } },
      { t: 'The exact closing rule is still there, and there\'s room', f: function (s, h) { return (h.free >= 40 && (h.full('talk') || h.on('spec'))); } },
      { t: 'The agent finishes without a detour', f: function (s, h) { return (h.tone === 'good'); } }
    ],
      hint: 'The rule is also in a file of 1k. And from the failed attempts, one sentence is enough.',
      solution: `~ tests
~ try
- chat
- talk
+ spec`
    }
  ],
  quiz: [
    { q: 'What happens when a conversation gets compacted?', options: ['Nothing is lost, it only gets smaller', 'A summary replaces the original, and details disappear', 'The project\'s files get smaller'], answer: 1, explain: 'Minutes instead of a recording.' },
    { q: 'What\'s most likely to survive a long session?', options: ['What\'s in a file', 'What you said early on', 'What you wrote in capital letters'], answer: 0, explain: 'Files can be read again.' },
    { q: 'Why should a failed attempt survive as one sentence?', options: ['For the statistics', 'Out of politeness', 'So that it isn\'t tried again'], answer: 2, explain: '"Time zones: not the cause." That\'s enough.' }
  ],
  project:
  {
    id: 'full-shelf-p',
    title: 'Rescue what matters',
    instructions: `<p>Take a long conversation with an agent (or with a person) and find what must not get lost.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was it about?', placeholder: '...', rows: 4 }, { label: '2. Three limits that were only mentioned once', placeholder: '...', rows: 4 }, { label: '3. One failed attempt and what it teaches, in one sentence', placeholder: '...', rows: 4 }, { label: '4. What of it belongs in a file, and in which one?', placeholder: '...', rows: 4 }],
    checklist: ['I found at least one limit in a subordinate clause', 'Everything important now stands in a file'],
    model: `<p><b>About:</b> the seating plan for the summer party.</p>
<p><b>Limits:</b> table 4 stays free for the band. Nobody at the pillar. Two wheelchairs.</p>
<p><b>Failed:</b> alphabetical. Families were torn apart.</p>
<p><b>File:</b> seating.md, four lines. The pillar would definitely have been forgotten.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
