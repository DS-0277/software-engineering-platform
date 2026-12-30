window.LESSONS.push({
  id: 'sketch-to-screen',
  title: 'From sketch to screen',
  summary: 'Pictures, design files, and the project\'s own components.',
  sections: [
    {
      heading: 'A picture says more',
      html: `
<p>"A page for the stall, with products" leaves a thousand possibilities open. A photo of your sketch on a napkin closes nine hundred of them. All the big tools take pictures: drag in the photo, a screenshot, an area cut out.</p>
<div class="tbl"><table><tr><th>You have</th><th>What you give</th><th>What it's good for</th></tr><tr><td>An idea</td><td>a sketch, photographed</td><td>layout, order</td></tr><tr><td>A design file</td><td>the link, through a connection (14.4)</td><td>exact distances, colours, names</td></tr><tr><td>A page that already exists</td><td>a screenshot plus the file</td><td>changes: "this here, bigger"</td></tr><tr><td>A model you like</td><td>a screenshot, plus <b>what</b> you like about it</td><td>mood. Not a copy!</td></tr></table></div>
`
    },
    {
      heading: 'What a picture doesn\'t say',
      html: `
<p>The agent sees colours and boxes. It doesn't see what happens with 200 products, what happens on a phone, what the button does, and <b>which of your components</b> it's supposed to be. So always add:</p>
<p>> Build this page like in the sketch. Use our components: <code>Card</code>, <code>Button</code>, <code>Price</code>. No new colours, only the variables from <code>theme.css</code>. On the phone, one column. The numbers in the sketch are examples.</p>
<p>"Use our components" is the most important sentence. Otherwise, you'll soon have eleven different buttons.</p>
`
    }
  ],
  exercises: [
    {
      id: 'sketch-to-screen-1',
      title: 'What\'s in the picture, what do you have to say?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the picture', 'You have to say'],
      items: [
      { text: 'The photo is above the name', bucket: 'In the picture', why: 'Layout can be seen' },
      { text: 'The button is called Button and already exists', bucket: 'You have to say', why: 'It\'d build a new one' },
      { text: 'On the phone, one column', bucket: 'You have to say', why: 'The sketch shows only one width' },
      { text: 'Three products next to each other', bucket: 'In the picture', why: 'You can see it' },
      { text: 'When the bread is sold out, it stays visible but grey', bucket: 'You have to say', why: 'States aren\'t in the picture' }
    ]
    },
    {
      id: 'sketch-to-screen-2',
      title: 'The brief for a sketch',
      instructions: `<p>On the napkin: a photo at the top, the name of the stall, below it three products with a price and a plus sign, and at the bottom a wide button "Order".</p>`,
      kind: 'doc',
      title: 'Brief with the sketch',
facts: '<b>What the sketch doesn\'t say</b><ul><li>Components: <code>Card</code>, <code>Price</code>, <code>Button</code> in <code>src/ui</code></li><li>Colours and distances: only variables from <code>theme.css</code></li><li>On a phone (390 pixels): one column</li><li>The plus sign raises the quantity, "Order" goes on to the summary</li><li>The numbers in the sketch are invented</li></ul>',
parts: [
  { id: 'what', label: 'What\'s to be built', rows: 2, need: [[['sketch', 'picture', 'photo'], 'Refer to the picture'], [['stall'], 'Which page?']] },
  { id: 'parts', label: 'Components and colours', rows: 2, need: [[['card', 'button', 'src/ui'], 'Your components'], [['theme.css', 'variables'], 'No new colours']] },
  { id: 'act', label: 'What happens', rows: 2, need: [[['plus', 'quantity'], 'The plus sign'], [['summary', 'order'], 'The button']] },
  { id: 'phone', label: 'Widths', rows: 1, need: [[['390', 'phone', 'one column'], 'The phone']] },
  { id: 'ex', label: 'What isn\'t meant literally', rows: 1, need: [[['number', 'example', 'invented', 'price'], 'The numbers']] }],
      solution: `what: Build the page for a stall like in the attached sketch.
parts: Use Card, Price and Button from src/ui. Only the variables from theme.css, no new colours or distances.
act: The plus sign raises the quantity by one. "Order" goes on to the summary.
phone: On a phone with 390 pixels, one column, the button always visible at the bottom.
ex: The numbers and prices in the sketch are only examples.`
    }
  ],
  quiz: [
    { q: 'Why "Use our components"?', options: ['Otherwise, the agent builds new ones, and soon there are eleven different buttons', 'Because pictures are forbidden', 'The agent then works more slowly, and so it makes fewer mistakes with the colours and the spacing'], answer: 0, explain: 'It can\'t see in a picture what already exists.' },
    { q: 'What isn\'t in a sketch?', options: ['The order of the parts, and which of them are supposed to be large', 'What happens when it\'s empty, on the phone, or when you press', 'Where the photo is'], answer: 1, explain: 'States, widths and behaviour need words.' },
    { q: 'You like the page of another shop. What do you give the agent?', options: ['"Copy this", with the address, so that it can take over everything', 'Nothing', 'A screenshot, and a sentence about what you like about it'], answer: 2, explain: 'The mood, not the copy.' }
  ],
  project:
  {
    id: 'sketch-to-screen-p',
    title: 'Your sketch',
    instructions: `<p>Draw a page by hand and have it built.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s on the sketch?', placeholder: '...', rows: 4 }, { label: '2. What can\'t be seen in it?', placeholder: '...', rows: 4 }, { label: '3. Which components are to be used?', placeholder: '...', rows: 4 }, { label: '4. What did the agent add by itself?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve looked at the result next to the sketch', 'No new colours and buttons were invented'],
    model: `<p><b>Sketch:</b> a concert with a poster on the left and the programme on the right.</p>
<p><b>Not in it:</b> what if there's no poster yet?</p>
<p><b>Components:</b> <code>poster-card</code>, <code>date-badge</code>.</p>
<p><b>Added:</b> a shadow and a "Share" button. Shadow away, button kept.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
