window.LESSONS.push({
  id: 'every-state',
  title: 'Every state',
  summary: 'Empty, loading, error, long names, small screens.',
  sections: [
    {
      heading: 'The sunny day',
      html: `
<p>Ask for a page, and you'll get the sunny day: three products, all with a photo, short names, everything's loaded. In real life, it's rarely sunny:</p>
<ul><li><b>Empty:</b> a new stall without any products</li><li><b>Loading:</b> two bars of signal in the middle of the market</li><li><b>Error:</b> the server isn't answering</li><li><b>Too much:</b> 180 kinds of jam</li><li><b>Too long:</b> "Organic wholemeal spelt bread with sunflower seeds (sliced)"</li><li><b>Only partly:</b> two of three photos are missing</li><li><b>Sold out, closed, no access</b></li></ul>
<p>Agents build them all willingly, <b>if you ask for them.</b> By themselves, they rarely do.</p>
`
    },
    {
      heading: 'A list for every brief',
      html: `
<p>> For each new page: empty, loading, error with "try again", one, very many, the longest name from our data, sold out. Show me a picture of each state.</p>
<p>And something that helps in the long run: a <b>page with all the states side by side</b> (<code>/dev/stall-states</code>), that you and the agent can look at at any time. Many projects use a tool such as Storybook for it.</p>
`
    },
    {
      heading: 'What a good empty state says',
      html: `
<p>Not "No data". But what's missing and what can be done: "Bea hasn't put anything on the table yet. Orders open on Monday." One sentence, one action.</p>
`
    }
  ],
  exercises: [
    {
      id: 'every-state-1',
      title: 'All the states of a list',
      instructions: `<p><code>stallList</code> can only do the sunny day. Add the missing states, in friendly words, without a dead end.</p>`,
      kind: 'code',
      files: {
      'stall-list.js': `// state: { loading, error, products: [{ name, left }] }
function stallList(state) {
  return state.products.map((p) => \`<li>\${p.name}</li>\`).join('');
}

console.log(stallList({ products: [{ name: 'Rye loaf', left: 3 }] }));`
    },
      goals: [
      { t: 'Loading: a sentence with "loading", even without <code>products</code>', js: `return /loading/i.test(stallList({ loading: true }));` },
      { t: 'Error: says so, and offers a button "Try again"', js: `const h = stallList({ error: 'timeout' }); return /<button[^>]*>\\s*try again\\s*<\\/button>/i.test(h) && !/timeout/.test(h);` },
      { t: 'Empty: a friendly sentence of at least four words instead of nothing', js: `const h = stallList({ products: [] }).replace(/<[^>]*>/g, '').trim(); return h.split(/\\s+/).length >= 4 && !/data/i.test(h);` },
      { t: 'Sold out: stays in the list, with "sold out"', js: `const h = stallList({ products: [{ name: 'Rye loaf', left: 0 }, { name: 'Rolls', left: 5 }] }); return /Rye loaf[^]*sold out/i.test(h) && (h.match(/sold out/gi) || []).length === 1 && /<li[^>]*>[^<]*Rolls/.test(h);` }
    ],
      done: 'Four states more, and nobody stands in front of an empty page any more.',
      hint: 'The order: first <code>loading</code>, then <code>error</code>, then empty, then the list. In the list: <code>p.left === 0 ? \' (sold out)\' : \'\'</code>.',
      solution: `=== stall-list.js
// state: { loading, error, products: [{ name, left }] }
function stallList(state) {
  if (state.loading) return '<p>The table is loading ...</p>';
  if (state.error) return '<p>We can\\'t reach the market right now.</p><button>Try again</button>';
  if (!state.products.length) return '<p>There\\'s nothing on this table yet. Have a look again on Monday.</p>';
  return state.products.map((p) => \`<li>\${p.name}\${p.left === 0 ? ' (sold out)' : ''}</li>\`).join('');
}

console.log(stallList({ products: [{ name: 'Rye loaf', left: 3 }] }));`
    }
  ],
  quiz: [
    { q: 'Which state do agents usually build without being asked?', options: ['Empty', 'The sunny day: everything\'s there, everything\'s short, everything\'s loaded', 'The error: agents are careful and think first of all the things that could go wrong'], answer: 1, explain: 'The others have to be ordered.' },
    { q: 'What does a good empty page say?', options: ['"No data", in grey, in the middle of the page', 'Nothing', 'What\'s missing and what you can do now'], answer: 2, explain: 'One sentence, one action.' },
    { q: 'What helps so that the states don\'t get forgotten?', options: ['A page that shows them all side by side', 'A larger screen, so that everything\'s in view at once', 'Hoping'], answer: 0, explain: 'For you and for the agent.' }
  ],
  project:
  {
    id: 'every-state-p',
    title: 'All the states',
    instructions: `<p>Take a page of yours and go through its states.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Empty: what\'s there?', placeholder: '...', rows: 4 }, { label: '2. Loading, error', placeholder: '...', rows: 4 }, { label: '3. The longest name, the most entries', placeholder: '...', rows: 4 }, { label: '4. Two states that only exist in your project', placeholder: '...', rows: 4 }, { label: '5. The list for your next brief', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve seen each state with my own eyes', 'No state is a dead end'],
    model: `<p><b>Empty:</b> a white page! Now: "The next season begins in March."</p>
<p><b>Loading, error:</b> nothing at all, or a message in English code.</p>
<p><b>Longest:</b> "Benefit concert for the restoration of the organ with choir and orchestra".</p>
<p><b>Own:</b> cancelled, sold out.</p>
<p><b>List:</b> is now in AGENTS.md under "new pages".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
