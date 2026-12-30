window.LESSONS.push({
  id: 'writing-a-skill',
  title: 'Writing a skill',
  summary: 'Name, description, steps, files.',
  sections: [
    {
      heading: 'The parts',
      html: `
<p></p>
`,
      examples: [
        { caption: '.claude/skills/add-stall/SKILL.md', noRun: true, lang: 'markdown', code: `---
name: add-stall
description: Adds a new stall to Market Day, with photo, products
  and test. Use it when a new stallholder joins or somebody asks
  for a new stall page.
---

# Add a stall

1. Ask for: name, contact, products with prices, sold by piece or weight
2. Add it to \`src/stalls.js\`, like the stall "cheese"
3. Photo: run \`node scripts/photo.js <file>\` in this skill's folder
4. Page: copy the structure from \`src/pages/cheese.js\`
5. Test: like \`test/stalls.test.js\`, one normal price, one at the edge
6. \`npm run check\`, and show the page at 390 pixels

## Watch out for
- The id is text, even if it looks like a number
- By weight: only steps of 50 g` }
      ]
    },
    {
      heading: 'What makes a good one',
      html: `
<ul><li><b>Steps with places,</b> not a lecture. "Like cheese.js" instead of ten rules</li><li><b>Say what's unusual,</b> leave out what the agent knows anyway</li><li><b>Short:</b> under 500 lines, better under 100. Longer things go into files of their own that it reads when needed: "For exports, see <code>export.md</code>"</li><li><b>A check at the end,</b> as with every brief</li><li><b>Room to think:</b> for things that differ each time, describe the goal instead of every movement</li></ul>
<p>With <code>$ARGUMENTS</code>, whatever's written behind the command gets in: <code>/add-stall Fish by Greta</code>.</p>
`
    }
  ],
  exercises: [
    {
      id: 'writing-a-skill-1',
      title: 'A skill for the release',
      instructions: `<p>Every second week, a new version goes online. Until now, you've explained it anew each time. Write the skill.</p>`,
      kind: 'doc',
      title: '.claude/skills/release/SKILL.md',
facts: '<b>This is how it goes</b><ul><li>Only from <code>main</code>, and only when <code>npm run check</code> is green</li><li>Number up in <code>package.json</code>, notes for Mara in <code>CHANGES.md</code>: in simple words, what stallholders notice</li><li>Tag <code>v2.9</code>, then the pipeline does the rest</li><li>Never on Fridays after 15:00: orders are closing</li><li>Afterwards: open the start page and place a test order</li></ul>',
parts: [
  { id: 'name', label: 'name', rows: 1, need: [[function (t) { return /^[a-z][a-z0-9-]*$/.test(t.trim()); }, 'Small letters and hyphens']] },
  { id: 'desc', label: 'description', hint: 'What it does, and when it should be used', rows: 3, need: [[['release', 'version'], 'What it does'], [['use it when', 'use when', 'when somebody', 'when a new'], 'When it\'s to be used'], [{ max: 45 }, 'At most 45 words']] },
  { id: 'steps', label: 'Steps', rows: 6, need: [[['npm run check'], 'The check beforehand'], [['changes.md'], 'The notes for Mara'], [['tag', 'v2'], 'The tag'], [['test order', 'start page'], 'The look afterwards']] },
  { id: 'care', label: 'Watch out for', rows: 2, need: [[['friday'], 'The rule about Friday'], [['order', 'closing', 'because'], 'And its reason']] }],
check: ['Nothing in it that the agent would know without it', 'I could follow the steps by hand'],
      solution: `name: release
desc: Prepares a new version of Market Day: number, notes, tag. Use it when somebody asks for a release or a new version.
steps: 1. On main, run npm run check. It has to be green.
+ 2. Raise the number in package.json.
+ 3. In CHANGES.md, write in simple words what stallholders will notice.
+ 4. Commit, then tag it, for example v2.9. The pipeline does the rest.
+ 5. Open the start page and place a test order.
care: Never on Fridays after 15:00, because orders are closing then.`
    }
  ],
  quiz: [
    { q: 'What\'s the most useful sentence in a skill\'s steps?', options: ['"Like src/pages/cheese.js"', '"Write good code"', '"Think step by step"'], answer: 0, explain: 'A place says more than ten rules.' },
    { q: 'A skill has grown to 900 lines. What do you do?', options: ['Leave it, more is better', 'Put the main steps in SKILL.md and the details into files that are read when needed', 'Split it into nine skills with the same name'], answer: 1, explain: 'Only what\'s needed should land on the shelf.' },
    { q: 'What belongs at the end of nearly every skill?', options: ['A greeting', 'The author\'s name, the date and the version number', 'A check: how do we both see that it worked?'], answer: 2, explain: 'As with every brief.' }
  ],
  project:
  {
    id: 'writing-a-skill-p',
    title: 'Your first skill',
    instructions: `<p>Write the skill that you chose in the last lesson.</p>`,
    kind: 'decision',
    prompts: [{ label: 'name', placeholder: '...', rows: 4 }, { label: 'description: what, and when?', placeholder: '...', rows: 4 }, { label: 'Steps with places', placeholder: '...', rows: 4 }, { label: 'Watch out for', placeholder: '...', rows: 4 }, { label: 'The check at the end', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve started it once with a real task', 'It has fewer than 60 lines'],
    model: `<p><b>name:</b> new-concert</p>
<p><b>description:</b> Adds a concert to the choir's website, with poster and reminder. Use it when a new concert or performance is announced.</p>
<p><b>Steps:</b> entry in concerts.json like "Summer 2026". Poster: scripts/poster.js. Page: check at 390 pixels.</p>
<p><b>Watch out:</b> the time is the beginning, not the admission.</p>
<p><b>Check:</b> npm run check, and the concert is on top of the list.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
