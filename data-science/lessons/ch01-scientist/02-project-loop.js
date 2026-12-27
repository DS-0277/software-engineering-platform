window.LESSONS.push({
  id: 'project-loop',
  title: 'From question to decision',
  summary: 'The steps of a project, and the loops between them.',
  sections: [
    {
      heading: 'A project is a loop',
      html: `
<p>On a slide, a project looks like a straight road: question, data, model, result. Real projects go in circles. You look at the data and find out that the question can't be answered this way. You build a model and learn that one column was wrong all along.</p>
<p>This is normal. What you need is not a straight road but <b>clear stations</b>, so that you know where to go back to.</p>
`
    },
    {
      heading: 'Begin at the end',
      html: `
<p>The first station is the decision, not the data. Ask three things before you open a file:</p>
<ol><li><b>What will be done differently</b>, depending on the answer?</li><li><b>Which answer would change the plan?</b> If none would, the project is not needed.</li><li><b>How good must the answer be?</b> Choosing the colour of a label needs less certainty than closing a shop.</li></ol>
<p>From this you get the smallest useful version: a first answer after two days, even a rough one. It shows whether the longer project is worth it.</p>
`
    },
    {
      heading: 'Write down what you expect',
      html: `
<p>Before you calculate, write one line: <i>"I expect the new lamp to give about 2 cm more."</i> It takes ten seconds and helps twice. If the result is far from it, you either found a mistake or learned something. And nobody, you included, can say later that it was obvious all along.</p>
`,
      tip: 'Most of the time goes into the data: finding, understanding and repairing it. Plan at least half of the project for it, and say so to the people who wait.'
    }
  ],
  exercises: [
    {
      id: 'project-loop-1',
      title: 'From the question to the decision',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask what will be decided with the answer', 'Write down what you expect', 'Get the data and check it', 'Try the simplest method that could work', 'Test the result on something it hasn\'t seen', 'Explain it, with its limits', 'Look later whether the decision worked'],
      explain: 'You will go back a station or two on the way. The order still tells you what must not be skipped.'
    },
    {
      id: 'project-loop-2',
      title: 'Two days in',
      instructions: `<p>You have cleaned half of the data for "why do customers leave?". Now you see that leaving customers are only marked since March. What is the best next step?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Build the model first and mention it at the end.', why: 'Then nobody can choose any more, only be disappointed.' },
      { text: 'Go back to the question: tell Rosa what three months can and can\'t answer, and agree on a smaller one.', why: 'Yes. The loop back is part of the work, and early is cheap.' },
      { text: 'Go on. Three months are better than nothing.', why: 'Perhaps, but someone else should know that before you spend another week.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which station comes first?', options: ['Getting the data', 'The decision that depends on the answer', 'Choosing a method', 'Cleaning'], answer: 1, explain: 'Without a decision you can\'t know which data, how exact, or when to stop.' },
    { q: 'Why write down your expectation before calculating?', options: ['So that you can adjust the data to it', 'So that a surprise is noticed, as a mistake or as news', 'Because clients ask for it', 'To save time later'], answer: 1, explain: 'An unexpected result deserves a second look, and only an expectation makes it unexpected.' },
    { q: '"No possible answer would change our plan." What follows?', options: ['Do the project more carefully', 'Use a stronger model', 'Don\'t do the project', 'Ask for more data'], answer: 2, explain: 'Then it costs time and changes nothing.' }
  ],
  project:
  {
    id: 'project-loop-p',
    title: 'A plan for the lamp',
    instructions: `<p>Juno runs the trial garden. She wants to know whether the new red and blue lamp is worth $900. The seedlings have been growing under it for six weeks.</p>
<p>Write the plan before anyone opens the data.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What will be decided, and by whom?', placeholder: '...', rows: 4 }, { label: 'Which answer would lead to buying, which to not buying?', placeholder: '...', rows: 4 }, { label: 'What do you expect?', placeholder: '...', rows: 4 }, { label: 'What could make the answer wrong?', placeholder: 'Think of the beds, the seeds, the people measuring.', rows: 4 }],
    checklist: ['The decision is named, with the price', 'There is a border: from how many centimetres on is it worth it?', 'My expectation is written down', 'At least one other reason for a difference is named, such as a warmer bed'],
    model: `<p><b>Decision.</b> Juno and Tess decide whether to buy three more lamps for $900 each.</p>
<p><b>Border.</b> Seedlings can be sold about a week earlier if they are 1.5 cm taller. Below that, we don't buy.</p>
<p><b>Expectation.</b> About 2 cm more, from what the seller says, minus some optimism.</p>
<p><b>What could go wrong.</b> The new lamp may hang over the warmest bed. The plants under it may have been taller at the start. Whoever measures knows which lamp is the new one, and may measure kindly.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
