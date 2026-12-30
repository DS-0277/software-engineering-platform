window.LESSONS.push({
  id: 'looking-at-the-page',
  title: 'Looking at the page',
  summary: 'Browser control, screenshots, accessibility.',
  sections: [
    {
      heading: 'Green tests, broken page',
      html: `
<p>All the tests are green, and the button is behind the picture. Nobody can order. Tests look at values, not at pages. For everything that people see, the agent needs <b>eyes</b>.</p>
<p>By now, most tools can control a browser: open the page, click, fill in, take a picture, read the browser's messages. In Claude Code, for example, through the extension for Chrome, or in the cloud with a browser of its own; others use Playwright.</p>
`
    },
    {
      heading: 'Four ways of looking',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>Finds</th></tr><tr><td>Picture at 390 and at 1280 pixels</td><td>things that overlap, stick out, are missing</td></tr><tr><td>Clicking through: order something</td><td>things that don't react</td></tr><tr><td>The browser's messages</td><td>errors that nobody sees</td></tr><tr><td>The accessibility tree</td><td>buttons without a name, fields without a label</td></tr></table></div>
<p>The last one is the quiet star: it's <b>text</b>, so it's cheap and exact. And what a screen reader can't find, the agent can't find either. So you help both.</p>
`
    },
    {
      heading: 'How to ask for it',
      html: `
<p>"Start the page, open <code>/order</code> at 390 pixels, order two rye loaves, and show me a picture of the confirmation. Are there errors in the console?" That's a brief with proof.</p>
<p>One picture is worth more than ten assurances. But look at it <b>yourself</b>. The agent likes to say "looks good" about a picture in which something overlaps.</p>
`
    }
  ],
  exercises: [
    {
      id: 'looking-at-the-page-1',
      title: 'The agent says: "I\'ve checked the page, everything looks good"',
      instructions: `<p>There's no picture attached.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Check everything yourself, every page and every button, every time', why: 'Possible, but then you\'re the check again.' },
      { text: 'Believe it. It has a browser after all', why: 'Perhaps it only looked at the code.' },
      { text: '"Show me the picture at 390 pixels, and the console"', why: 'Evidence, not a claim.' }
    ],
      answer: 2
    },
    {
      id: 'looking-at-the-page-2',
      title: 'Which way of looking?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Picture', 'Clicking', 'Messages', 'Accessibility tree'],
      items: [
      { text: 'The long name "Honey & Jam from the Upper Mill Lane" sticks out of the box', bucket: 'Picture', why: 'Only the eye sees that' },
      { text: 'The button "Order" does nothing the second time', bucket: 'Clicking', why: 'A picture doesn\'t show that' },
      { text: 'The page loads, but a file is missing (404)', bucket: 'Messages', why: 'Nobody sees it, the console says it' },
      { text: 'The field for the phone number has no label', bucket: 'Accessibility tree', why: 'Looks fine, but isn\'t there for a screen reader' },
      { text: 'White writing on a yellow background', bucket: 'Picture', why: 'Easy to see, and there are tools that measure it' }
    ]
    }
  ],
  quiz: [
    { q: 'Why aren\'t tests enough for a page?', options: ['They check values, not whether anybody can see and reach the button', 'Tests can\'t open a page, so they only work with functions and with databases', 'They\'re too slow'], answer: 0, explain: 'Someone has to look.' },
    { q: 'What\'s so practical about the accessibility tree?', options: ['It\'s colourful', 'It\'s text: cheap, exact, and it also helps people with a screen reader', 'It replaces all the other tests, because everything that can go wrong is in it'], answer: 1, explain: 'A button without a name is a fault for both.' },
    { q: 'The agent assures you that the page looks good. What do you ask for?', options: ['Its word of honour', 'A second assurance, after it has thought about it again', 'A picture, and the browser\'s messages'], answer: 2, explain: 'And then you look at it yourself.' }
  ],
  project:
  {
    id: 'looking-at-the-page-p',
    title: 'Eyes for your project',
    instructions: `<p>Set up a way for the agent to look at your page, or describe how it would go.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How is the page started, and at which address?', placeholder: '...', rows: 4 }, { label: '2. Which three pages are worth looking at? In which widths?', placeholder: '...', rows: 4 }, { label: '3. What\'s clicked through each time?', placeholder: '...', rows: 4 }, { label: '4. What did you see in the first picture that no test had noticed?', placeholder: '...', rows: 4 }],
    checklist: ['It works without a real login or real data', 'The pictures are in a folder that isn\'t checked in'],
    model: `<p><b>Start:</b> <code>npm start</code>, port 3000, with test data for three birds.</p>
<p><b>Pages:</b> list, entry form, empty list. 390 and 1280.</p>
<p><b>Click:</b> enter a robin, save, is it on top?</p>
<p><b>Seen:</b> on the empty list there was just a white area. Nobody had written a sentence for it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
