window.LESSONS.push({
  id: 'fidelity',
  title: 'Low, mid and high fidelity',
  summary: 'Wireframe, mockup and prototype: what each is for, and when.',
  sections: [
    {
      heading: 'Four words that get mixed up',
      html: `
<p>"Can you send me the prototype?" says Grace and means a picture. "The wireframe is too green," says Priya. Before you go on, sort out the words:</p>
<ul><li><b>Sketch:</b> by hand, minutes, for thinking.</li><li><b>Wireframe:</b> the plan. Content, order, size. Grey.</li><li><b>Mockup:</b> the picture of the finished look. Colours, typeface, real content. But a <b>picture</b>: nothing happens when you click.</li><li><b>Prototype:</b> something you can <b>use</b>. Can be made of paper, of wireframes or of mockups. What matters is: click, and something happens.</li></ul>
<p>So a prototype isn't the step after a mockup. It answers another question: "How does it behave?" and not "How does it look?"</p>
`
    },
    {
      heading: 'Fidelity',
      html: `
<p><b>Fidelity</b> says how close a draft comes to the finished thing.</p>
<div class="tbl"><table><tr><th></th><th>Low</th><th>Mid</th><th>High</th></tr><tr><td>Looks like</td><td>paper, boxes</td><td>tidy, grey, real texts</td><td>the finished product</td></tr><tr><td>Takes</td><td>minutes</td><td>an hour</td><td>a day and more</td></tr><tr><td>Good question</td><td>Is the idea right?</td><td>Is everything there, in the right order?</td><td>Does it look right? Is it readable?</td></tr><tr><td>Feedback you get</td><td>"I'd do it quite differently"</td><td>"The return ferry is missing"</td><td>"Could the green be a bit darker?"</td></tr></table></div>
<p>The last row is the most important. <b>The degree of finish decides which feedback you get.</b> Show a high-fidelity mockup too early, and you'll talk about colours, although the idea's wrong.</p>
`
    },
    {
      heading: 'Which one when?',
      html: `
<p>Take the <b>lowest</b> fidelity that answers your question:</p>
<ol><li>"Is this idea any good at all?" Sketch or storyboard.</li><li>"Do people find the way?" Clickable wireframes.</li><li>"Is the text legible in the sun? Does it look trustworthy?" Mockup on a real phone.</li><li>"Does the pause feel right?" Real code.</li></ol>
<p>Not every screen has to go through all the stages. If there's already a design system (Chapter 28), you can go from the sketch straight to the finished parts, because the look has been settled.</p>
`,
      tip: 'If you have to show something finished-looking early, put "DRAFT" on it and begin with: "Today it\'s about the order, not about the look."'
    }
  ],
  exercises: [
    {
      id: 'fidelity-1',
      title: 'Which one do you need?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Sketch', 'Wireframe', 'Mockup', 'Prototype'],
      items: [
      { text: 'Six ideas for the start page before lunch', bucket: 'Sketch', why: 'Quick and many.' },
      { text: 'The team should check whether all the contents are there', bucket: 'Wireframe', why: 'Without distraction through colours.' },
      { text: 'Henrik tests whether the text is legible in sunlight', bucket: 'Mockup', why: 'Only the real look answers that.' },
      { text: 'Five people should buy a ticket on their own', bucket: 'Prototype', why: 'They have to be able to click.' },
      { text: 'Grace wants to show the board what it\'ll look like', bucket: 'Mockup', why: 'A picture is enough.' },
      { text: 'Does the pause of three seconds feel too long?', bucket: 'Prototype', why: 'You have to experience it.' }
    ]
    },
    {
      id: 'fidelity-2',
      title: 'Grace wants "the finished design" on Thursday',
      instructions: `<p>The idea hasn't been tested yet. What do you show?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wireframes to click through, and one single screen as a mockup', why: 'Grace sees the direction and the look, and the way stays open.' },
      { text: 'Nothing, it\'s too early', why: 'Then Grace decides without you.' },
      { text: 'The finished-looking mockup, to impress', why: 'On Friday the idea is considered decided.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s a mockup?', options: ['Something you can click through', 'A picture of the finished look', 'A grey plan that shows the order of the contents on a screen'], answer: 1, explain: 'High fidelity, but nothing happens when you click.' },
    { q: 'What makes a prototype a prototype?', options: ['You can use it, and something happens', 'It looks finished', 'It was made after the mockup, and before the programming begins'], answer: 0, explain: 'It can also be made of paper.' },
    { q: 'You show a perfect-looking draft of an untested idea. What feedback will you get?', options: ['None, because people are impressed', 'A thorough discussion of whether the idea solves the right problem', 'Remarks about colours and corners'], answer: 2, explain: 'The degree of finish decides what people talk about.' }
  ],
  project:
  {
    id: 'fidelity-p',
    title: 'Three stages of one screen',
    instructions: `<p>Choose one of your screens, and make it on paper in three stages: sketch, tidy wireframe with real texts, and coloured mockup.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which screen? How long did each stage take?', placeholder: '...', rows: 4 }, { label: 'Show each to one person: what did they say about the sketch?', placeholder: '...', rows: 4 }, { label: 'About the wireframe?', placeholder: '...', rows: 4 }, { label: 'About the mockup?', placeholder: '...', rows: 4 }, { label: 'What do you learn about the right moment for each?', placeholder: '...', rows: 4 }],
    checklist: ['I showed them to three different people, or in this order'],
    model: `<p><b>"Whose turn is it?"</b> 2, 15 and 50 minutes.</p>
<p><b>Sketch:</b> "Why not simply a list on the door?" (Ouch. Good question.)</p>
<p><b>Wireframe:</b> "How do I say that I've done it?" The button was missing.</p>
<p><b>Mockup:</b> "Nice! Can I have it in blue?"</p>
<p><b>Learned:</b> the most valuable comment came for the thing that took two minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
