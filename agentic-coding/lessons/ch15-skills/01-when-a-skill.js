window.LESSONS.push({
  id: 'when-a-skill',
  title: 'When a prompt becomes a skill',
  summary: 'The third time you explain it, write it down.',
  sections: [
    {
      heading: 'Three times the same',
      html: `
<p>Every Thursday, you explain to the agent how the list for the stallholders is made: which query, which order, what the email looks like, what needs checking. The first time was fine. The third time, it's a <b>skill</b>.</p>
<p>A skill is a folder with a file <code>SKILL.md</code>: a name, a description, instructions. Perhaps scripts and templates as well. What's clever about it: at the start, <b>only the name and description</b> lie on the shelf. The instructions themselves are only fetched when they're needed. So you can have thirty skills, and they cost almost nothing.</p>
`
    },
    {
      heading: 'Where does what belong?',
      html: `
<div class="tbl"><table><tr><th>Thing</th><th>Place</th><th>When is it read?</th></tr><tr><td>Holds always, short</td><td><code>AGENTS.md</code></td><td>every session</td></tr><tr><td>A procedure for certain tasks</td><td><b>skill</b></td><td>when it fits</td></tr><tr><td>Exact, the same every time</td><td>script</td><td>when it's called</td></tr><tr><td>Must happen without fail</td><td>hook (Chapter 16)</td><td>automatically</td></tr><tr><td>Only today</td><td>the brief</td><td>now</td></tr></table></div>
`
    },
    {
      heading: 'It works across tools',
      html: `
<p>The format is an open standard: <code>SKILL.md</code> is understood by Claude Code (<code>.claude/skills/</code>), Codex (<code>.agents/skills/</code>) and others. Often, one skill for all is enough. You start it with <code>/name</code> in Claude Code, <code>$name</code> in Codex, or you leave it to the agent to recognise that it fits.</p>
`
    }
  ],
  exercises: [
    {
      id: 'when-a-skill-1',
      title: 'Where does it belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['AGENTS.md', 'Skill', 'Script', 'Hook', 'Brief'],
      items: [
      { text: 'Prices are whole cents', bucket: 'AGENTS.md', why: 'Always, one line' },
      { text: 'How a new stall is added: seven steps, a photo, a test', bucket: 'Skill', why: 'A procedure, now and then' },
      { text: 'Check whether all photos are smaller than 300 KB', bucket: 'Script', why: 'Exact. Always the same' },
      { text: 'Format after every change', bucket: 'Hook', why: 'Without fail, without thinking' },
      { text: 'This time, please without the photo', bucket: 'Brief', why: 'Only today' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s on the shelf from a skill that isn\'t being used?', options: ['The complete text, but not its scripts', 'Only the name and description', 'Nothing at all'], answer: 1, explain: 'That\'s why many skills cost little.' },
    { q: '"Prices are whole cents." Skill or instructions?', options: ['Instructions: it always applies and is one line', 'Skill: it\'s about money, and money needs a procedure', 'Hook'], answer: 0, explain: 'A skill is a procedure for certain tasks.' },
    { q: 'When is it time for a skill?', options: ['Before the first attempt, so that you do it right from the beginning', 'After a year', 'When you explain the same procedure for the third time'], answer: 2, explain: 'Before that, you don\'t know what matters in it.' }
  ],
  project:
  {
    id: 'when-a-skill-p',
    title: 'What do you explain again and again?',
    instructions: `<p>Look through your last sessions for repetitions.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three things that you\'ve explained at least twice', placeholder: '...', rows: 4 }, { label: '2. Where does each one belong?', placeholder: '...', rows: 4 }, { label: '3. Which one becomes your first skill?', placeholder: '...', rows: 4 }, { label: '4. How often will you use it in a month?', placeholder: '...', rows: 4 }],
    checklist: ['I looked at real sessions', 'The skill is a procedure, not a rule'],
    model: `<p><b>Three:</b> how a concert is added. That dates are written like 2026-12-29. How the programme is turned into a PDF.</p>
<p><b>Belong:</b> skill. AGENTS.md. Script, with a skill that calls it.</p>
<p><b>First:</b> "new-concert".</p>
<p><b>How often:</b> three times a month. Each time I forget the poster.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
