window.LESSONS.push({
  id: 'run-system',
  title: 'Running the system',
  summary: 'Requests, versions, changes, retirement.',
  sections: [
    {
      heading: 'A product for colleagues',
      html: `
<p>The system is live. On Monday, Mai writes: "I need a button with two lines." On Tuesday, the machine team: "The field is too small for gloves." On Wednesday, somebody changes the card, and in the staff app all the rows jump. <b>A design system is a product. Its users are your colleagues.</b></p>
`
    },
    {
      heading: 'Version numbers',
      html: `
<p><b>4.2.1</b> is read as: major, minor, patch (semantic versioning, "semver").</p>
<ul><li><b>Patch</b> (4.2.<b>1</b>): something's repaired. Take it, nothing breaks.</li><li><b>Minor</b> (4.<b>2</b>.0): something new. The old things keep working.</li><li><b>Major</b> (<b>4</b>.0.0): something works <b>differently from before</b>. Read the instructions for the move.</li></ul>
<p>And beside it, a <b>changelog</b> in words that people understand: "New: button with two lines. Repaired: focus frame on the machine. Out of date: <code>box</code>, please use <code>card</code>. Goes in June."</p>
`
    },
    {
      heading: 'What happens with requests?',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>If yes</th><th>If no</th></tr><tr><td>Does something like it exist already?</td><td>show it</td><td>go on</td></tr><tr><td>Do at least two teams need it?</td><td>build it into the system</td><td>build it in the product, with our tokens</td></tr><tr><td>Can it be a variant?</td><td>variant</td><td>new component</td></tr></table></div>
<p><b>A "no" is a good answer if it comes with a way:</b> "Build it with you, with our tokens. If the machine team needs it too, we'll take it in."</p>
`
    },
    {
      heading: 'Who does it?',
      html: `
<p>Small companies: two people, a fixed half-day per week. Large ones: a team. Three models: a <b>central</b> team, one team that <b>lends</b> its library to others, or <b>representatives from every team</b>. Mixed forms are normal. What always matters: a <b>name</b>, a <b>place for questions</b>, and a <b>fixed time</b>.</p>
`
    },
    {
      heading: 'How do you see whether it works?',
      html: `
<ul><li><b>Usage:</b> what share of the buttons in the products come from the system?</li><li><b>Detached parts:</b> where, and why?</li><li><b>Time:</b> how long does a new page take, before and after?</li><li><b>Satisfaction:</b> ask the teams twice a year.</li></ul>
`,
      tip: 'Celebrate deleting. "This month, we got rid of 14 old buttons" is better news than "3 new components".'
    }
  ],
  exercises: [
    {
      id: 'run-system-1',
      title: 'Six requests in one week',
      instructions: `<p>Sort the requests: what goes into the system, what does the product team build itself with our tokens, and what exists already?</p>`,
      kind: 'wall',
      notes: `r1 | Button with two lines | butter | wanted by app and machine
r2 | Field for gloves, 72 high | butter | wanted by machine and staff tablets
r3 | "Something like a hint at the top, in yellow" | sky | website
r4 | Snowflakes for the Christmas page | blush | marketing, four weeks
r5 | A box with a question and two buttons | sky | app
r6 | Map with moving ferries | peach | only the harbour's display`,
      groups: ['Into the system', 'Build it yourself', 'Exists already'], fixed: true,
      goals: [
      { t: 'What two teams need goes into the system', f: function (s, h) { return (h.of('r1') === 'Into the system' && h.of('r2') === 'Into the system'); } },
      { t: 'What only one team needs, it builds itself', f: function (s, h) { return (h.of('r4') === 'Build it yourself' && h.of('r6') === 'Build it yourself'); } },
      { t: 'What\'s already there under another name gets shown', f: function (s, h) { return (h.of('r3') === 'Exists already' && h.of('r5') === 'Exists already'); } }
    ],
      done: 'Two of six are already there. That\'s normal, and a sign that people don\'t find the guidance.',
      hint: 'A yellow hint at the top is the component "Message", kind "warning". A box with a question is the dialog.',
      solution: `r1 r2 -> Into the system
r4 r6 -> Build it yourself
r3 r5 -> Exists already`
    },
    {
      id: 'run-system-2',
      title: 'Somebody asks for a purple button for the summer campaign',
      instructions: `<p>Only marketing needs it, for six weeks. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Of course, new variant!"', why: 'It\'ll still be there in 2031.' },
      { text: '"Build it on the campaign page, with our distances and sizes. It doesn\'t go into the system."', why: 'A way, without a burden.' },
      { text: '"No."', why: 'Then they\'ll build it anyway, but with other distances.' }
    ],
      answer: 1
    },
    {
      id: 'run-system-3',
      title: 'A component goes into retirement',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The new solution is finished and explained', 'The old one\'s marked as "out of date", with a pointer to the new one', 'The changelog and the chat name a date', 'The teams switch over, somebody helps', 'The old one\'s deleted in the next major version']
    }
  ],
  quiz: [
    { q: 'Something works differently from before, and the teams have to change their code. Which number goes up?', options: ['The last one (patch)', 'The middle one (minor)', 'The first one (major)'], answer: 2, explain: '3.4.1 becomes 4.0.0.' },
    { q: 'Only one team needs a special button. What\'s a good answer?', options: ['It goes into the system, so that everything\'s in one place and nobody has to look for it', '"Build it with you, with our tokens. If others need it, we\'ll take it in."', '"No, and please don\'t ask again."'], answer: 1, explain: 'No, with a way.' },
    { q: 'Who are the users of a design system?', options: ['The colleagues who design and build with it', 'The passengers', 'Nobody, since it\'s a collection of rules'], answer: 0, explain: 'So treat it like a product: ask, test, repair.' }
  ],
  project:
  {
    id: 'run-system-p',
    title: 'Rules for your system',
    instructions: `<p>Describe how changes would happen in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who decides, when, where do people ask?', placeholder: '...', rows: 4 }, { label: 'Three requests: what do you say to each?', placeholder: '...', rows: 4 }, { label: 'An entry in the changelog, in words that people understand', placeholder: '...', rows: 4 }, { label: 'How does something go into retirement?', placeholder: '...', rows: 4 }, { label: 'Which two numbers do you watch?', placeholder: '...', rows: 4 }],
    checklist: ['Every "no" shows a way'],
    model: `<p><b>Decides:</b> Jo and Alex, first Sunday in the month.</p>
<p><b>Requests:</b> "Bin tag for batteries": yes, a variant. "Christmas decoration": no, but in the welcome picture. "Row for guests": first look whether two houses need it.</p>
<p><b>Changelog 1.3.0:</b> "New: tag for batteries. Out of date: <code>green-row</code>, please take <code>day-row-done</code>. Goes in March."</p>
<p><b>Numbers:</b> detached parts, age of the oldest open request.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
