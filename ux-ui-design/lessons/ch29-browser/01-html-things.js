window.LESSONS.push({
  id: 'html-things',
  title: 'HTML: what things are',
  summary: 'Headings, lists, buttons and forms.',
  sections: [
    {
      heading: 'Why a designer should be able to do this',
      html: `
<p>Theo's screen shows Noor's design. "The line is too long," says Noor. Theo changes a number, the browser jumps, and it's right. Noor thinks: <i>That was all? I could do that.</i></p>
<p>You don't have to become a developer. But whoever understands the <b>material</b> designs better things. A carpenter knows wood. The material of websites is called <b>HTML</b> and <b>CSS</b>.</p>
<ul><li><b>HTML</b> says <b>what</b> something is: heading, list, button.</li><li><b>CSS</b> says <b>how</b> it looks: colour, size, place.</li><li><b>JavaScript</b> says what <b>happens</b>. We don't need it here.</li></ul>
`
    },
    {
      heading: 'Your first page',
      html: `
<p>HTML consists of <b>elements</b>. Most have a beginning and an end: <code>&lt;h1&gt;Tern&lt;/h1&gt;</code>. The words in the angle brackets are called <b>tags</b>.</p>
`
    },
    {
      heading: 'What you got for free',
      html: `
<p>Without a single line of CSS, the title became large, the list got dots, and the button can be pressed, reached with Tab and announced. <b>That's the reward for using the right element.</b> Whoever builds a button from a <code>&lt;div&gt;</code> has to build all of that by hand, and usually forgets half of it.</p>
`
    },
    {
      heading: 'The twenty most important elements',
      html: `
<div class="tbl"><table><tr><th>Job</th><th>Elements</th></tr><tr><td>Areas of a page</td><td><code>header</code>, <code>nav</code>, <code>main</code>, <code>section</code>, <code>footer</code></td></tr><tr><td>Text</td><td><code>h1</code> to <code>h6</code>, <code>p</code>, <code>strong</code>, <code>em</code></td></tr><tr><td>Lists</td><td><code>ul</code> (dots), <code>ol</code> (numbers), <code>li</code></td></tr><tr><td>Go somewhere</td><td><code>a href="..."</code></td></tr><tr><td>Do something</td><td><code>button</code></td></tr><tr><td>Picture</td><td><code>img src="..." alt="..."</code></td></tr><tr><td>Form</td><td><code>form</code>, <code>label</code>, <code>input</code>, <code>select</code>, <code>textarea</code></td></tr><tr><td>No meaning, only to group</td><td><code>div</code>, <code>span</code></td></tr></table></div>
<p><b>The rule that decides most often:</b> <i>does it take me somewhere? <code>a</code>. Does it do something here? <code>button</code>.</i></p>
`
    },
    {
      heading: 'Attributes',
      html: `
<p>Extra information stands in the opening tag: <code>&lt;img src="ferry.jpg" alt="Ferry in the harbour"&gt;</code>. The most important ones for you: <code>alt</code> (what's in the picture), <code>href</code> (where to), <code>for</code> and <code>id</code> (which label belongs to which field), <code>class</code> (a name for CSS).</p>
`,
      examples: [
        { caption: 'A field that everybody can use', noRun: true, lang: 'html', code: `<label for="email">Email address</label>
<input id="email" type="email" autocomplete="email">` }
      ]
    },
    {
      heading: 'The type of the field',
      html: `
<p><code>type="email"</code> brings up the keyboard with the @ sign on the phone. <code>autocomplete</code> lets the phone fill it in. Two words, half the typing.</p>
`,
      tip: 'Right-click on any website and choose "Inspect". You\'ll see its HTML, and you can even change it. Only on your screen, so nothing can break.'
    }
  ],
  exercises: [
    {
      id: 'html-things-1',
      title: 'A form for Marek',
      instructions: `<p>The form looks finished, but clicking the words does nothing, and the phone shows the wrong keyboard. Repair it.</p>`,
      kind: 'live',
      files: {
      'index.html': `<h1>Your ticket</h1>
<div>Email address</div>
<input type="text">
<div>Passengers</div>
<input type="text">
<div>Continue</div>`,
      'style.css': `label { display: block; margin: 12px 0 4px; font-weight: 600; }
input, button { font: inherit; padding: 10px; }
button { margin-top: 16px; }`
    },
      show: ['index.html'], tree: true, w: 340, h: 330,
      goals: [
      { t: 'The first field is called "Email address", through its label', js: `return all('input').length >= 2 && /email/i.test(name(all('input')[0]));` },
      { t: 'The second field is called "Passengers", through its label', js: `return all('input').length >= 2 && /passengers/i.test(name(all('input')[1])) && all('label').length === 2;` },
      { t: 'The phone brings the right keyboards: <code>type="email"</code> and <code>type="number"</code>', js: `return !!q('input[type=email]') && !!(q('input[type=number]') || q('input[inputmode=numeric]'));` },
      { t: '"Continue" is a button', js: `return !!q('button') && /Continue/.test(q('button').textContent);` }
    ],
      hint: '<code>&lt;label for="email"&gt;Email address&lt;/label&gt;</code> and <code>&lt;input id="email" type="email"&gt;</code>: <code>for</code> and <code>id</code> have the same word.',
      solution: `=== index.html
<h1>Your ticket</h1>
<label for="email">Email address</label>
<input id="email" type="email" autocomplete="email">
<label for="people">Passengers</label>
<input id="people" type="number" min="1">
<button>Continue</button>`
    },
    {
      id: 'html-things-2',
      title: 'Which element?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['button', 'a', 'h2'],
      items: [
      { text: '"Buy ticket"', bucket: 'button', why: 'Does something.' },
      { text: '"To the timetable"', bucket: 'a', why: 'Takes you to a page.' },
      { text: 'The heading of a section', bucket: 'h2', why: 'Order of the page.' },
      { text: '"Add a bicycle"', bucket: 'button', why: 'Changes something here.' },
      { text: '"Terms, page 4"', bucket: 'a', why: 'Another place.' },
      { text: '"Sailings today", in bold above the list', bucket: 'h2', why: 'It\'s a heading, not only bold text.' }
    ]
    },
    {
      id: 'html-things-3',
      title: 'A designer chooses `h4` because the size is right',
      instructions: `<p>The page has an <code>h1</code>, then immediately an <code>h4</code>. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take a div with bold text', why: 'Then the heading\'s gone altogether.' },
      { text: 'Fine, it looks good', why: 'The table of contents for the screen reader has a hole.' },
      { text: 'Take h2 and set the size in CSS', why: 'HTML says what, CSS says how.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does HTML say?', options: ['How things look', 'What things are', 'How quickly the page is loaded, and from which computer in which country it comes'], answer: 1, explain: 'CSS is responsible for the looks.' },
    { q: '"To the timetable" takes you to another page. Which element?', options: ['<code>a</code>', '<code>button</code>', '<code>div</code>, with a line of JavaScript that then opens the page with the timetable'], answer: 0, explain: 'Somewhere: <code>a</code>. Do something: <code>button</code>.' },
    { q: 'Why not build a button from a <code>div</code>?', options: ['Because it can\'t be coloured', '<code>div</code> is forbidden', 'Because keyboard, focus and the name for screen readers are missing'], answer: 2, explain: 'With <code>button</code>, all of that is free.' }
  ],
  project:
  {
    id: 'html-things-p',
    title: 'A page of your own',
    instructions: `<p>Write a small page about something you like. In the project, only the bones: no CSS needed.</p>`,
    kind: 'live',
    files: {
    'index.html': `<p>My page</p>`,
    'style.css': `body { font-size: 17px; }`
  },
    show: ['index.html'], tree: true, w: 340, h: 380,
    goals: [
    { t: 'Exactly one <code>h1</code>, and at least two <code>h2</code>', js: `return all('h1').length === 1 && all('h2').length >= 2;` },
    { t: 'The levels of the headings have no hole', js: `var L = heads(); return L.length > 2 && L[0] === 1 && L.every(function (n, i) { return !i || n <= L[i - 1] + 1; });` },
    { t: 'A list with at least three points', js: `return !!q('ul, ol') && all('li').length >= 3;` },
    { t: 'A link and a button, each with a clear name', js: `return !!q('a[href]') && name('a[href]').length > 3 && !!q('button') && name('button').length > 3;` }
  ],
    solution: `=== index.html
<h1>Lime Street 4</h1>
<p>Who takes the bins out?</p>
<h2>This week</h2>
<ul>
  <li>Tuesday: Alex, paper</li>
  <li>Thursday: Jo, glass</li>
  <li>Friday: Sam, rest</li>
</ul>
<button>I've done it</button>
<h2>Questions?</h2>
<p><a href="#rules">Read the house rules</a></p>`
  }
});
