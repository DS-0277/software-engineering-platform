window.LESSONS.push({
  id: 'side-by-side',
  title: 'What can run side by side',
  summary: 'Independent pieces, shared files, and contracts.',
  sections: [
    {
      heading: 'Two cooks, one pan',
      html: `
<p>While one agent works, you wait. So start a second one! That works very well, <b>if the two don't get in each other's way.</b> Whether they do is decided when the work is cut up, not when it's being done.</p>
<p>Three questions for each pair of tasks:</p>
<ol><li><b>Do they touch the same files?</b> Then one after the other</li><li><b>Does one need the result of the other?</b> Then one after the other, or first the contract</li><li><b>Do they have to make the same decision?</b> ("What do we call it?") Then you make it beforehand</li></ol>
`
    },
    {
      heading: 'The contract first',
      html: `
<p>Often, two parts only depend on each other at <b>one seam</b>: the page asks, the server answers. If you fix this seam beforehand, both can start:</p>
<p>Five lines, five minutes. One agent builds the page against the example, the other one the server against the contract.</p>
`,
      examples: [
        { caption: 'src/contract.js, written and committed before the two start', noRun: true, lang: 'js', code: `/** POST /orders/:id/cancel
 *  body:    { reason: string }
 *  200:     { id, status: 'cancelled' }
 *  409:     { error: 'too-late' }     after Friday 18:00
 */
export const cancelExample = { id: 7, status: 'cancelled' };` }
      ],
      tip: 'Some files are always a meeting place: the list of all pages, <code>package.json</code>, the database\'s structure, the main style sheet. One agent looks after them, or you do it yourself at the end.'
    }
  ],
  exercises: [
    {
      id: 'side-by-side-1',
      title: 'At the same time, or one after the other?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['At the same time', 'One after the other', 'Contract first'],
      items: [
      { text: 'New page for the fish stall / repair the phone number', bucket: 'At the same time', why: 'Different files, nothing in common' },
      { text: 'Rename "stall" to "seller" everywhere / add a filter for stalls', bucket: 'One after the other', why: 'The first one touches every file' },
      { text: 'Text messages for customers / a printed list for Abel', bucket: 'At the same time', why: 'Two exits from the same data' },
      { text: 'New column "allergens" in the database / show the allergens', bucket: 'One after the other', why: 'The second needs the first' },
      { text: 'The page for cancelling / the server for cancelling', bucket: 'Contract first', why: 'One seam. If it\'s fixed, both can start' }
    ]
    }
  ],
  quiz: [
    { q: 'What decides whether two agents can work side by side?', options: ['How good the models are, and whether both come from the same maker', 'How the work is cut up: files, dependencies, decisions', 'How fast the computer is'], answer: 1, explain: 'Before the start, not in the middle.' },
    { q: 'The page and the server depend on each other. How can both start anyway?', options: ['They just do', 'It can\'t be done. One of them always has to wait until the other has finished', 'First, the seam is written down as a contract, with an example'], answer: 2, explain: 'Five lines, five minutes.' },
    { q: 'Which file is a typical meeting place?', options: ['<code>package.json</code>', 'A test for the fish stall', 'The picture of the bread'], answer: 0, explain: 'Everybody wants something from it.' }
  ],
  project:
  {
    id: 'side-by-side-p',
    title: 'Cut your week',
    instructions: `<p>Take five tasks from your list.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The five, with the files that they\'ll probably touch', placeholder: '...', rows: 4 }, { label: '2. Which pairs get in each other\'s way?', placeholder: '...', rows: 4 }, { label: '3. Where would a contract help? What does it say?', placeholder: '...', rows: 4 }, { label: '4. What starts at the same time, and what comes afterwards?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve named the meeting places', 'At most two or three run at the same time'],
    model: `<p><b>Five:</b> poster upload, new font, concert archive, reminder, spelling mistakes.</p>
<p><b>In the way:</b> new font and spelling mistakes (all the pages).</p>
<p><b>Contract:</b> archive and reminder both need "is over": <code>isPast(concert, now)</code>. I'll write that beforehand.</p>
<p><b>At the same time:</b> upload and archive. Then the reminder. The font at the very end.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
