window.LESSONS.push({
  id: 'refactoring',
  title: 'Refactoring',
  summary: 'Changing structure, not behaviour.',
  sections: [
    {
      heading: 'The tidy-up that nobody notices',
      html: `
<p><b>Refactoring</b> means: change how the code is built <b>without changing what it does</b>. If customers notice something, it wasn't refactoring.</p>
<p>Why? Because code gets untidy with each change, like a kitchen while cooking. Whoever wipes a little each time never needs a big clean-up.</p>
<p>The rules of safety:</p>
<ol><li><b>Tests first.</b> Without a net, no tidying.</li><li><b>Small steps.</b> Run the tests after every one. If it's red, undo, don't search.</li><li><b>Two hats:</b> either tidy up or build something new. Never both in the same change.</li></ol>
`
    },
    {
      heading: 'When to tidy',
      html: `
<ul><li><b>When you're passing by:</b> leave the place a little tidier than you found it. In a commit of its own.</li><li><b>Before you build in something new:</b> first make the change easy, then make the easy change.</li><li><b>Not:</b> code that works and that nobody ever has to touch. Ugly and calm is all right.</li></ul>
<p>Collected untidiness is called <b>technical debt</b>. As with money: a little is fine if you know about it and pay it back. More about it in Lesson 24.6.</p>
`,
      tip: 'Your editor can rename, move and extract functions by itself. It misses nothing. Learn these three shortcuts today.'
    }
  ],
  exercises: [
    {
      id: 'refactoring-1',
      title: 'Is it refactoring?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Refactoring', 'Not'],
      items: [
      { text: 'calc is now called refundCents everywhere', bucket: 'Refactoring', why: 'Behaviour is the same.' },
      { text: 'Cancelling is now free until 12 hours before', bucket: 'Not', why: 'A new rule.' },
      { text: 'One function of 200 lines becomes six', bucket: 'Refactoring', why: 'New structure, same result.' },
      { text: 'A bug is repaired', bucket: 'Not', why: 'The behaviour changes, luckily.' },
      { text: 'Two copies of the same calculation become one', bucket: 'Refactoring', why: 'If both were equal.' },
      { text: 'The page loads twice as fast through a new library', bucket: 'Not', why: 'Good, but a change of its own.' }
    ]
    },
    {
      id: 'refactoring-2',
      title: 'Red after tidying',
      instructions: `<p>You've been tidying for 40 minutes, changed nine files, and three tests are red. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Search until I find it', why: 'That can take the whole afternoon.' },
      { text: 'Change the tests so that they\'re green', why: 'Then they no longer watch over anything.' },
      { text: 'Go back to the last green state, and do it again in smaller steps', why: 'Usually faster. You know the way now.' },
      { text: 'Merge it, the tests are old', why: 'And tomorrow Hana calls.' }
    ],
      answer: 2,
      explain: 'Small steps don\'t make you slower. They make going back cheap.'
    }
  ],
  quiz: [
    { q: 'What is refactoring?', options: ['Adding new functions', 'Changing the structure without changing the behaviour', 'Rewriting everything'], answer: 1, explain: 'If customers notice something, it wasn\'t refactoring.' },
    { q: 'What do you need before you tidy up?', options: ['Tests that hold on to today\'s behaviour', 'A new computer', 'Permission from the client'], answer: 0, explain: 'Without a net, no somersaults.' },
    { q: 'Why not tidy up and build something new in the same change?', options: ['It\'s forbidden', 'It takes too long', 'Nobody can tell which part has changed the behaviour'], answer: 2, explain: 'Two hats, two changes.' }
  ],
  project:
  {
    id: 'refactoring-p',
    title: 'Tidy one thing',
    instructions: `<p>Tidy up something small: code, a table, a folder, a text.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Before', placeholder: '...', rows: 4 }, { label: '2. How do you make sure that nothing changes for others?', placeholder: '...', rows: 4 }, { label: '3. Your steps, at least four', placeholder: '...', rows: 4 }, { label: '4. After', placeholder: '...', rows: 4 }, { label: '5. What did you want to change along the way, but left for later?', placeholder: '...', rows: 4 }],
    checklist: ['For others, it does the same as before', 'After every step it worked', 'New ideas are on a list, not in this change'],
    model: `<p><b>Before:</b> a table of members with "Name" as "Karl Mole (paid, cash)".</p>
<p><b>Safe:</b> a copy, and the number of paid members is 61 before and after.</p>
<p><b>Steps:</b> 1. new column "paid". 2. fill it, count. 3. column "way of paying", count. 4. clean the name.</p>
<p><b>After:</b> three clear columns.</p>
<p><b>Later:</b> missing email addresses. Not today.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
