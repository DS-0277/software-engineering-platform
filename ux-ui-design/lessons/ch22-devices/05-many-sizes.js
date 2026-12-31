window.LESSONS.push({
  id: 'many-sizes',
  title: 'One product, many sizes',
  summary: 'Phone, tablet, folding, desktop.',
  sections: [
    {
      heading: 'Just larger isn\'t better',
      html: `
<p>The app on the tablet: the phone page, inflated. Buttons 700 pixels wide, a line of text as long as a street. On the computer: a narrow strip in the middle, and nothing to the left or right.</p>
<p>You know <b>fluid</b> from Chapter 13: widths that adapt. Now comes the second step: at certain widths, the <b>arrangement</b> changes. These places are called <b>breakpoints</b>.</p>
`
    },
    {
      heading: 'Three patterns are enough for most things',
      html: `
<ol><li><b>List and details:</b> one after the other when it's narrow, side by side when it's wide.</li><li><b>Columns fill up:</b> cards 1, 2, 3, 4 side by side. Without a fixed breakpoint, the layout does that by itself: "as many as fit, at least 260 wide".</li><li><b>Side column:</b> filters or navigation move from a sheet to the side.</li></ol>
<p>And keep a <b>maximum width:</b> text at most about 75 letters per line, forms about 480 pixels. Empty space on the side is allowed.</p>
`
    },
    {
      heading: 'Breakpoints come from the content',
      html: `
<p>Not "iPad width", but: <b>where does my layout get ugly?</b> Pull slowly, and set the breakpoint there. Usually, two or three are enough. Typical ranges: up to about 600 narrow, up to about 900 medium, above that wide. Google calls them "compact, medium, expanded".</p>
<p>Newer: <b>container queries.</b> A card asks not "How wide is the screen?" but "How wide is <b>my box</b>?". Then the same card fits into a side column and a large page.</p>
`
    },
    {
      heading: 'Folding phones',
      html: `
<p>Folded a phone, unfolded a small tablet. The most important rule: <b>nothing gets lost when unfolding.</b> Whoever was in the middle of a form still is. And no button exactly on the crease.</p>
`,
      tip: 'Design the narrow and the widest version first. What lies in between follows nearly by itself. If you only draw the phone, the desktop comes about by chance.'
    }
  ],
  exercises: [
    {
      id: 'many-sizes-1',
      title: 'One, two, three columns',
      instructions: `<p>Three islands stand one below the other, however wide the page is. Let them stand side by side as soon as there's room, at least 200 pixels per card, without a fixed number.</p>`,
      kind: 'live',
      files: {
      'index.html': `<h2>Where to?</h2>
<div class="cards">
  <article><h3>Alder</h3><p>Harbour and shops, 35 min</p></article>
  <article><h3>Rowan</h3><p>Forest and lighthouse, 50 min</p></article>
  <article><h3>Tern</h3><p>Beach and café, 75 min</p></article>
</div>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
article { background: #e8d9ba; border-radius: 12px; padding: 14px; margin-bottom: 12px; }
h3, p { margin: 0; }`
    },
      lock: ['index.html'], show: ['style.css'], w: 700, h: 300, widths: [300, 500, 700],
      goals: [
      { t: 'At 700 pixels, all three stand side by side', js: `return at(700, function () { var a = all('article').map(function (x) { return Math.round(x.getBoundingClientRect().top); }); return a[0] === a[1] && a[1] === a[2]; });` },
      { t: 'At 320, they stand one below the other', js: `return at(700, function () { return Math.round(all('article')[0].getBoundingClientRect().top) === Math.round(all('article')[1].getBoundingClientRect().top); }) && at(320, function () { var a = all('article').map(function (x) { return Math.round(x.getBoundingClientRect().top); }); return a[0] < a[1] && a[1] < a[2]; });` },
      { t: 'At 500, there are exactly two in the first row', js: `return at(500, function () { var a = all('article').map(function (x) { return Math.round(x.getBoundingClientRect().top); }); return a[0] === a[1] && a[2] > a[1]; });` },
      { t: 'Between the cards, there are at least 12 pixels', js: `return at(700, function () { var a = all('article').map(function (x) { return x.getBoundingClientRect(); }); return a[1].left - a[0].right >= 11.5; });` }
    ],
      hint: '<code>.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }</code> and take the margin off the articles.',
      solution: `=== style.css
body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
article { background: #e8d9ba; border-radius: 12px; padding: 14px; }
h3, p { margin: 0; }`
    },
    {
      id: 'many-sizes-2',
      title: 'Where do you set the breakpoint?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Every 100 pixels, to be on the safe side', why: 'Ten layouts to look after.' },
      { text: 'At the width of the latest iPhone', why: 'Next year, there\'s another one.' },
      { text: 'Where the layout begins to look bad', why: 'The content decides.' }
    ],
      answer: 2
    },
    {
      id: 'many-sizes-3',
      title: 'Which pattern?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['List and details', 'Columns fill up', 'Side column'],
      items: [
      { text: 'Mail', bucket: 'List and details', why: 'Side by side on the tablet.' },
      { text: 'Photos of the islands', bucket: 'Columns fill up', why: '1, 2, 3, 4.' },
      { text: 'Filters of a shop', bucket: 'Side column', why: 'On the phone in a sheet.' },
      { text: 'Settings', bucket: 'List and details', why: 'Topic on the left, content on the right.' },
      { text: 'Tiles on a dashboard', bucket: 'Columns fill up', why: 'As many as fit.' }
    ]
    }
  ],
  quiz: [
    { q: 'What happens at a breakpoint?', options: ['The arrangement changes', 'The page becomes larger', 'The page is loaded once more, in a version that fits the kind of device'], answer: 0, explain: 'For example list and details side by side.' },
    { q: 'Where do breakpoints come from?', options: ['From the list of the most sold devices', 'From the content: where it begins to look bad', 'From the rule that there has to be one for every hundred pixels of width'], answer: 1, explain: 'Pull slowly and look.' },
    { q: 'What must not happen when somebody unfolds the phone?', options: ['That the arrangement changes', 'That the letters stay the same size', 'That what\'s been typed in or the place gets lost'], answer: 2, explain: 'Same task, more room.' }
  ],
  project:
  {
    id: 'many-sizes-p',
    title: 'Three widths',
    instructions: `<p>Design a page of your project for narrow, medium and wide.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page, which pattern?', placeholder: '...', rows: 4 }, { label: 'Narrow: what\'s visible?', placeholder: '...', rows: 4 }, { label: 'Medium: what\'s added?', placeholder: '...', rows: 4 }, { label: 'Wide: what\'s added, and where\'s the maximum width?', placeholder: '...', rows: 4 }, { label: 'At which width does your layout get ugly?', placeholder: '...', rows: 4 }],
    checklist: ['I tried it out by pulling at the window'],
    model: `<p><b>Week.</b> Pattern: list and details.</p>
<p><b>Narrow:</b> seven rows. A tap opens the day.</p>
<p><b>Medium:</b> rows on the left, the day on the right.</p>
<p><b>Wide:</b> a calendar of four weeks, the day as a column on the right. Maximum 1,100, centred.</p>
<p><b>Ugly:</b> at 540 the rows were too long, at 880 the calendar cells were wide enough. Two breakpoints.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
