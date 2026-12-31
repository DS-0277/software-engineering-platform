window.LESSONS.push({
  id: 'whiteboard-task',
  title: 'The whiteboard task',
  summary: 'A clear order in 45 minutes.',
  sections: [
    {
      heading: '"Design a lift for a building with 100 floors"',
      html: `
<p>Many companies give a task that you solve in front of them: 45 minutes, a board, two people watching. Nobody expects a finished design. They want to see <b>how you think when you don't know something</b>. Whoever begins to draw after 30 seconds has usually already lost.</p>
`
    },
    {
      heading: 'What the others write down',
      html: `
<div class="tbl"><table><tr><th>Good</th><th>Not good</th></tr><tr><td>Asks before drawing</td><td>Draws immediately</td></tr><tr><td>Says assumptions aloud: "I assume that ..."</td><td>Silence for ten minutes</td></tr><tr><td>Chooses a person and a moment</td><td>"For everybody"</td></tr><tr><td>Several ideas, then a reasoned choice</td><td>The first idea, defended</td></tr><tr><td>Thinks of errors, of people without sight, of children</td><td>Only the sunny way</td></tr><tr><td>Reacts to objections: "Good point, then ..."</td><td>"Yes, but ..."</td></tr><tr><td>Sums up at the end</td><td>"Yes, that's it, I think"</td></tr></table></div>
`
    },
    {
      heading: 'The first five minutes',
      html: `
<p>Good questions are half the battle: <i>Who uses it? What's going wrong today? What does it have to achieve for you? What's fixed (technology, money, place)? How will we notice that it's good?</i> If the answer is "You decide", then say: <b>"All right, then I'll assume ..."</b> and write it on the board.</p>
`
    },
    {
      heading: 'If you get stuck',
      html: `
<ul><li><b>Aloud:</b> "I've got two possibilities here, and don't know yet which one's better. Let me look at both."</li><li><b>Go back</b> to the person: "What does the mother need at this moment?"</li><li><b>Ask:</b> "Does that go in the right direction?" They aren't enemies. Most of them want you to succeed.</li></ul>
`
    },
    {
      heading: 'The 100 floors',
      html: `
<p>An example of thinking: <i>Who's going up? Residents, visitors, the post. When does it hurt? At 8 o'clock, 200 people at once. Goal: nobody waits longer than 60 seconds. Ideas: more lifts; choose the floor outside, so that people going the same way travel together; certain lifts for certain floors.</i> The solution may lie <b>before</b> the lift, and not in it. This kind of sentence is remembered.</p>
`,
      tip: 'Practise with a friend, a kitchen timer and a large sheet of paper. Three times. Swap roles as well: whoever has watched once understands what matters.'
    }
  ],
  exercises: [
    {
      id: 'whiteboard-task-1',
      title: 'In which order?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask, and write down assumptions', 'Choose a person and their moment', 'Set the goal', 'Sketch several ideas', 'Work out one: flow, then screens', 'Look for errors and people who are excluded', 'Sum up, and say what\'s open']
    },
    {
      id: 'whiteboard-task-2',
      title: 'After 20 minutes, one of them says: "And what about blind people?"',
      instructions: `<p>You haven't thought of that.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"There are only a few of them in this building."', why: 'How do you know?' },
      { text: '"That\'d be the next version."', why: 'Then they\'re out.' },
      { text: '"Good point. My solution depends on the display. What if each floor could be felt and heard? Then ..."', why: 'Taken up and thought further.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What do people want to see in a whiteboard task?', options: ['A finished and beautiful design', 'How you think, ask and decide', 'How many of the usual methods you can name by heart, in the right order'], answer: 1, explain: 'Nobody expects a finished product.' },
    { q: '"You decide," is the answer to your question. What do you do?', options: ['Make an assumption, say it aloud and write it down', 'Ask the same question again', 'Leave the point open and hope that nobody will ask you about it later on'], answer: 0, explain: '"All right, then I\'ll assume ..."' },
    { q: 'You get stuck. What helps?', options: ['Staying silent until the idea comes', 'Beginning again from the start with an entirely different idea, without saying anything', 'Thinking aloud, and going back to the person'], answer: 2, explain: 'They want to see how you get on.' }
  ],
  project:
  {
    id: 'whiteboard-task-p',
    title: 'A run-through',
    instructions: `<p>Do it once for real: choose a task, start the clock, write or draw on paper. Then fill this in.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The task, and your assumptions', placeholder: '...', rows: 4 }, { label: 'Person, moment, goal', placeholder: '...', rows: 4 }, { label: 'Three ideas, one sentence each. Which one, why?', placeholder: '...', rows: 4 }, { label: 'The flow of the chosen one', placeholder: '...', rows: 4 }, { label: 'What goes wrong, who\'s excluded?', placeholder: '...', rows: 4 }, { label: 'What would you do differently in the next round?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve thought aloud, even if nobody was listening'],
    model: `<p><b>A letterbox for 60 flats.</b> Assumptions: parcels too, the postwoman comes at 11.</p>
<p><b>Person:</b> a resident who works until 19:00. <b>Moment:</b> the parcel's "with a neighbour", but with which one? <b>Goal:</b> every parcel is found within a minute.</p>
<p><b>Ideas:</b> compartments with a code; a board "Your parcel's with ..."; one flat as a parcel station. <b>Chosen:</b> compartments, because nobody has to be at home.</p>
<p><b>Goes wrong:</b> compartment full, code lost, no phone. So also a key.</p>
<p><b>Next time:</b> I began to draw after four minutes. Too early.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
