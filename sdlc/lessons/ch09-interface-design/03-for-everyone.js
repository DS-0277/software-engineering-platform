window.LESSONS.push({
  id: 'for-everyone',
  title: 'Designing for everyone',
  summary: 'Accessibility from the start.',
  sections: [
    {
      heading: 'Who are we talking about?',
      html: `
<p>Mr. Okafor is 81 and can't read small grey text. Ada has broken her arm and uses only the keyboard for six weeks. Ben is blind and has the screen read to him. Rosa stands in the sun and sees nothing on her phone.</p>
<p>About one person in six in the world lives with a disability. And all of us have days on which we only have one hand, no glasses or a crying baby on our arm. <b>Accessibility</b> means that all of them can use what you build.</p>
<p>In many places it's the law too. In the EU, the <b>European Accessibility Act</b> has applied to many online shops and services since June 2025. The common yardstick is called <b>WCAG</b>, usually version 2.2, level AA.</p>
`
    },
    {
      heading: 'Seven things that repair most of it',
      html: `
<ol><li><b>Real buttons and links</b>, not a painted box that reacts to clicks</li><li><b>You can see where you are</b> when you press Tab</li><li><b>Labels</b> for every field, not only pale text inside it</li><li><b>Contrast</b> of at least 4.5 to 1 for normal text</li><li><b>Not by colour alone:</b> "The red ones are taken" doesn't help everybody</li><li><b>Pictures have a text</b> that says what's important in them</li><li><b>Large targets</b> for fingers: at least 24 by 24 points, better 44</li></ol>
<p>The first three come almost for free if you use the elements that the browser, iOS or Android already have. A <code>&lt;button&gt;</code> can be focused, pressed with the keyboard and read aloud. A <code>&lt;div&gt;</code> can do none of it.</p>
`,
      examples: [
        { caption: 'The same thing twice', noRun: true, lang: 'html', code: `<div class="btn" onclick="book()">Book</div>      <!-- only for the mouse -->
<button type="button" onclick="book()">Book</button>  <!-- for everybody -->` }
      ]
    },
    {
      heading: 'A checking program finds a third',
      html: `
<p>Tools such as axe or Lighthouse find missing labels and bad contrast. That's good, and it takes a minute. But whether an explanation is <b>understandable</b>, no tool can say. So three small tests by hand:</p>
<ul><li>Do everything once with the <b>keyboard only</b></li><li>Make the text <b>twice as large</b></li><li>Switch on the <b>screen reader</b> of your phone, and close your eyes</li></ul>
`,
      tip: 'Do it in the first week. A page that has been built properly from the start costs nothing extra. Repairing one with 60 screens takes months.'
    }
  ],
  exercises: [
    {
      id: 'for-everyone-1',
      title: 'Who does it help?',
      instructions: `<p>More than one answer would often be right. Choose the most obvious one.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Somebody who can\'t see', 'Somebody with only one hand', 'Somebody who mixes up red and green'],
      items: [
      { text: 'The picture has the text "Fern with brown tips"', bucket: 'Somebody who can\'t see', why: 'The screen reader reads it aloud.' },
      { text: 'Everything can be done with the keyboard', bucket: 'Somebody with only one hand', why: 'Or with a switch, or by voice.' },
      { text: 'Taken times are crossed out, not only red', bucket: 'Somebody who mixes up red and green', why: 'A second sign beside the colour.' },
      { text: 'Every field has a real label', bucket: 'Somebody who can\'t see', why: 'Otherwise they hear "text field, empty".' },
      { text: 'Buttons are large and not too close together', bucket: 'Somebody with only one hand', why: 'Also in the bus.' },
      { text: 'Next to the green dot it says "free"', bucket: 'Somebody who mixes up red and green', why: 'A word is always clear.' }
    ]
    },
    {
      id: 'for-everyone-2',
      title: '"We have no blind customers"',
      instructions: `<p>Rosa asks whether that's necessary. "We have no blind customers." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Perhaps because they can\'t use the page. And it helps many more: Mr. Okafor with the small text, people in the sun, people with a baby on their arm. If we build it like this from the start, it costs hardly anything."', why: 'Several reasons, one of them with a face.' },
      { text: '"We\'ll do it later."', why: 'Later is ten times as expensive.' },
      { text: '"It\'s the law."', why: 'Often true, but it doesn\'t open a heart.' },
      { text: '"All right, then we\'ll leave it out."', why: 'And that\'s why there are none.' }
    ],
      answer: 0,
      explain: 'Show who it helps, and that the right moment is now.'
    }
  ],
  quiz: [
    { q: 'Why is a real button better than a painted box?', options: ['It looks nicer', 'It can be reached with the keyboard and is read aloud correctly', 'It\'s faster'], answer: 1, explain: 'And you get all that for nothing.' },
    { q: 'Free times are green, taken ones are red. What\'s missing?', options: ['A second sign, such as a word or a crossed-out time', 'More colours', 'Nothing'], answer: 0, explain: 'About one man in twelve has trouble telling some reds and greens apart.' },
    { q: 'What does an automatic checker find?', options: ['Everything', 'Nothing useful', 'Only a part, for example missing labels and bad contrast'], answer: 2, explain: 'Whether something is understandable, only people can say.' }
  ],
  project:
  {
    id: 'for-everyone-p',
    title: 'The keyboard test',
    instructions: `<p>Take a page that you use often: a shop, a bank, your school. Do a task with the keyboard only.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which page, which task?', placeholder: '...', rows: 4 }, { label: '2. How far did you get?', placeholder: '...', rows: 4 }, { label: '3. Where could you no longer see where you were?', placeholder: '...', rows: 4 }, { label: '4. What did you find with text twice as large?', placeholder: '...', rows: 4 }, { label: '5. The three most important repairs, in order', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t touch the mouse', 'Each repair says who it helps', 'I\'ve noted down something that was done well'],
    model: `<p><b>Page:</b> a pizza service. <b>Task:</b> order a margherita.</p>
<p><b>Came as far as</b> the sizes. They're painted boxes, and Tab jumps over them.</p>
<p><b>Lost:</b> in the menu at the top. There's no frame around the chosen link.</p>
<p><b>Twice as large:</b> the button "Order" slides under the picture.</p>
<p><b>Repairs:</b> 1. Real buttons for the sizes. 2. A visible frame. 3. Let the picture shrink instead of the button.</p>
<p><b>Good:</b> all photos have a text.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
