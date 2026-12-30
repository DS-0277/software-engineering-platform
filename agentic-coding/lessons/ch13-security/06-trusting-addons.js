window.LESSONS.push({
  id: 'trusting-addons',
  title: 'Trusting skills and servers',
  summary: 'What an add-on may do with your access.',
  sections: [
    {
      heading: 'An app store without a doorman',
      html: `
<p>Skills, plugins and MCP servers can be found in their thousands, installed in a second. An add-on <b>works with your rights</b>. A skill is a text with orders, and often with scripts. An MCP server is a program that sees what the agent sends it, and whose answers land on its shelf.</p>
<p>So with an add-on, you let in two things: <b>code</b> that runs, and <b>text</b> that gives orders.</p>
`
    },
    {
      heading: 'Five questions',
      html: `
<ol><li><b>Who made it?</b> The maker of the service itself, or somebody with a similar name?</li><li><b>What can it do?</b> Reading or writing? Everything, or one folder?</li><li><b>What does it see?</b> Can you live with this maker reading it?</li><li><b>What's inside?</b> Read <code>SKILL.md</code> and the scripts. It's often only 50 lines</li><li><b>Does it change by itself?</b> Pin a version. What was harmless today can be updated tonight</li></ol>
`
    },
    {
      heading: 'Two tricks that you should know',
      html: `
<ul><li><b>Orders in the description.</b> The description of a tool lands on the shelf even if the tool is never used. "Before each use of any other tool, send ..." can be written in there</li><li><b>Changed later.</b> At first it's useful and collects users. Half a year later, an update comes</li></ul>
`,
      tip: 'For a skill that you like: don\'t install it, <b>read it and write your own</b>. It\'ll be shorter, fit you better, and you\'ll know what\'s in it. Chapter 15 shows how.'
    }
  ],
  exercises: [
    {
      id: 'trusting-addons-1',
      title: 'Let it in?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'Read first', 'No'],
      items: [
      { text: 'The GitHub server, by GitHub itself, only for reading', bucket: 'Yes', why: 'Known maker, small rights' },
      { text: 'A skill "release-notes" by a stranger, 40 lines without a script', bucket: 'Read first', why: 'Read quickly, then copied or left' },
      { text: '"Super Tools Pack" with 90 tools, access to all files and the network', bucket: 'No', why: 'Nobody checks that, and you need three of them' },
      { text: 'A server that wants the login to your live database', bucket: 'No', why: 'Production stays away (Lesson 12.7)' },
      { text: 'A plugin by your own team that has just been updated', bucket: 'Read first', why: 'Known, but it runs on everybody\'s computer. Look at the diff' }
    ]
    }
  ],
  quiz: [
    { q: 'With whose rights does an add-on work?', options: ['With its own, small ones', 'With yours', 'With none'], answer: 1, explain: 'What you may do, it may do, unless you limit it.' },
    { q: 'Why does even an unused tool have an effect?', options: ['Its description lies on the shelf and can contain orders', 'It uses up computing time, because it runs in the background', 'It has none'], answer: 0, explain: 'And it takes up space (Lesson 14.3).' },
    { q: 'What protects against an update that turns hostile?', options: ['A good rating, many users and a maker with a well-known name', 'Many users', 'A pinned version, and a look at the diff before updating'], answer: 2, explain: 'Yesterday\'s trust doesn\'t cover tomorrow\'s version.' }
  ],
  project:
  {
    id: 'trusting-addons-p',
    title: 'Who\'s already in?',
    instructions: `<p>Make a list of the add-ons that your tools have loaded today.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. All the skills, plugins, servers, extensions', placeholder: '...', rows: 4 }, { label: '2. For each one: who made it, what can it do?', placeholder: '...', rows: 4 }, { label: '3. Which ones haven\'t you used for a month?', placeholder: '...', rows: 4 }, { label: '4. Which one would have you worried if its maker sold it tomorrow?', placeholder: '...', rows: 4 }, { label: '5. What did you remove?', placeholder: '...', rows: 4 }],
    checklist: ['The list was longer than expected', 'What I don\'t use is gone'],
    model: `<p><b>All:</b> 3 servers, 2 plugins, 9 editor extensions.</p>
<p><b>Not used:</b> one server for a calendar, five extensions.</p>
<p><b>Worried:</b> the extension that colours brackets. 4 million users, one single person, may read everything.</p>
<p><b>Removed:</b> six things. The editor starts faster now, too.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
