window.LESSONS.push({
  id: 'plugins',
  title: 'Plugins and sharing',
  summary: 'Bundles, versions, marketplaces.',
  sections: [
    {
      heading: 'From the drawer into the parcel',
      html: `
<p>A skill in the project (<code>.claude/skills/</code>, in Git) already belongs to everybody who works on this project. That's usually enough. A <b>plugin</b> is for more than that: a parcel with several parts, for several projects.</p>
<div class="tbl"><table><tr><th>Inside</th><th>Example</th></tr><tr><td>Skills</td><td><code>add-stall</code>, <code>release</code></td></tr><tr><td>Helper types</td><td>a reviewer for access rights (Chapter 17)</td></tr><tr><td>Hooks</td><td>format after every change (Chapter 16)</td></tr><tr><td>Connections</td><td>the server for error reports</td></tr><tr><td>A file that describes it</td><td>name, version, author</td></tr></table></div>
<p>A <b>marketplace</b> is a list of such parcels. Mostly simply a Git repository. A company can have its own, and that's the most sensible use of it: everybody gets the same, checked, with a version number.</p>
`
    },
    {
      heading: 'What changes when you share',
      html: `
<ul><li><b>It has to work for others.</b> No paths from your computer, no "as discussed yesterday"</li><li><b>It gets a version and notes.</b> "2.0: add-stall now asks about allergens"</li><li><b>Somebody's responsible for it.</b> Without a name, it'll be outdated in half a year</li><li><b>It's code on other people's computers.</b> Hooks and scripts get reviewed like any other code (Lesson 13.6)</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'plugins-1',
      title: 'From a habit to a parcel',
      instructions: `<p>What's the sensible order?</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['You explain the same procedure for the third time', 'You write a skill, just for you', 'You test it with and without, on real tasks', 'It goes into the project, in Git, for the team', 'A second project would like to have it as well', 'It becomes a plugin with a version and somebody who\'s responsible']
    },
    {
      id: 'plugins-2',
      title: 'Share it how?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the project', 'As a plugin', 'Keep it to yourself'],
      items: [
      { text: 'The skill add-stall, only useful for Market Day', bucket: 'In the project', why: 'That\'s where it belongs' },
      { text: 'Release rules that apply to all six projects of the company', bucket: 'As a plugin', why: 'One place, one version' },
      { text: '"Explain things to me with cooking examples"', bucket: 'Keep it to yourself', why: 'Your taste' },
      { text: 'A reviewer for accessibility that three teams want', bucket: 'As a plugin', why: 'Together with a name for who\'s responsible' },
      { text: 'A skill that you tried out for the first time yesterday', bucket: 'Keep it to yourself', why: 'First test it, then share it' }
    ]
    }
  ],
  quiz: [
    { q: 'When is a skill in the project enough, without a plugin?', options: ['When only this project needs it', 'Never', 'Only for beginners'], answer: 0, explain: 'In Git, everybody has it already.' },
    { q: 'What\'s the most sensible use of a marketplace?', options: ['Installing as many as possible', 'A list of your own company with checked parcels', 'Earning money'], answer: 1, explain: 'The same for everybody, with a version.' },
    { q: 'What happens to shared skills that nobody\'s responsible for?', options: ['They get better by themselves, because everybody adds a little', 'Nothing', 'They go out of date, and nobody dares to change them'], answer: 2, explain: 'A name belongs to it.' }
  ],
  project:
  {
    id: 'plugins-p',
    title: 'Ready to share?',
    instructions: `<p>Check whether your skill is ready for others.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Paths, names or knowledge that only exist on your side', placeholder: '...', rows: 4 }, { label: '2. Who\'d use it? In one project or in several?', placeholder: '...', rows: 4 }, { label: '3. How does it get shared?', placeholder: '...', rows: 4 }, { label: '4. Who looks after it?', placeholder: '...', rows: 4 }, { label: '5. What did the first other person say about it?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else has used it without asking me anything', 'It\'s clear who looks after it'],
    model: `<p><b>Only on my side:</b> a path to my desktop, and "the usual size".</p>
<p><b>Who:</b> Karl, when I'm on holiday.</p>
<p><b>Shared:</b> in the project, .claude/skills.</p>
<p><b>Looks after it:</b> me. Written at the top.</p>
<p><b>Karl said:</b> "What's a poster ratio?" One sentence added.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
