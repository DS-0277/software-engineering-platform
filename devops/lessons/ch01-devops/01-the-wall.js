window.LESSONS.push({
  id: 'the-wall',
  title: 'The wall between building and running',
  summary: 'Why teams that only build and teams that only run slow each other down, and what DevOps changes.',
  sections: [
    {
      heading: 'Two teams, two goals',
      html: `
<p>Imagine a harbour with two sides. On one side, shipbuilders finish a new boat every week and want it on the water. On the other side, the harbour crew keeps the water safe and calm, and every new boat is a risk to that calm.</p>
<p>Many companies work exactly like this. <b>Development</b> writes the software and is rewarded for change. <b>Operations</b> runs the software and is rewarded for stability. Between them stands a wall: finished work is thrown over, and problems are thrown back.</p>
<p>Neither team is lazy or wrong. Each one does its own job well. The trouble is the wall.</p>
`
    },
    {
      heading: 'What the wall costs',
      html: `
<ul><li><b>Waiting.</b> A finished change waits for the next release day, for a form, for the one person who knows the server.</li><li><b>Big releases.</b> Because releasing is painful, people do it rarely. So each release holds months of changes, and when something breaks nobody knows which change did it.</li><li><b>Lost knowledge.</b> The people who fix an outage at night never saw the code. The people who wrote the code never hear about the outage.</li><li><b>Blame.</b> "It works on my machine" meets "your release broke production".</li></ul>
<p>The strange part is that big, rare, careful releases are <b>more</b> dangerous than small, frequent ones. A release with one change in it is easy to understand, easy to test and easy to undo.</p>
`
    },
    {
      heading: 'What DevOps changes',
      html: `
<p><b>DevOps</b> is a way of working in which the people who build software also share the work of running it, supported by automation that makes releases small, boring and frequent.</p>
<p>It is not a tool you can buy. It is three habits that feed each other:</p>
<div class="tbl"><table><tr><th>Habit</th><th>What it means</th></tr><tr><td>Shared ownership</td><td>The team that builds a service also cares how it behaves in production</td></tr><tr><td>Automation</td><td>Machines do the repeated steps: testing, packaging, releasing, building servers</td></tr><tr><td>Learning</td><td>Everything is measured, and every failure teaches the whole team something</td></tr></table></div>
<p>"DevOps engineer" is also a job title. Such a person usually builds the automation and the platform that let everyone else release safely. This course teaches both the way of working and the tools of that job.</p>
`,
      tip: 'When you hear "our DevOps team does the releases", ask who gets woken up when a release breaks. If builders never do, the wall is still there. It just has a new name.'
    }
  ],
  exercises: [
    {
      id: 'the-wall-1',
      title: 'The quiet Thursday',
      instructions: `<p>A shop releases once every three months, always on a Thursday night. The last release held 214 changes. Orders stopped for four hours, because it took that long to find the change that broke them.</p>
<p>What would help most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Release once every six months, so that there is more time to test', why: 'The next release would hold twice as many changes and be twice as hard to understand.' },
      { text: 'Release small groups of changes often, with automated tests', why: 'When a release holds three changes, there are only three suspects.' },
      { text: 'Ask operations to approve every line of code', why: 'Operations did not write the code. This adds waiting and moves the blame around.' },
      { text: 'Forbid releases on Thursdays', why: 'The day was never the problem. The size was.' }
    ],
      answer: 1,
      hint: 'Ask yourself how many suspects there were.'
    },
    {
      id: 'the-wall-2',
      title: 'Which side of the wall?',
      instructions: `<p>Put each sentence on the side where it is usually heard when a wall separates the teams.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Building', 'Running', 'Working together'],
      items: [
      { text: 'The feature was done three weeks ago.', bucket: 'Building', why: 'Done, but not released. Waiting is the most common cost of the wall.' },
      { text: 'It works on my machine.', bucket: 'Building', why: 'The builder\'s machine and the server are different, and nobody owns the difference.' },
      { text: 'No changes before the holidays, please.', bucket: 'Running', why: 'Change is where the risk comes from, so a team that is judged on calm avoids it.' },
      { text: 'The disk filled up again last night.', bucket: 'Running', why: 'Builders may never hear about it, although their log lines filled the disk.' },
      { text: 'We release ten times a day, and each release is tiny.', bucket: 'Working together', why: 'Small releases need both sides: code that is ready and a safe way to ship it.' },
      { text: 'The team that wrote it is on call for it.', bucket: 'Working together', why: 'Whoever feels the pain of a bad release has a reason to prevent the next one.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why does a wall between teams lead to large releases?', options: ['Large releases are cheaper to test', 'Releasing hurts, so people do it rarely, and changes pile up in between', 'Operations can only install large files', 'Large releases are required by law'], answer: 1, explain: 'Pain leads to rare releases, and rare releases are large. Large releases hurt more, so the circle closes.' },
    { q: 'What is DevOps?', options: ['A program that deploys software', 'A new name for the operations team', 'A way of working in which building and running are shared and automated', 'A certificate for system administrators'], answer: 2, explain: 'Tools help, but the core is shared ownership, automation and learning.' },
    { q: 'A release holds one small change and it breaks the site. What is the advantage over a release with 200 changes?', options: ['Small releases never break anything', 'The cause is obvious and the change is easy to undo', 'Customers do not notice small releases', 'Tests are not needed'], answer: 1, explain: 'Small releases still fail sometimes. They just fail in a way that is quick to understand and repair.' }
  ],
  project:
  {
    id: 'the-wall-p',
    title: 'Draw the path of one change',
    instructions: `<p>Think of a team you know: at work, at school, in a club, or an app you use every day. Follow <b>one</b> small change from idea to user.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The change', placeholder: 'For example: fix a wrong price on the menu', rows: 4 }, { label: 'The steps it goes through', placeholder: 'List every step and who does it', rows: 4 }, { label: 'Where it waits, and for whom', placeholder: 'Waiting is usually longer than working', rows: 4 }, { label: 'One wall you would take down first', placeholder: 'Say what you would do instead', rows: 4 }],
    checklist: ['I listed the steps in order', 'I marked at least two places where the change waits', 'My first improvement removes waiting, not only effort'],
    model: `<p><b>The change:</b> a baker tells the café that the cinnamon bun now costs 3.40.</p>
<p><b>The steps:</b> the manager writes an email. A developer changes one number. A tester checks it on Tuesday, because Tuesday is test day. The release goes out with everything else at the end of the month, by hand, by the one person who has the server password.</p>
<p><b>Where it waits:</b> two days for the email to be read, up to a week for test day, and up to a month for the release. The work itself takes five minutes.</p>
<p><b>First wall to take down:</b> let an automatic test check every change, and let the team release a single change on any day. The waiting shrinks from a month to an hour.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
