window.LESSONS.push({
  id: 'search-filters',
  title: 'Search and filters',
  summary: 'Good results, no results, clear filters.',
  sections: [
    {
      heading: '"bycicle"',
      html: `
<p>Marek types "bycicle" into the search. Result: "No results found." The page on bicycles exists. It's one swapped letter away.</p>
<p>People who search know what they want. They're in a hurry, they mistype, and they use <b>their</b> words. A search that only finds exact matches says to them: "You're wrong."</p>
`
    },
    {
      heading: 'What good search does',
      html: `
<ul><li>It forgives <b>typing mistakes</b> ("bycicle"), <b>plurals</b> ("bicycles") and <b>other words</b> ("bike", "cycle").</li><li>It gives <b>suggestions</b> after two or three letters.</li><li>It shows <b>answers</b>, not just titles: "Bicycles: $3, left ramp".</li><li>It keeps the <b>search term</b> in the field, so that one can correct it.</li><li>With <b>no results</b>, it helps on: "Did you mean ...?", frequent topics, the phone number.</li></ul>
`
    },
    {
      heading: 'Filters: narrowing down instead of searching',
      html: `
<p>Search is for those who know what they want. <b>Filters</b> are for those who'd like to look around: "In the afternoon, with bicycles, not on Sunday."</p>
<ul><li>Only filters that <b>divide up</b> the results. If all ferries take dogs, "with dogs" is pointless.</li><li>Show <b>how many</b> there are: "with room for bicycles (4)".</li><li>Show what's <b>active</b>, and let people take off each one: "Afternoon ×".</li><li>If nothing's left, say <b>which filter</b> is to blame: "No ferry after 18:00 with bicycles. Without bicycles, there are 2."</li></ul>
`
    },
    {
      heading: 'Do you need a search at all?',
      html: `
<p>With 20 pages, good navigation is usually enough. From some hundred pages or products on, people expect one. And the list of what people <b>type in</b> is a gift: it's free research in their own words. Look at it every month, above all at searches with no results.</p>
`,
      tip: 'The most frequent search without a result is your next page.'
    }
  ],
  exercises: [
    {
      id: 'search-filters-1',
      title: 'The page "No results"',
      instructions: `<p>Someone has searched for "wheelchair hire". There's no such thing, but there's help on board. Write what the page says.</p>`,
      kind: 'doc',
      title: 'No results for "wheelchair hire"',
facts: '<ul><li>Lantern Ferries doesn\'t hire out wheelchairs</li><li>All three ferries can be boarded with a wheelchair, the crew helps at the ramp</li><li>Page: "Travelling with a wheelchair"</li><li>Phone 555 0142</li></ul>',
parts: [
  { id: 'say', label: 'The first sentence', rows: 2, need: [[['wheelchair'], 'Take up the word that was searched for'], [{ not: ['error', 'invalid', '404', 'your search was'] }, 'No blame, no error language'], [{ min: 5 }, 'A whole sentence']] },
  { id: 'near', label: 'What comes closest?', rows: 2, need: [[['crew', 'help', 'ramp', 'board'], 'The help that does exist']] },
  { id: 'go', label: 'Two ways on', rows: 2, need: [[['travelling with a wheelchair'], 'The page that fits'], [['555 0142'], 'The phone number']] }
],
check: ['Somebody who\'s disappointed would still feel welcome'],
      hint: 'Honest first: that doesn\'t exist. Then straight away: what does.',
      solution: `say: ... We don't hire out wheelchairs, but you can travel with yours on all three ferries.
near: The crew helps you at the ramp when you board and leave the ferry.
go: Read "Travelling with a wheelchair", or call us on 555 0142.`
    },
    {
      id: 'search-filters-2',
      title: 'The search terms of one month',
      instructions: `<p>"cancelled" 410 times, "bike" 160 times without a result, "job" 12 times. What first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Teach the search that "bike" means bicycles', why: '160 people a month, one line of work.' },
      { text: 'A page about jobs', why: 'Twelve searches can wait.' },
      { text: 'Wait for more figures', why: '160 failures are figures.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What should a page with no results do above all?', options: ['Apologise at length', 'Explain briefly and show a way on', 'Lead back to the start page by itself after a couple of seconds'], answer: 1, explain: 'Did you mean ..., frequent topics, a phone number.' },
    { q: 'Which filter is useless?', options: ['One that applies to all the results', 'One that applies to half of them', 'One that shows how many results would be left over if you switched it on'], answer: 0, explain: 'A filter has to divide.' },
    { q: 'Why look at the search terms every month?', options: ['For the annual report', 'To find out who has been searching for what, and to write to them', 'They show in people\'s own words what\'s missing'], answer: 2, explain: 'Without a result means: your next page.' }
  ],
  project:
  {
    id: 'search-filters-p',
    title: 'Search on three websites',
    instructions: `<p>Test the search on three websites with a typing mistake, an everyday word and something that doesn't exist.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The three websites', placeholder: '...', rows: 4 }, { label: 'What happened with the typing mistake?', placeholder: '...', rows: 4 }, { label: 'And with an everyday word?', placeholder: '...', rows: 4 }, { label: 'What did the page say when there was nothing?', placeholder: '...', rows: 4 }, { label: 'The best idea that you found', placeholder: '...', rows: 4 }],
    checklist: ['I used the same three kinds of search everywhere', 'I noted the texts word for word'],
    model: `<p><b>A furniture shop, the town library, a recipe site.</b></p>
<p><b>"tabel":</b> furniture shop shows tables at once. Library: "0 hits". Recipes: suggests "Tabbouleh".</p>
<p><b>"thing to sit on":</b> only the furniture shop finds chairs.</p>
<p><b>Nothing:</b> the library says "Your query returned no results." The recipe site: "Nobody's cooked that yet. What about ...?"</p>
<p><b>Best idea:</b> the recipe site shows what you have in common with others: "People who searched for this then cooked ...".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
