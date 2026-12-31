window.LESSONS.push({
  id: 'colour-mood',
  title: 'Mood, brand and culture',
  summary: 'What colours suggest, and to whom.',
  sections: [
    {
      heading: '"Blue makes you trust"',
      html: `
<p>Such sentences are everywhere: red makes you hungry, green calms you down. The honest truth: there's <b>no list</b> that holds for all people. Studies find small effects that depend on the surroundings, on habit and on culture. What's known better:</p>
<ul><li><b>Lightness and strength</b> affect the mood more than the hue. Strong and dark: lively, exciting. Light and weak: calm.</li><li>People expect that a colour <b>fits</b>. A toy in brown surprises more than one in yellow.</li><li>People recognise a brand by its colour, if it's <b>always the same one</b>.</li></ul>
`
    },
    {
      heading: 'Colours mean different things',
      html: `
<div class="tbl"><table><tr><th>Colour</th><th>In one place</th><th>In another</th></tr><tr><td>White</td><td>wedding</td><td>mourning (in parts of East Asia)</td></tr><tr><td>Red</td><td>danger, sale</td><td>luck, celebration (China)</td></tr><tr><td>Green</td><td>nature, go</td><td>the colour of Islam</td></tr><tr><td>Black</td><td>mourning</td><td>elegance</td></tr><tr><td>Yellow</td><td>caution, sun</td><td>in Thailand the colour of the king</td></tr></table></div>
<p>It's rarely a disaster, but it's a reason to <b>ask people</b> who know the place before a poster is printed 10,000 times. Sophea can tell you more in ten minutes than any table can.</p>
`
    },
    {
      heading: 'The brand brings something along',
      html: `
<p>Usually there's already a brand colour. Then your task isn't "What do I like?" but:</p>
<ol><li>Is it dark enough for text and buttons? If not: a darker step for that.</li><li>Does it collide with a meaning? A red brand needs another solution for errors: icon, word and a frame.</li><li>What does it look like in the dark, on the machine, on an umbrella?</li></ol>
`,
      tip: 'Show people three versions and don\'t ask "Which one do you like?", but "What kind of company is this?" Then compare with what you want to be.'
    }
  ],
  exercises: [
    {
      id: 'colour-mood-1',
      title: 'Fact or fairy tale?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Holds up', 'Fairy tale'],
      items: [
      { text: 'Lightness and strength affect the mood', bucket: 'Holds up', why: 'Shown in many studies.' },
      { text: '"Red buttons always sell better"', bucket: 'Fairy tale', why: 'They stood out in <i>one</i> test on <i>one</i> page.' },
      { text: 'The same brand colour everywhere helps people recognise it', bucket: 'Holds up', why: 'Habit.' },
      { text: '"Blue makes everyone feel trust"', bucket: 'Fairy tale', why: 'Many banks are blue. That\'s a habit, not an effect.' },
      { text: 'What colours mean depends on the culture', bucket: 'Holds up', why: 'White can be a wedding or mourning.' },
      { text: '"Women prefer pink"', bucket: 'Fairy tale', why: 'A cliché, a hundred years old at most.' }
    ]
    },
    {
      id: 'colour-mood-2',
      title: 'The brand is red',
      instructions: `<p>A ferry company has a bright red as its brand. How do you show errors?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Errors in green', why: 'That means "all\'s well".' },
      { text: 'Also in red, it\'s the usual colour', why: 'Then every heading looks like an error.' },
      { text: 'With an icon, a clear word and a frame. Red mainly in the logo and few places, and a dark tone for buttons', why: 'The brand stays visible, and errors do too.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What affects the mood most?', options: ['The hue alone', 'Lightness and strength', 'The number of different colours used on one page of the website'], answer: 1, explain: 'Strong and dark is lively, light and weak is calm.' },
    { q: '"Red buttons always sell better." What do you make of that?', options: ['True, it has been proven', 'True, except in China, where red is considered a lucky colour', 'It depends on the page and the surroundings'], answer: 2, explain: 'In a red page, the red button isn\'t noticed at all.' },
    { q: 'What do you ask people about colour drafts?', options: ['"What kind of company is this?"', '"Which one do you like best?"', '"On a scale from one to ten, how do you rate the choice of colours?"'], answer: 0, explain: 'Taste doesn\'t help you, the effect does.' }
  ],
  project:
  {
    id: 'colour-mood-p',
    title: 'Three moods',
    instructions: `<p>Show your project in three moods with different colours.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Three moods in one word each', placeholder: '...', rows: 4 }, { label: 'Colours for each (ground, text, button)', placeholder: '...', rows: 4 }, { label: 'What did two people say to "What kind of company is this?"', placeholder: '...', rows: 4 }, { label: 'Which one fits, and why?', placeholder: '...', rows: 4 }, { label: 'Does one of the colours mean something else to somebody you know?', placeholder: '...', rows: 4 }],
    checklist: ['The layout is the same in all three', 'I didn\'t ask "Which one do you like?"'],
    model: `<p><b>Garden, office, alarm.</b> Moss on cream. Dark blue on grey. Red on yellow.</p>
<p><b>Said:</b> garden: "A shared house, friendly." Office: "The landlord wants something." Alarm: "Is there a fire?"</p>
<p><b>Fits:</b> garden. We want people to do it gladly.</p>
<p><b>Somebody:</b> my neighbour from Beijing said about the red one: "It's nice, like New Year!"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
