window.LESSONS.push({
  id: 'hearing-screen',
  title: 'Hearing a screen',
  summary: 'Headings, names, order and alt text.',
  sections: [
    {
      heading: '"Button. Button. Image."',
      html: `
<p>Close your eyes and let somebody read this aloud: <i>"Button. Button. Link, click here. Image, IMG 4711 final 2 dot jpg. Button."</i> That's what the old ticket page sounded like. A <b>screen reader</b> reads out what's in the code: VoiceOver on Apple devices, TalkBack on Android, NVDA and JAWS on Windows. It can't see that the heart is a heart.</p>
`
    },
    {
      heading: 'How people listen',
      html: `
<p>Nobody listens to a page from top to bottom. Practised listeners jump:</p>
<ul><li><b>From heading to heading.</b> The most popular way. That's why headings have to be real ones, in levels without gaps: 1, then 2, then 3.</li><li><b>To the landmarks:</b> navigation, main part, footer.</li><li><b>Through a list of all links.</b> "Click here, click here, more, more" is worthless there. "Timetable for Alder" isn't.</li><li><b>Fast.</b> Often two to three times as fast as we speak. So the important word goes first.</li></ul>
`
    },
    {
      heading: 'Three things for every part',
      html: `
<p><b>Name</b> (What's it called?), <b>role</b> (What is it?), <b>state</b> (On, off, open, chosen?). Whoever uses real HTML elements gets two of them for free: <code>&lt;button&gt;</code>, <code>&lt;h1&gt;</code>, <code>&lt;input type="checkbox"&gt;</code>. The name you have to give yourself. Three quarters of the work is already done if the developers don't build a button out of a coloured box.</p>
`
    },
    {
      heading: 'What does an alt text say?',
      html: `
<p>Ask: <b>"What would I say if I described this page over the phone?"</b></p>
<div class="tbl"><table><tr><th>Picture</th><th>Alt text</th></tr><tr><td>Photo that shows what it's about</td><td>"Long, empty beach with a red lighthouse"</td></tr><tr><td>Icon as a button</td><td>what it <b>does</b>: "Close", not "Cross"</td></tr><tr><td>Decoration, a wavy line</td><td>empty: <code>alt=""</code>, then it's skipped</td></tr><tr><td>Chart</td><td>the statement: "Passengers have doubled since 2020", and the table next to it</td></tr><tr><td>Icon next to a word that says the same</td><td>empty, or you hear it twice</td></tr></table></div>
<p>No "Picture of ...", that's said already. And no text inside pictures.</p>
`,
      tip: 'Try it tonight. On an iPhone: Settings, Accessibility, VoiceOver. First practise how to switch it off again (three times on the side button, if you set the shortcut). Then close your eyes and buy something small.'
    }
  ],
  exercises: [
    {
      id: 'hearing-screen-1',
      title: 'Give the page a voice',
      instructions: `<p>Below the page, you see what a screen reader says. Repair the code so that everything has a name and a role. The look stays.</p>`,
      kind: 'live',
      files: {
      'index.html': `<div class="top">
  <button class="ic">&#8592;</button>
  <button class="ic">&#9825;</button>
</div>
<div class="title">Tern</div>
<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='90'%3E%3Crect width='300' height='90' fill='%23bcd8d8'/%3E%3Cpath d='M0 60h300v30H0z' fill='%23e3c98f'/%3E%3Cpath d='M220 15h16v48h-16z' fill='%23b04a1c'/%3E%3C/svg%3E">
<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='8'%3E%3Cpath d='M0 4h300' stroke='%2317695f' stroke-width='3'/%3E%3C/svg%3E">
<p>Beach and café, 75 minutes. <a href="#t">Click here</a></p>
<div class="buy">Buy ticket</div>`,
      'style.css': `.title, h1 { font-size: 28px; font-weight: 700; margin: 8px 0; }
.ic { width: 44px; height: 44px; font-size: 20px; border: 0; border-radius: 10px; background: #e8d9ba; color: #2e241b; }
.top { display: flex; justify-content: space-between; }
img { display: block; max-width: 100%; border-radius: 8px; margin: 6px 0; }
a { color: #17695f; }
.buy { box-sizing: border-box; width: 100%; border: 0; font: 700 17px system-ui, sans-serif; text-align: center; padding: 14px; border-radius: 10px; background: #17695f; color: #fff8ea; }`
    },
      show: ['index.html'], w: 340, h: 380, tree: true,
      goals: [
      { t: 'The two icon buttons have names that say what they do', js: `return all('button.ic').length === 2 && /back/i.test(name(all('button.ic')[0])) && /(favou?rite|save|like|remember)/i.test(name(all('button.ic')[1]));` },
      { t: '"Tern" is a heading of level 1', js: `return !!q('h1') && /Tern/.test(q('h1').textContent);` },
      { t: 'The photo has a description, without "picture of"', js: `var i = all('img')[0], a = i.getAttribute('alt') || ''; return a.length > 8 && !/picture|image|photo/i.test(a);` },
      { t: 'The green line is decoration and is skipped', js: `return all('img')[1].getAttribute('alt') === '';` },
      { t: 'The link says where it goes', js: `return !!q('a') && !/click|here|more/i.test(name('a')) && name('a').length > 5;` },
      { t: '"Buy ticket" is a real button', js: `return /button/i.test(role('.buy')) && q('.buy').tagName === 'BUTTON';` }
    ],
      hint: '<code>&lt;button class="ic" aria-label="Back"&gt;</code>, <code>&lt;h1&gt;Tern&lt;/h1&gt;</code>, <code>alt="Empty beach with a red lighthouse"</code>, <code>alt=""</code>, <code>&lt;a href="#t"&gt;Timetable for Tern&lt;/a&gt;</code>, <code>&lt;button class="buy"&gt;</code>.',
      solution: `=== index.html
<div class="top">
  <button class="ic" aria-label="Back">&#8592;</button>
  <button class="ic" aria-label="Favourite" aria-pressed="false">&#9825;</button>
</div>
<h1>Tern</h1>
<img alt="Long, empty beach with a red lighthouse" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='90'%3E%3Crect width='300' height='90' fill='%23bcd8d8'/%3E%3Cpath d='M0 60h300v30H0z' fill='%23e3c98f'/%3E%3Cpath d='M220 15h16v48h-16z' fill='%23b04a1c'/%3E%3C/svg%3E">
<img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='8'%3E%3Cpath d='M0 4h300' stroke='%2317695f' stroke-width='3'/%3E%3C/svg%3E">
<p>Beach and café, 75 minutes. <a href="#t">Timetable for Tern</a></p>
<button class="buy">Buy ticket</button>`
    },
    {
      id: 'hearing-screen-2',
      title: 'Which alt text for the cancel button with a bin icon?',
      instructions: `<p>The button deletes a saved trip. There's only an icon.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Bin"', why: 'What it shows, not what it does.' },
      { text: '"Delete trip to Tern"', why: 'The action and the object.' },
      { text: '"Icon of a dark red bin with a lid on a round button"', why: 'Nicely described, but useless.' }
    ],
      answer: 1
    },
    {
      id: 'hearing-screen-3',
      title: 'Description or empty?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Description', 'Empty'],
      items: [
      { text: 'Map that shows where pier 3 is', bucket: 'Description', why: 'Nobody else says it.' },
      { text: 'A wave as an ornament under the heading', bucket: 'Empty', why: 'Decoration.' },
      { text: 'Icon button with a magnifying glass', bucket: 'Description', why: '"Search".' },
      { text: 'Bicycle icon right beside the word "Bicycle"', bucket: 'Empty', why: 'Otherwise you hear it twice.' },
      { text: 'Chart of punctuality', bucket: 'Description', why: 'The statement, in one sentence.' }
    ]
    }
  ],
  quiz: [
    { q: 'What three things does a screen reader need for every control?', options: ['Colour, size, position', 'Name, role and state', 'Title, author, date'], answer: 1, explain: '"Favourite, switch, off."' },
    { q: 'A wavy line decorates the page. What alt text does it get?', options: ['"Wavy line in teal, slightly curved"', '"Decoration"', 'An empty one: <code>alt=""</code>'], answer: 2, explain: 'Then it\'s skipped.' },
    { q: 'Why do headings need levels without gaps?', options: ['So that the search engine shows the page further up and more people come to visit it', 'Because many people jump from heading to heading and build a map in their head that way', 'Because it looks better'], answer: 1, explain: '1, then 2, then 3.' }
  ],
  project:
  {
    id: 'hearing-screen-p',
    title: 'Write the voice of a page',
    instructions: `<p>Take a page of your project and write down what should be heard, line by line.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The headings with their levels', placeholder: '...', rows: 4 }, { label: 'Every button: name, role, state', placeholder: '...', rows: 4 }, { label: 'Every picture: alt text or empty?', placeholder: '...', rows: 4 }, { label: 'The order: what comes first, what last?', placeholder: '...', rows: 4 }, { label: 'Which message is read out by itself when something changes?', placeholder: '...', rows: 4 }],
    checklist: ['If I read the list aloud with closed eyes, I understand the page'],
    model: `<p><b>Page "Tonight".</b></p>
<ol><li>Heading 1: "Tonight"</li><li>"Paper bin, Alex's turn"</li><li>"Done", button</li><li>"Swap", button</li><li>Heading 2: "This week"</li><li>List with 3 entries: "Tuesday, organic waste, Jo, done"</li></ol>
<p><b>Picture:</b> the drawing of the bin, empty, since the word is beside it.</p>
<p><b>By itself:</b> after "Done": "Saved. Thank you, Alex."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
