window.LESSONS.push({
  id: 'story-maps',
  title: 'Story maps and roadmaps',
  summary: 'The big picture and honest release plans.',
  sections: [
    {
      heading: 'A list has no picture',
      html: `
<p>A backlog of 80 items is like a book as a pile of single sentences. You can't see how they belong together. Jeff Patton's <b>story map</b> spreads them out:</p>
<ul><li><b>At the top, from left to right:</b> what the person does, in the order in which it happens. <i>Find, choose, order, pay, collect, care for.</i> That's the backbone.</li><li><b>Below each step, from top to bottom:</b> the stories for it, the most important at the top.</li><li><b>Lines across:</b> each line is a <b>release</b>: everything above it works together from beginning to end.</li></ul>
<p>The first line cuts out the thinnest thing that works: a little of every step, instead of one step to perfection. It's sometimes called the <i>walking skeleton</i>.</p>
`
    },
    {
      heading: 'Honest roadmaps',
      html: `
<p>A <b>roadmap</b> shows where things are going. The mistake: 18 months with exact dates for things nobody has thought about yet. Better are <b>Now, Next, Later</b>:</p>
<div class="tbl"><table><tr><th>Now (being built)</th><th>Next (thought about)</th><th>Later (direction)</th></tr><tr><td>Order and collect on Mill Lane</td><td>Message, cancelling, second shop</td><td>Care tips, paying, delivery?</td></tr></table></div>
<p>The further away, the coarser. And best of all, write down <b>outcomes</b> instead of functions: "Nobody drives for nothing any more" instead of "Availability display V2".</p>
<p>If somebody <i>needs</i> a date, there's one: as a range with a probability (Lesson 18.3), and preferably for one release, not for twenty functions.</p>
`,
      tip: 'Read the top row of the map aloud as a story: "First you ..., then you ..., then ...". If you get stuck, a step is missing. It\'s found in two minutes, and otherwise in May.'
    }
  ],
  exercises: [
    {
      id: 'story-maps-1',
      title: 'Where does it belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Now', 'Next', 'Later'],
      items: [
      { text: 'Order and collect on Mill Lane, in progress since Monday', bucket: 'Now', why: '' },
      { text: 'Message "ready", criteria written, still no date', bucket: 'Next', why: '' },
      { text: 'Second shop, talks with Station Road are under way', bucket: 'Next', why: '' },
      { text: 'Delivery to people\'s homes? An idea of Rosa\'s', bucket: 'Later', why: '' },
      { text: 'Care tips by season', bucket: 'Later', why: '' }
    ]
    },
    {
      id: 'story-maps-2',
      title: '"When does paying come?"',
      instructions: `<p>Tess sees paying under "Later" and asks: "So, in October?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Yes, October."', why: 'Now it\'s in her budget.' },
      { text: '"I can\'t tell you."', why: 'And she\'ll look for a date herself.' },
      { text: '"Under \'Later\' there are directions, no dates. When it moves to \'Next\', you\'ll get a range from me. What do you need the date for?"', why: 'Honest, and you\'ll find out what really depends on it.' },
      { text: '"When it\'s finished."', why: 'True, and it helps nobody.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s at the top of a story map, from left to right?', options: ['The releases', 'What a person does, in the order in which it happens', 'The priorities', 'The team members'], answer: 1, explain: 'The backbone tells the story.' },
    { q: 'What makes a good first release line?', options: ['One step, to perfection', 'A little of every step, so that it works from beginning to end', 'The ten most expensive stories', 'Everything technical'], answer: 1, explain: 'Thin, but you can walk on it.' },
    { q: 'What does an honest roadmap look like?', options: ['Exact dates for 18 months', 'Now, next, later: the further away, the coarser', 'A list of 80 functions', 'There are none in agile work'], answer: 1, explain: 'And better outcomes than functions.' }
  ],
  project:
  {
    id: 'story-maps-p',
    title: 'A map of an activity',
    instructions: `<p>Draw a story map for something people do (visiting the doctor, a school morning, a holiday).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The backbone: five to seven steps from left to right', placeholder: '...', rows: 4 }, { label: '2. Under each: two to four stories, the most important at the top', placeholder: '...', rows: 4 }, { label: '3. Draw the first line: what\'s the thinnest thing that works from beginning to end?', placeholder: '...', rows: 4 }, { label: '4. Now, Next, Later: one sentence each, as an outcome', placeholder: '...', rows: 4 }],
    checklist: ['You can read the backbone aloud as a story', 'The first line touches every step', '"Later" contains no dates'],
    model: `<p><b>A club's summer party. Backbone:</b> hear about it, sign up, arrive, eat, play, go home.</p>
<p><b>Below, for example, eat:</b> something to drink; grill; cake; something without meat; plates that you give back.</p>
<p><b>First line:</b> a message in the group chat, signing up by thumbs-up, the meadow is open, drinks and grill, a ball, everybody takes their rubbish with them. That's already a party!</p>
<p><b>Now:</b> Everybody knows when and where. <b>Next:</b> Nobody goes hungry, not even the vegetarians. <b>Later:</b> People who aren't in the club come too.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
