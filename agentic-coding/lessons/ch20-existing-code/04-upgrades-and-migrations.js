window.LESSONS.push({
  id: 'upgrades-and-migrations',
  title: 'Upgrades and migrations',
  summary: 'Many similar changes, one at a time.',
  sections: [
    {
      heading: 'Two hundred times the same',
      html: `
<p>A new version of a tool, a new date library, from JavaScript to TypeScript: hundreds of places, all similar, all a tiny bit different. Agents are really strong here. Companies report about large rebuilds that used to be postponed for years. What they have in common isn't a clever model but <b>the procedure</b>:</p>
<ol><li><b>Do one by hand (with the agent),</b> until it's perfect. That becomes the pattern</li><li><b>Write down the recipe:</b> before, after, the special cases, the proof. Best as a skill (Chapter 15)</li><li><b>Three more,</b> of different kinds. Correct the recipe</li><li><b>Then the crowd,</b> piece by piece, with a fresh session for each piece (Lesson 19.4), each with a check and a commit</li><li><b>The leftovers by hand.</b> The last 5% are the reason why nobody else had done it</li></ol>
`
    },
    {
      heading: 'Old and new, side by side',
      html: `
<p>In the meantime, both exist. That's all right, as long as it's planned: new code uses only the new way (a rule in the check!), the old way gets smaller every week, and there's an end date. <b>A migration that stops at 80% is worse than none.</b> Then you have two ways of doing it forever.</p>
`
    }
  ],
  exercises: [
    {
      id: 'upgrades-and-migrations-1',
      title: 'The migration on the board',
      instructions: `<p><code>moment</code> is to be replaced by the built-in date functions. The agent has made nine cards, in any old order. Put the backlog in the right order: the pattern first, then the recipe, then three different ones, then the crowd, and at the very end the removal of the old package. And limit "Doing", so that it doesn't get bogged down.</p>`,
      kind: 'board',
      cards: `D-1 | Remove the package moment | task | 1 | Backlog | | text=Only when nothing uses it any more
D-2 | The remaining 60 simple places | task | 5 | Backlog | | text=With the recipe, ten at a time
D-3 | Write the recipe as a skill | task | 1 | Backlog | | text=Before, after, special cases, proof
D-4 | One place, by hand, until it's perfect | task | 2 | Backlog | | text=pages/stall.js
D-5 | Three different places: calendar, email, export | task | 3 | Backlog | | text=Test the recipe
D-6 | A rule in the check: no new moment | task | 1 | Backlog | | text=So that it doesn't grow again`,
      columns: 'Backlog | Doing | Done', can: ['order', 'limit', 'move'], view: 'board',
      goals: [
      { t: 'First the pattern, then the recipe, then the three different places', f: function (s, h) { return (h.order.indexOf('D-4') < h.order.indexOf('D-3') && h.order.indexOf('D-3') < h.order.indexOf('D-5')); } },
      { t: 'The rule in the check comes before the crowd, and removal at the very end', f: function (s, h) { return (h.order.indexOf('D-6') < h.order.indexOf('D-2') && h.order.indexOf('D-2') < h.order.indexOf('D-1') && h.order[h.order.length - 1] === 'D-1'); } },
      { t: 'At most two cards in "Doing"', f: function (s, h) { return (h.limit('Doing') !== null && h.limit('Doing') <= 2); } }
    ],
      done: 'Learn on one, write it down, test it on three, then sixty. And the door for new old ones is closed.',
      hint: 'The pattern is D-4. Drag it to the top, or use the menu of the card.',
      solution: `top D-5
top D-3
top D-4
before D-6 D-2
bottom D-1
limit Doing 2`
    }
  ],
  quiz: [
    { q: 'What comes before the crowd?', options: ['A larger model', 'One done perfectly, a written recipe, and three different ones as a test', 'The removal of the old package, so that nobody can use it by mistake while you\'re working'], answer: 1, explain: 'Otherwise, you multiply a mistake by sixty.' },
    { q: 'Why a rule in the check that forbids the old way?', options: ['So that no new old places are added while you\'re migrating', 'To annoy people', 'Because the package costs money'], answer: 0, explain: 'Otherwise, the counter never gets to zero.' },
    { q: 'A migration gets stuck at 80%. What\'s the danger?', options: ['None, 80% is a lot, and the rest will follow by itself over the next few years', 'The agent gets sad', 'Two ways side by side, forever, and everybody has to know both'], answer: 2, explain: 'That\'s why there\'s an end date.' }
  ],
  project:
  {
    id: 'upgrades-and-migrations-p',
    title: 'Your migration',
    instructions: `<p>Plan a change that affects many similar places.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. From what to what, and how many places?', placeholder: '...', rows: 4 }, { label: '2. The pattern: which one do you do first?', placeholder: '...', rows: 4 }, { label: '3. The recipe: before, after, special cases, proof', placeholder: '...', rows: 4 }, { label: '4. How do you keep new old ones from being added?', placeholder: '...', rows: 4 }, { label: '5. The end date, and what\'s removed then', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a command that counts the remaining places', 'It\'s clear when it\'s finished'],
    model: `<p><b>From, to:</b> photos from JPG to WebP, 340 of them.</p>
<p><b>Pattern:</b> the photo of the summer concert.</p>
<p><b>Recipe:</b> script, quality 80, keep the old name, look at it on the phone.</p>
<p><b>New ones:</b> the upload converts by itself. That first!</p>
<p><b>End:</b> 1 March. <code>ls *.jpg | wc -l</code> has to be 0.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
