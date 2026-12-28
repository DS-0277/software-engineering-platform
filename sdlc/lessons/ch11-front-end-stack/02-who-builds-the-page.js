window.LESSONS.push({
  id: 'who-builds-the-page',
  title: 'Pages from the server or an app in the browser',
  summary: 'Speed, search engines and complexity.',
  sections: [
    {
      heading: 'Somebody has to put the page together',
      html: `
<p>A page consists of a frame, data and words. Where are they put together?</p>
<ol><li><b>On the server</b> (server-side rendering, SSR): the finished page travels. The phone only has to show it.</li><li><b>In the browser</b> (single-page app, SPA): an empty frame and a program travel. The phone fetches the data and builds the page itself.</li><li><b>In advance</b> (static site): the pages are built once, when somebody changes something, and then only handed out.</li><li><b>Mixed:</b> the server sends a finished page, and afterwards parts of it come to life in the browser. Next.js, Nuxt, SvelteKit and others work like this.</li></ol>
`
    },
    {
      heading: 'What fits when?',
      html: `
<div class="tbl"><table><tr><th></th><th>Static</th><th>Server</th><th>In the browser</th><th>Mixed</th></tr><tr><td>Good for</td><td>Texts, help, blog</td><td>Shops, bookings, forms</td><td>Tools behind a sign-in</td><td>Products with both</td></tr><tr><td>First view</td><td>Very fast</td><td>Fast</td><td>Slow on weak phones</td><td>Fast</td></tr><tr><td>Found by search engines</td><td>Very well</td><td>Very well</td><td>With difficulty</td><td>Very well</td></tr><tr><td>Clicks after that</td><td>A new page each time</td><td>A new page each time</td><td>At once</td><td>At once</td></tr><tr><td>Complicated?</td><td>Hardly</td><td>A little</td><td>Medium</td><td>The most of all</td></tr></table></div>
<p>Look at the last line. The mixed form can do everything, and you <b>pay with understanding</b>: which part runs where? A classic mistake: a secret key ends up in a part that runs in the browser.</p>
`
    },
    {
      heading: 'Plant Clinic',
      html: `
<p>The help pages: static. "Book a visit": from the server, so that it's quick on old phones and can be found. The calendar in it comes to life in the browser. Paul's front desk: completely in the "browser" of the desktop program. He opens it once in the morning.</p>
`,
      tip: 'Open your page on a phone that\'s five years old, with a weak signal. Your own laptop always tells you that everything is fine.'
    }
  ],
  exercises: [
    {
      id: 'who-builds-the-page-1',
      title: 'Where should it be put together?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In advance', 'On the server', 'In the browser'],
      items: [
      { text: 'Opening hours and directions', bucket: 'In advance', why: 'Change twice a year.' },
      { text: '"Free times this week" for everybody', bucket: 'On the server', why: 'Fresh, quick and easy to find.' },
      { text: 'An editor in which you draw a garden plan with the mouse', bucket: 'In the browser', why: 'Every movement has to be instant.' },
      { text: '200 care instructions for plants', bucket: 'In advance', why: 'Hand them out, done.' },
      { text: 'The price in the shop, seen by a search engine', bucket: 'On the server', why: 'Has to be in the page that travels.' },
      { text: 'The dashboard for Lena, open all day long', bucket: 'In the browser', why: 'Behind a sign-in, many small changes.' }
    ]
    },
    {
      id: 'who-builds-the-page-2',
      title: 'The white page',
      instructions: `<p>Your page is built in the browser. On your laptop it's there in half a second. Mrs. Yilmaz writes: "It's white for six seconds." Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The server is too slow.', why: 'It answered after 100 milliseconds.' },
      { text: 'First, 2 MB of program travel to her, then her phone has to read them, and then it fetches the data. Only after that is there something to see.', why: 'Your laptop does it twenty times as fast.' },
      { text: 'The internet.', why: 'That\'s part of it. But a finished page would have been there after a second.' },
      { text: 'Her phone is broken.', why: 'It\'s five years old. Millions of them are in use.' }
    ],
      answer: 1,
      explain: 'Send her a finished page and load the program afterwards, or send less of it.'
    }
  ],
  quiz: [
    { q: 'What travels to the phone with server-side rendering?', options: ['The finished page', 'An empty frame', 'A picture of the page'], answer: 0, explain: 'That\'s why there\'s something to see so early.' },
    { q: 'For which page is building it in the browser a good choice?', options: ['The help page', 'A tool behind a sign-in that\'s open for a long time', 'The start page of a shop'], answer: 1, explain: 'The slow beginning happens once, and after that every click is quick.' },
    { q: 'What\'s the price of the mixed form?', options: ['Bad for search engines', 'It\'s slow', 'You have to understand which part runs where'], answer: 2, explain: 'It can do the most and it\'s the most complicated.' }
  ],
  project:
  {
    id: 'who-builds-the-page-p',
    title: 'Three pages, three kitchens',
    instructions: `<p>Choose three pages from Plant Clinic or a page you know.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The three pages, and who uses them on what', placeholder: '...', rows: 4 }, { label: '2. Where is each one put together, and why?', placeholder: '...', rows: 4 }, { label: '3. What does the person see after one second?', placeholder: '...', rows: 4 }, { label: '4. What must never run in the browser?', placeholder: '...', rows: 4 }],
    checklist: ['At least two different answers', 'I thought of an old phone', 'Secret keys stay on the server'],
    model: `<p><b>1. Care instructions:</b> everybody, from search engines. Built in advance. After one second: the whole text.</p>
<p><b>2. Book a visit:</b> customers, on the phone. From the server. After one second: the free times. Choosing one works as soon as the small program is there.</p>
<p><b>3. Lena's list of photos:</b> Lena, on a tablet, all day. In the browser. After one second: grey cards, after two the photos.</p>
<p><b>Never in the browser:</b> the key for the payment service, and the check of who may see which photo.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
