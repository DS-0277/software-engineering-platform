window.LESSONS.push({
  id: 'bottleneck',
  title: 'Finding the bottleneck',
  summary: 'Improving the one step that matters.',
  sections: [
    {
      heading: 'A chain is as strong as its weakest link',
      html: `
<p>Text 10 a week, photo 4 a week, approval 12 a week. How many plants go online? <b>Four.</b> No matter how quickly texts are written. If somebody makes the texts twice as fast, there are still four, plus a larger pile in front of the photo.</p>
<p>The slowest step is called the <b>bottleneck</b> or <b>constraint</b>. Eliyahu Goldratt made a novel out of it in 1984 (<i>The Goal</i>) and called it the <b>theory of constraints</b>:</p>
<ol><li><b>Find</b> the constraint. (Where's the pile? Who's always being waited for?)</li><li><b>Use it well:</b> it mustn't wait for anything or do anything that others could do.</li><li><b>Let everything else follow it:</b> don't produce more in front of it than it can take.</li><li>Only then <b>expand it:</b> help, a machine, a second person.</li><li><b>Begin again.</b> Now it's somewhere else.</li></ol>
`
    },
    {
      heading: 'The most expensive mistake',
      html: `
<p>Improving somewhere other than at the bottleneck feels good and changes nothing. "We've automated the texts!" Congratulations, the pile in front of the camera is growing faster now.</p>
<p>And: anyone who isn't the bottleneck <b>may</b> have nothing to do sometimes. That's not waste. If everybody's always fully busy, the only thing that grows is the pile.</p>
`,
      tip: 'Look for the bottleneck with a simple question to everybody: "Who do you wait for most often?" If three point to the same person, you\'ve found it. And it\'s usually the most hard-working one.'
    }
  ],
  exercises: [
    {
      id: 'bottleneck-1',
      title: 'Everybody\'s fully busy',
      instructions: `<p>A manager: "Noor has nothing to do for two hours. She should write texts in advance." The photo is the bottleneck. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Then she can go home."', why: 'She could. But she could also help.' },
      { text: '"Everybody needs breaks."', why: 'True, but it doesn\'t answer the question.' },
      { text: '"Right, otherwise it\'s a waste."', why: 'The texts would go onto the pile.' },
      { text: '"More texts don\'t bring a single plant online. Can she take something off Lee\'s hands in those two hours?"', why: 'That does.' }
    ],
      answer: 3
    },
    {
      id: 'bottleneck-2',
      title: 'Five steps',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Find the constraint', 'Use it well, take off its hands whatever others can do', 'Let everything else follow it', 'Expand it, with money or people', 'Begin again: where is it now?']
    }
  ],
  quiz: [
    { q: 'Text 10, photo 4, approval 12 per week. How many get finished?', options: ['12', '10', '4', '26'], answer: 2, explain: 'The narrowest place decides.' },
    { q: 'What do you do first when you\'ve found the bottleneck?', options: ['Buy a second machine', 'See to it that it doesn\'t wait and isn\'t doing anything that others could do', 'Speed up the steps before it', 'Work overtime'], answer: 1, explain: 'Use it well first, that costs nothing.' },
    { q: 'The bottleneck has been removed. What now?', options: ['Finished', 'Look for the next one, it\'s somewhere else now', 'Hire more people', 'Go on improving in the same place'], answer: 1, explain: 'There\'s always a narrowest place.' }
  ],
  project:
  {
    id: 'bottleneck-p',
    title: 'Your bottleneck',
    instructions: `<p>Take something that happens regularly with several steps (morning, dinner, invoices).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The steps, and how much each can manage', placeholder: '...', rows: 4 }, { label: '2. Where\'s the pile? That\'s the bottleneck', placeholder: '...', rows: 4 }, { label: '3. What could be taken off its hands, without money?', placeholder: '...', rows: 4 }, { label: '4. Where will it be after that?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve found exactly one', 'My first improvement costs nothing', 'I know where I\'d look next'],
    model: `<p><b>Leaving the house, four people:</b> waking 5 min, bathroom 10 min <b>each</b>, breakfast 10, shoes 3.</p>
<p><b>Pile:</b> in front of the bathroom door. 40 minutes.</p>
<p><b>Take off its hands:</b> Brushing hair, drying hair and looking for clothes don't need a bathroom! There's a mirror in the hall now. From 10 minutes to 5 each.</p>
<p><b>After that:</b> the shoes. More precisely, the one shoe.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
