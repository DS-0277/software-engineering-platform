window.LESSONS.push({
  id: 'planning-ahead',
  title: 'Planning ahead',
  summary: 'Predictive work: think it through first, then do it in phases, with a gate between them.',
  sections: [
    {
      heading: 'Some things can\'t be poured twice',
      html: `
<p>Concrete gets hard. When the foundation of the café is poured, it has to be in the right place, with the pipes already in it. Nobody says: "Let's pour a first version and see how people like it."</p>
<p>For work like this you use the <b>predictive</b> way, also called <i>plan-driven</i> or <i>waterfall</i>. You find out early what is wanted, plan the whole path, and then follow it. Changes are possible, but they go through a door with a guard, because each one is expensive.</p>
`
    },
    {
      heading: 'Phases and gates',
      html: `
<p>Predictive projects are cut into <b>phases</b>. Each phase ends with a <b>gate</b>: a short meeting in which somebody with the authority decides to go on, to repair something first, or to stop.</p>
<div class="tbl"><table><tr><th>Phase</th><th>What exists at the end</th><th>Question at the gate</th></tr><tr><td>Idea</td><td>One page: need, size, rough cost</td><td>Is it worth planning?</td></tr><tr><td>Design</td><td>Drawings, permission, a firm price</td><td>Do we build exactly this?</td></tr><tr><td>Building</td><td>A building that is dry and safe</td><td>Can we start working inside?</td></tr><tr><td>Finishing</td><td>Kitchen, tables, checks passed</td><td>Can guests come in?</td></tr></table></div>
<p>A gate is only worth something if "no" is a possible answer. If everybody knows that the project goes on anyway, it is a ceremony with cake.</p>
`
    },
    {
      heading: 'What it is good at, and what it costs',
      html: `
<p><b>It is good at</b> things that are well understood, dangerous or expensive to undo: buildings, bridges, machines, moving a hospital. You know the price early, and many companies can work together, because each of them knows its part.</p>
<p><b>It costs you</b> early learning. The first time real guests sit in the café is at the end. If the plan was built on a wrong idea, for example that people want to eat lunch there, nobody notices for a year.</p>
`,
      tip: 'Planning ahead doesn\'t mean planning everything. Plan as far as you can see, and say aloud where the fog begins. Lesson 8.4 is about that.'
    }
  ],
  exercises: [
    {
      id: 'planning-ahead-1',
      title: 'The gate',
      instructions: `<p>At the gate after the design phase, the kitchen builder's price is missing. All other papers are complete, and Tom's team is waiting. What is an honest decision?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Go on. One missing number doesn\'t matter.', why: 'The kitchen is one of the largest costs. The price is exactly what this gate should check.' },
      { text: 'Stop the project.', why: 'Nothing speaks against the café. Only one piece of information is missing.' },
      { text: 'Let Tom begin with what doesn\'t depend on the kitchen, for at most two weeks, and decide about the rest when the price is there.', why: 'The gate keeps its meaning, and nobody waits for nothing. The limit of two weeks matters: without it, "for now" becomes "forever".' },
      { text: 'Guess the price and write it down as fixed.', why: 'A guess is fine if it is called a guess.' }
    ],
      answer: 2,
      explain: 'A gate has more answers than yes and no. "Yes, up to here" is often the best one.'
    },
    {
      id: 'planning-ahead-2',
      title: 'Can it be undone?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Expensive to undo', 'Cheap to undo'],
      items: [
      { text: 'Pouring the foundation', bucket: 'Expensive to undo', why: '' },
      { text: 'Signing a rent contract for ten years', bucket: 'Expensive to undo', why: '' },
      { text: 'Sending 40,000 printed catalogues', bucket: 'Expensive to undo', why: '' },
      { text: 'The text of a button in the app', bucket: 'Cheap to undo', why: '' },
      { text: 'Where the tables stand', bucket: 'Cheap to undo', why: '' },
      { text: 'The order of the cakes in the glass case', bucket: 'Cheap to undo', why: '' }
    ],
      explain: 'The first group deserves planning ahead. For the second group, trying it out is faster than any discussion.'
    }
  ],
  quiz: [
    { q: 'What is a gate?', options: ['A door on the building site', 'A point where somebody decides whether and how the project goes on', 'A list of all tasks', 'The last day of a project'], answer: 1, explain: 'It only works if stopping is a real option.' },
    { q: 'For which work is planning ahead the best choice?', options: ['For work that nobody understands yet', 'For work that is well understood and expensive to undo', 'For all large projects', 'For all projects with a contract'], answer: 1, explain: 'Size alone doesn\'t decide it. A large project full of unknowns needs more learning on the way.' },
    { q: 'What is the greatest weakness of the predictive way?', options: ['It has too many documents', 'It doesn\'t allow any changes', 'You learn late whether the idea was right', 'It needs an experienced team'], answer: 2, explain: 'Changes are allowed. They are just slow and dear, because so much depends on the plan.' }
  ],
  project:
  {
    id: 'planning-ahead-p',
    title: 'Phases for a move',
    instructions: `<p>Fern & Field moves its storeroom to a larger building. The old one has to be empty on 30 June. Cut the project into phases with gates.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three or four phases, in order', placeholder: '...', rows: 4 }, { label: '2. What exists at the end of each one? Something you can see or hold', placeholder: '...', rows: 4 }, { label: '3. The question at each gate, and who answers it', placeholder: '...', rows: 4 }, { label: '4. What would make you say no at the second gate?', placeholder: '...', rows: 4 }],
    checklist: ['Every phase ends with a result, not with an activity', 'Each gate has a question that could be answered with no', 'The person who decides has the authority to do so', 'What can\'t be undone comes after a gate, not before'],
    model: `<p><b>1. Find.</b> Result: two buildings we could rent, with prices. Gate: Is one of them good enough to pay for plans? (Rosa)</p>
<p><b>2. Prepare.</b> Result: a contract that is ready to sign, a plan of the shelves, a price from the moving company. Gate: Do we sign? (Rosa and Tess). <b>I would say no</b> if the floor can't carry the heavy pallets, or if the moving company can't come before 25 June.</p>
<p><b>3. Move.</b> Result: everything is on the new shelves, and the list agrees with what is there. Gate: Can the old building be emptied? (Omar)</p>
<p><b>4. Leave.</b> Result: keys handed over, last bill paid.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
