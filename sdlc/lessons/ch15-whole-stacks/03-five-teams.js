window.LESSONS.push({
  id: 'five-teams',
  title: 'Five teams, five answers',
  summary: 'Startup, bank, hospital, game studio and internal tool.',
  sections: [
    {
      heading: 'The same table, five winners',
      html: `
<p>Now you'll see why nobody can name "the best stack". Five teams come to you. The candidates are always the same. The <b>needs</b> aren't.</p>
<p>For each of them:</p>
<ol><li>Read what's fixed.</li><li>Rule out what fails.</li><li>Set the weights the way <b>this</b> team would.</li><li>Choose and say why.</li></ol>
`
    },
    {
      heading: 'The most important sentence',
      html: `
<p>Look at the winners at the end. None of the five would be happy with the stack of another. That's the whole secret of choosing a stack: <b>not "What's good?" but "Good for whom, for what, for how long?"</b></p>
`,
      tip: 'When somebody says "At X they use Y", ask: "How many people, what for, and since when?" Only then does it tell you something.'
    }
  ],
  exercises: [
    {
      id: 'five-teams-1',
      title: 'Team 2: the bank',
      instructions: `<p>A new system for loans. 40 developers, 30 of them with Java. An inspector comes every year, and the system has to run for 15 years. The rules: every step can be proven, and two people approve each change.</p>`,
      kind: 'stack',
      from: 'whole', only: ['next', 'spring', 'dotnet', 'lamp', 'low'], can: ['out', 'weight', 'pick'],
needs: [
  { id: 'java', t: '30 of the 40 developers can go on working in Java', no: { next: 'TypeScript would be new for 30 people.', dotnet: 'Close to Java, but everything that\'s there already, tools, rules and services, would have to be made new.', lamp: 'PHP would be new for nearly everybody.' } },
  { id: 'proof', t: 'Every change can be proven, tested by itself, and approved by two people', no: { low: 'What was clicked together can hardly be compared, tested or approved line by line.' } }
],
weights: { quick: 3, hire: 0, long: 0, cheap: 3, free: 3 },
      goals: [
      { t: 'Four fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Calm for ten years" gets 5, "Quick first version" at most 2', f: function (s, h) { return (h.weight('long') === 5 && h.weight('quick') <= 2); } },
      { t: 'The right one is chosen', f: function (s, h) { return (h.pick === 'spring'); } }
    ],
      solution: `out next java
out dotnet java
out lamp java
out low proof
weight long 5
weight hire 4
weight quick 1
pick spring`
    },
    {
      id: 'five-teams-2',
      title: 'Team 3: the hospital',
      instructions: `<p>A program for the wards: beds, medicines, handovers. <b>All computers run Windows, all accounts are with Microsoft</b>, and it has to work with the devices on the ward. The IT department (six people) knows C#.</p>`,
      kind: 'stack',
      from: 'whole', only: ['next', 'spring', 'dotnet', 'django', 'unity', 'low'], can: ['out', 'weight', 'pick'],
needs: [
  { id: 'win', t: 'A Windows program that talks to scanners and scales on the ward and signs people in with their Microsoft account', no: { next: 'A web page can hardly reach the devices on the ward.', django: 'Pages from a server can hardly reach the devices on the ward.', low: 'It can do the accounts, but not the special devices.', unity: 'For games.' }, yes: { dotnet: 'At home exactly there.' } },
  { id: 'six', t: 'The six people of the IT department can look after it for ten years', no: { spring: 'It would work, but Java would be new to all six.' }, yes: { dotnet: 'C# is what they know.' } }
],
weights: { quick: 0, hire: 0, long: 0, cheap: 0, free: 0 },
      goals: [
      { t: 'Five fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Calm for ten years" counts at least 4', f: function (s, h) { return (h.weight('long') >= 4); } },
      { t: 'The right one is chosen', f: function (s, h) { return (h.pick === 'dotnet'); } }
    ],
      ask: [
      { q: 'Which phase needs far more time here than at the start-up?', options: [['None, software is software', 'Tell that to the patient.'], ['Choosing the colours', 'Not really.'], ['Testing and proving: a wrong dose is worse than a slow page', 'Lesson 2.8: how much can go wrong decides how strict the way is.']], answer: 2 }
    ],
      solution: `out next win
out django win
out low win
out unity win
out spring six
weight long 5
weight hire 3
pick dotnet`
    },
    {
      id: 'five-teams-3',
      title: 'Team 4: the game studio',
      instructions: `<p>Five people build a game about a mole who digs a garden. It's to run on PC and a console, with physics, sound and a controller.</p>`,
      kind: 'stack',
      from: 'whole', only: ['next', 'unity', 'dotnet', 'django'], can: ['out', 'pick'],
needs: [
  { id: 'fps', t: '60 pictures a second with light, physics and sound, also on a console', no: { next: 'Small games work in the browser, but not on the console.', dotnet: 'The language C# would fit, but physics, light and console are missing. They\'d have to build an engine first.', django: 'It sends pages, it doesn\'t draw moles.' }, yes: { unity: 'That\'s exactly what an engine is for.' } }
],
      goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'The right one is chosen', f: function (s, h) { return (h.pick === 'unity'); } }
    ],
      ask: [
      { q: 'And for the list of high scores on the internet?', options: [['That has to be done in the engine too', 'It\'s a small web page with a database.'], ['A small backend beside it, or a ready-made one', 'One product may have two stacks if the parts have different needs.'], ['Leave it out', 'The mole is offended.']], answer: 1 }
    ],
      solution: `out next fps
out dotnet fps
out django fps
pick unity`
    },
    {
      id: 'five-teams-4',
      title: 'Team 5: the internal tool',
      instructions: `<p>14 people in an office book rooms and enter holidays. Nobody can program. There's a Microsoft licence for everybody already. It should be ready <b>next week</b>.</p>`,
      kind: 'stack',
      from: 'whole', only: ['next', 'spring', 'django', 'low', 'lamp'], can: ['out', 'weight', 'pick'],
needs: [
  { id: 'week', t: 'It\'s ready in a week, and the office can change it by itself', no: { next: 'Somebody would have to be able to program, also later.', spring: 'A cathedral for 14 people.', django: 'Quick for developers. There are none here.', lamp: 'Somebody would have to look after it. Who?' }, yes: { low: 'Clicked together from finished parts, and the licence is there.' } }
],
weights: { quick: 0, hire: 0, long: 0, cheap: 0, free: 0 },
      goals: [
      { t: 'Four fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Goes its own way" isn\'t important here: at most 1', f: function (s, h) { return (h.weight('free') <= 1 && h.weight('quick') >= 4); } },
      { t: 'The right one is chosen', f: function (s, h) { return (h.pick === 'low'); } }
    ],
      solution: `out next week
out spring week
out django week
out lamp week
weight quick 5
weight cheap 3
weight free 0
pick low`
    }
  ],
  quiz: [
    { q: 'Why do five teams choose five different stacks?', options: ['Because nobody knows the right one', 'Because their needs, people and time are different', 'Out of habit'], answer: 1, explain: '"Good for whom, for what, for how long?"' },
    { q: 'What weighs most for a bank?', options: ['A quick first version', 'Calm for many years, proof, and the people who are there', 'The newest technology'], answer: 1, explain: 'With the start-up it\'s just the other way round.' },
    { q: 'May one product have two stacks?', options: ['Yes, if its parts have really different needs', 'No, never', 'Yes, as many as possible'], answer: 0, explain: 'Game and high score list. But each further stack wants care.' }
  ],
  project:
  {
    id: 'five-teams-p',
    title: 'The sixth team',
    instructions: `<p>Invent a sixth team, or take a real one: a school, a farm, a radio station, an authority.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who are they, what do they need, for how long?', placeholder: '...', rows: 4 }, { label: '2. Two needs that rule something out', placeholder: '...', rows: 4 }, { label: '3. The weights: what counts most, what least?', placeholder: '...', rows: 4 }, { label: '4. The stack, in four layers', placeholder: '...', rows: 4 }, { label: '5. Which of the five teams is the closest to them, and what\'s different?', placeholder: '...', rows: 4 }],
    checklist: ['The needs aren\'t about technology', 'There\'s a "least"', 'The team could look after it'],
    model: `<p><b>A radio station</b>, eight people, wants listeners to be able to send voice messages.</p>
<p><b>Needs:</b> recording on the phone without installing an app. The editors can sort and cut without the internet of others being involved.</p>
<p><b>Most:</b> quick. <b>Least:</b> calm for ten years, it's for one summer.</p>
<p><b>Stack:</b> web page (Django), PostgreSQL, storage for files, a ready platform.</p>
<p><b>Closest:</b> the start-up. Different: they aren't looking for customers, they've got them.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
