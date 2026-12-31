window.LESSONS.push({
  id: 'why-motion',
  title: 'Why things move',
  summary: 'Attention, connection and feedback.',
  sections: [
    {
      heading: 'It was there just now',
      html: `
<p>Marek taps "10:15 to Tern". The list is gone, another page is there. Was that forwards? Backwards? Has something broken? Now the same with motion: the row grows and turns into the page. Marek knows: "I'm <b>inside</b> the 10:15 now."</p>
<p>Motion in interfaces isn't a cartoon. It has exactly three jobs:</p>
<ol><li><b>Attention:</b> look here, something has changed.</li><li><b>Connection:</b> where does this come from, where has that gone?</li><li><b>Feedback:</b> I noticed your touch. I'm working. It worked.</li></ol>
<p>If a motion does none of these three, it's decoration. A bit of decoration is allowed, but it's the first thing to go.</p>
`
    },
    {
      heading: 'The eye can\'t help it',
      html: `
<p>In the corner of our eye, we see hardly any details, but we see <b>movement</b> at once. That used to be the tiger. Today it's the flashing banner beside the text you're trying to read. That's why motion is the strongest means of drawing attention, and the most expensive one: it costs somebody else's concentration.</p>
<p><b>One thing moves, everything else is still.</b> And whatever has finished moving stays still.</p>
`
    },
    {
      heading: 'Ask three questions',
      html: `
<p>> - What does the person <b>understand better</b> because of this motion? > - How often do they see it? (Once a year: it may celebrate. 30 times a day: hardly noticeable.) > - What happens <b>without</b> it? (It has to work even so, see Lesson 17.5.)</p>
`,
      tip: 'Record an app with the screen recorder and watch it in slow motion. You\'ll discover motion you\'ve never noticed. That\'s usually the good kind.'
    }
  ],
  exercises: [
    {
      id: 'why-motion-1',
      title: 'What\'s the motion\'s job?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Attention', 'Connection', 'Feedback', 'None'],
      items: [
      { text: 'The bell shakes once when a cancellation comes in', bucket: 'Attention', why: 'Look here.' },
      { text: 'The photo grows out of the gallery and shrinks back into it', bucket: 'Connection', why: 'Where from, where to.' },
      { text: 'The button goes down a little under the finger', bucket: 'Feedback', why: 'I noticed you.' },
      { text: 'The logo turns the whole time', bucket: 'None', why: 'Costs attention and says nothing.' },
      { text: 'The menu slides in from the left, where the menu button is', bucket: 'Connection', why: 'It lives there.' },
      { text: 'Every paragraph flies in while you\'re scrolling', bucket: 'None', why: 'The reader has to wait for text.' }
    ]
    },
    {
      id: 'why-motion-2',
      title: 'A shaking price',
      instructions: `<p>"To make people buy faster, the price shakes every 5 seconds." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Good, motion attracts the eye', why: 'That\'s exactly the problem. They\'re reading the arrival time.' },
      { text: 'It pulls the eye away from what people are deciding, and it won\'t let go', why: 'Motion that never stops is a disturbance. For some people it even makes the page unusable.' },
      { text: 'Better every 10 seconds', why: 'Half as bad.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which three jobs can motion have?', options: ['Attention, connection, feedback', 'Joy, surprise, speed', 'Brand, beauty, and making waiting times appear shorter than they are'], answer: 0, explain: 'Everything else is decoration.' },
    { q: 'Why does a flashing banner disturb you even at the edge?', options: ['Because its colours are too bright', 'Because people have become used to looking at the edges first', 'The corner of the eye reacts to movement'], answer: 2, explain: 'That can\'t be switched off.' },
    { q: 'An action happens 30 times a day. How should its motion be?', options: ['Different every time', 'Hardly noticeable', 'Slow and beautiful, so that people enjoy their work'], answer: 1, explain: 'Celebrating is for rare moments.' }
  ],
  project:
  {
    id: 'why-motion-p',
    title: 'Collect motion',
    instructions: `<p>Look for five motions in apps you use.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The five, with a sentence each', placeholder: '...', rows: 4 }, { label: 'The job of each: attention, connection, feedback, none', placeholder: '...', rows: 4 }, { label: 'Which one had you never noticed before?', placeholder: '...', rows: 4 }, { label: 'Which one annoys you, and why?', placeholder: '...', rows: 4 }, { label: 'Where was one missing?', placeholder: '...', rows: 4 }],
    checklist: ['I looked at one of them in slow motion'],
    model: `<p><b>1.</b> Mail: a deleted message slides out to the side. Connection. <b>2.</b> Clock: the seconds hand. None (it's information itself). <b>3.</b> Heart in the photo app jumps. Feedback. <b>4.</b> Map: the route draws itself. Connection. <b>5.</b> Shop: a banner that slides from the right. Attention, for them, not for me.</p>
<p><b>Never noticed:</b> the message in the mail app moves up a little when others disappear.</p>
<p><b>Annoying:</b> the banner, every time.</p>
<p><b>Missing:</b> when my bank app has finished a transfer, the page simply changes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
