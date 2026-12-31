window.LESSONS.push({
  id: 'figma-tour',
  title: 'A tour of Figma',
  summary: 'Files, pages, layers and tools.',
  sections: [
    {
      heading: 'The first morning at Noor\'s desk',
      html: `
<p>"Here's the file," says Noor, and turns the screen towards you. Grey area, little words on the left, a hundred numbers on the right. Don't panic. You already know most of it, because on the design board of this course you've been working with the same ideas since Chapter 2: frames, distances, components.</p>
<p><b>Figma</b> is the drawing tool that most product teams use. It runs in the browser or as an app, and several people can work in the same file at the same time. You can do <b>every exercise in this course without it</b>. In this chapter and the next, the boxes "In the real tool" show you where to find things in Figma.</p>
`
    },
    {
      heading: 'How a file is organised',
      html: `
<p><b>Team, project (folder), file, page, frame, layer.</b> One order for a product that has proved itself:</p>
<ul><li>one file per larger topic: "Booking", "Ticket", "Components",</li><li>in it, the pages <b>Cover</b>, <b>Ready for development</b>, <b>In progress</b>, <b>Try-outs</b>, <b>Archive</b>,</li><li>screens from left to right in the order in which people see them, with a heading above each row.</li></ul>
`
    },
    {
      heading: 'What does it cost?',
      html: `
<p>The free plan, <b>Starter</b>, is enough for learning: 3 design files in a team folder, plus any number of drafts of your own, and 30 days of history. It has no team libraries, no modes for variables (you'll see that in the next chapter), and no Dev Mode. The paid plans are priced per person. Students and teachers can apply for a free education plan. (Checked in December 2026. Look at figma.com/pricing before you decide.)</p>
`
    },
    {
      heading: 'Ten keys that save half the time',
      html: `
<div class="tbl"><table><tr><th>Key</th><th>What happens</th></tr><tr><td>V, F, T, R</td><td>move, frame, text, rectangle</td></tr><tr><td>Shift + A</td><td><b>auto layout</b> around the selection</td></tr><tr><td>Ctrl or Cmd + D</td><td>duplicate (and again with the same distance)</td></tr><tr><td>Ctrl or Cmd + G</td><td>group</td></tr><tr><td>Alt while dragging</td><td>copy</td></tr><tr><td>Alt while pointing</td><td><b>shows distances</b></td></tr><tr><td>Enter / Shift + Enter</td><td>one level in / out</td></tr><tr><td>Ctrl or Cmd + click</td><td>straight to the innermost part</td></tr><tr><td>Shift + 1</td><td>show everything</td></tr><tr><td>Ctrl or Cmd + /</td><td>search for any command</td></tr></table></div>
<div class="home-box"><b>The first ten minutes in Figma</b><p>Go to figma.com, sign up for free, and choose "New design file". Press <b>F</b> and choose an iPhone on the right. Press <b>T</b> and write "Where to?". Press <b>Ctrl or Cmd + S</b>: Figma tells you that it saves by itself.</p></div>
`,
      tip: 'Don\'t learn the tool, learn the ideas. Buttons in Figma move with every big update. Frame, auto layout, component and variable exist in every tool.'
    }
  ],
  exercises: [
    {
      id: 'figma-tour-1',
      title: 'Where do you look?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Left', 'Right', 'Top', 'Below'],
      items: [
      { text: 'Which part lies inside which?', bucket: 'Left', why: 'Layers.' },
      { text: 'How large is the distance between them?', bucket: 'Right', why: 'Auto layout, gap.' },
      { text: 'The page with the old try-outs', bucket: 'Left', why: 'Pages.' },
      { text: 'What\'s the exact colour?', bucket: 'Right', why: 'Fill.' },
      { text: 'Who\'s allowed to see the file?', bucket: 'Top', why: 'Share.' },
      { text: 'Leave a comment', bucket: 'Below', why: 'The speech bubble, key C.' }
    ]
    },
    {
      id: 'figma-tour-2',
      title: '"Frame 427", "Group 12 copy 3"',
      instructions: `<p>You inherit a file with 300 layers with such names. What do you do first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Rename all 300', why: 'Takes a day, and half of them are going to be deleted.' },
      { text: 'Name the screens and the parts that are used again and again. Delete what nobody needs', why: 'Names where people search.' },
      { text: 'Draw everything again', why: 'Later perhaps. Not on the first day.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s an artboard called in Figma, the area that a screen is built on?', options: ['Slide', 'Frame', 'Page'], answer: 1, explain: 'A page contains many frames.' },
    { q: 'What does Shift + A do in Figma?', options: ['Selects everything on the page, including what\'s hidden or locked', 'Puts auto layout around the selection', 'Adds an arrow'], answer: 1, explain: 'The most important shortcut of all.' },
    { q: 'Why does this course teach ideas rather than buttons?', options: ['Buttons move with each update. The ideas are the same in all tools', 'Because Figma has no buttons', 'Because the names of the buttons are protected by law and may not be printed in courses'], answer: 0, explain: 'Frame, auto layout, component, variable.' }
  ],
  project:
  {
    id: 'figma-tour-p',
    title: 'Plan your file',
    instructions: `<p>Prepare a file for your project, in Figma or on paper.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which files do you need? (On the free plan: three.)', placeholder: '...', rows: 4 }, { label: 'Which pages in them?', placeholder: '...', rows: 4 }, { label: 'Which screens, in which order?', placeholder: '...', rows: 4 }, { label: 'How do you name frames? Three examples', placeholder: '...', rows: 4 }, { label: 'Who may view, comment, edit?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else would find the newest version within 10 seconds'],
    model: `<p><b>One file "Bins app".</b> Pages: Cover, Finished, In progress, Try-outs, Archive.</p>
<p><b>Screens:</b> Tonight, Swap, Swapped, Week, House.</p>
<p><b>Names:</b> "Tonight / normal", "Tonight / already done", "Tonight / no signal".</p>
<p><b>Rights:</b> Jo and Alex comment, I edit, Mrs Petrov gets a link to view.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
