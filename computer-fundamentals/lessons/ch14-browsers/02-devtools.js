(function () {
  window.LESSONS.push({
    id: 'devtools',
    title: 'DevTools: Inspect vs View Page Source',
    summary: 'The browser\'s built-in developer tools: why View Page Source and Inspect show different things, the Elements, Console, Network, Sources, Application and Performance panels, and what you can and cannot change from DevTools.',
    sections: [
      {
        heading: 'Two ways to look at a page',
        html: `
          <p>Right-click almost any web page and you get two options that sound alike but show very different things:</p>
          <table class="tbl">
            <tr><th></th><th>View Page Source</th><th>Inspect</th></tr>
            <tr><td>Shortcut</td><td><kbd>Ctrl</kbd>+<kbd>U</kbd> (Mac <kbd>⌥</kbd><kbd>⌘</kbd><kbd>U</kbd>)</td><td><kbd>F12</kbd> or <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>I</kbd> (Mac <kbd>⌥</kbd><kbd>⌘</kbd><kbd>I</kbd>)</td></tr>
            <tr><td>Shows</td><td>The <b>original HTML text</b> the server sent, exactly as it arrived</td><td>The <b>live DOM</b> (Lesson 1) as it is right now</td></tr>
            <tr><td>Changes when JavaScript runs?</td><td>No: it is a frozen copy of the download</td><td>Yes: it updates as scripts add, remove and edit elements</td></tr>
            <tr><td>Can you edit it?</td><td>No</td><td>Yes, temporarily, in your browser only</td></tr>
          </table>
          <p>On an old-style page the two look almost the same. On a modern app built with React, Vue or similar, the source may be nearly empty (a <code>&lt;div id="root"&gt;&lt;/div&gt;</code> and a script tag) while Inspect shows hundreds of elements, all created by JavaScript after loading.</p>
          <p>Inspect also shows the browser\'s fixes: if the HTML forgot a closing tag or put a table in the wrong place, the DOM shows the corrected tree, not what was written.</p>`
      },
      {
        heading: 'Elements and Console',
        html: `
          <p><b>Elements</b> shows the DOM tree on one side and the CSS for the selected element on the other.</p>
          <ul>
            <li>Click the arrow icon, then click anything on the page to jump to its element.</li>
            <li>Double-click text or an attribute to change it; tick and untick CSS rules; type new ones. The page updates at once.</li>
            <li>The box-model diagram shows margin, border, padding and content sizes, the first place to look when spacing is wrong.</li>
          </ul>
          <p><b>Console</b> shows messages and errors from the page\'s scripts, and lets you type JavaScript that runs inside the page. Try <code>document.title</code> or <code>document.querySelectorAll('a').length</code>. A red error here is often the reason a button "does nothing".</p>`
      },
      {
        heading: 'Network, Sources and Performance',
        html: `
          <ul>
            <li><b>Network</b> lists every request the page makes (Lesson 1): the HTML, each script, style sheet, image, font and data request, with status codes, sizes and a timing <b>waterfall</b>. Tick "Disable cache" to see a first visit; filter to "Fetch/XHR" to see the data an app loads.</li>
            <li><b>Sources</b> shows the downloaded files and lets you set <b>breakpoints</b>: pause the JavaScript at a line, look at the variables, and step through, like the debugger in a code editor.</li>
            <li><b>Performance</b> records a few seconds and shows what the main thread was doing: scripting, style, layout, paint. Long yellow blocks are slow JavaScript; purple is layout.</li>
            <li><b>Lighthouse</b> runs an automatic audit of speed, accessibility and good practice.</li>
          </ul>
          <p>The device toolbar (the phone icon) shows how the page looks on a phone-sized screen, and can slow down the network to mimic a weak connection.</p>`
      },
      {
        heading: 'The Application panel',
        html: `
          <p><b>Application</b> (called <b>Storage</b> in Firefox and Safari) shows everything a site has saved in your browser, the subject of the next lessons:</p>
          <ul>
            <li><b>Cookies</b> for each site, with their attributes (Lesson 3).</li>
            <li><b>Local storage</b> and <b>session storage</b>: simple key/value pairs (Lesson 4).</li>
            <li><b>IndexedDB</b>: a real database in the browser (Lesson 4).</li>
            <li><b>Cache storage</b> and <b>service workers</b> (Lesson 5).</li>
          </ul>
          <p>You can read, edit and delete any of it, and "Clear site data" wipes the lot for that site. This very course saves your progress there: open DevTools on this page, go to Application → Local storage, and look for a key ending in <code>progress.v1</code>.</p>`
      },
      {
        heading: 'What DevTools cannot do',
        html: `
          <p>Everything you change in DevTools happens <b>only in your own browser, only until you reload</b>. Editing a price on a shop page does not change the price on the server, and editing your bank balance does not give you money. The server never sees your edits.</p>
          <p>That has two sides:</p>
          <ul>
            <li>For learners, it is completely safe to experiment on any site: reload and it is back.</li>
            <li>For builders, it means <b>never trust the browser</b>. Anyone can change the page, the JavaScript or the requests it sends. Prices, permissions and checks must always be enforced on the server (Chapter 16).</li>
          </ul>
          <p>Beware of anyone who tells you to "paste this into the Console": it is a well-known scam to make you run code that steals your account (called self-XSS).</p>`
      }
    ],
    mistakes: [
      'Looking at View Page Source to find an element that JavaScript created, and not finding it.',
      'Thinking edits in DevTools change the real website.',
      'Ignoring red errors in the Console when a button does nothing.',
      'Pasting code from strangers into the Console.',
      'Testing speed with the cache on, then being surprised by slow first visits.'
    ],
    recap: [
      'View Page Source: the original HTML text as downloaded, frozen.',
      'Inspect: the live DOM after the browser\'s fixes and after JavaScript changed it.',
      'Elements and Console for structure, styles and errors; Network for every request.',
      'Sources for breakpoints, Performance for slow frames, Application for saved data.',
      'DevTools edits are local and temporary: servers must never trust the browser.'
    ],
    exercises: [
      {
        id: 'dev-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Source or Inspect?',
        instructions: '<p>Where would you see each thing?</p>',
        buckets: ['View Page Source only', 'Inspect (live DOM) only', 'Both'],
        items: [
          { text: 'A list of search results added by JavaScript after loading', bucket: 'Inspect (live DOM) only', why: 'Created after the HTML arrived.' },
          { text: 'An HTML comment the developer left in the file', bucket: 'Both', why: 'Comments become DOM nodes too, and are in the source text.' },
          { text: 'The page title written directly in the HTML', bucket: 'Both', why: 'It was in the download and is still in the DOM.' },
          { text: 'A <tbody> the browser added automatically to a table', bucket: 'Inspect (live DOM) only', why: 'The parser inserts it.' },
          { text: 'A dialog that JavaScript has since removed from the page', bucket: 'View Page Source only', why: 'It was sent, then deleted from the DOM.' },
          { text: 'A class added when you clicked a button', bucket: 'Inspect (live DOM) only', why: 'Changed by a script after loading.' }
        ],
        hint: 'Source is the download; Inspect is now.'
      },
      {
        id: 'dev-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'The button that does nothing',
        instructions: '<p>Mia clicks "Add to basket" and nothing happens. Which DevTools panel should she open first?</p>',
        options: [
          { text: 'Console, to look for a red JavaScript error', why: 'Correct. Most "nothing happens" bugs are a script error; Network is a good second stop.' },
          { text: 'Lighthouse', why: 'An audit will not show why one click failed.' },
          { text: 'Application, to delete cookies', why: 'Deleting data first loses evidence.' },
          { text: 'View Page Source', why: 'It shows the original HTML, not what happens on click.' }
        ],
        answer: 0,
        hint: 'Where do script errors appear?'
      },
      {
        id: 'dev-code',
        title: 'Source vs DOM',
        instructions: `<p>The server sent a list of item names (<code>source</code>). Then the page\'s JavaScript ran a list of edits: <code>{ op: 'add', name }</code> appends an item, <code>{ op: 'remove', name }</code> removes it. Write <code>compare(source, edits)</code> returning <code>{ dom, onlyInSource, onlyInDom }</code>: the final list as Inspect would show it, the names in the source but gone from the DOM, and the names in the DOM that were not in the source.</p>`,
        starter: `function compare(source, edits) {
}

console.log(compare(['Home', 'Loading…'], [
  { op: 'remove', name: 'Loading…' },
  { op: 'add', name: 'Tea' },
  { op: 'add', name: 'Cake' }
]));`,
        solution: `function compare(source, edits) {
  const dom = source.slice();
  for (const e of edits) {
    if (e.op === 'add') dom.push(e.name);
    else if (e.op === 'remove') { const i = dom.indexOf(e.name); if (i >= 0) dom.splice(i, 1); }
  }
  return {
    dom,
    onlyInSource: source.filter((n) => !dom.includes(n)),
    onlyInDom: dom.filter((n) => !source.includes(n))
  };
}

console.log(compare(['Home', 'Loading…'], [
  { op: 'remove', name: 'Loading…' },
  { op: 'add', name: 'Tea' },
  { op: 'add', name: 'Cake' }
]));`,
        tests: `
          const r = compare(['Home', 'Loading…'], [{ op: 'remove', name: 'Loading…' }, { op: 'add', name: 'Tea' }, { op: 'add', name: 'Cake' }]);
          test('dom', () => assertEqual(r.dom.join(','), 'Home,Tea,Cake'));
          test('only in source', () => assertEqual(r.onlyInSource.join(','), 'Loading…'));
          test('only in dom', () => assertEqual(r.onlyInDom.join(','), 'Tea,Cake'));
          test('no edits', () => assertEqual(compare(['a'], []).onlyInDom.length, 0));
        `,
        hint: 'Copy the source, apply the edits, then compare the two lists.'
      }
    ],
    quiz: [
      { q: 'View Page Source shows…', options: ['The live page after JavaScript ran', 'The original HTML text the server sent', 'The server\'s database', 'Only the CSS'], answer: 1, explain: 'A frozen copy of the download.' },
      { q: 'Inspect (the Elements panel) shows…', options: ['The original download', 'The live DOM as it is now', 'Only images', 'Your browsing history'], answer: 1, explain: 'It updates as scripts change the page.' },
      { q: 'You change a price to £0 in the Elements panel. What happens on the shop\'s server?', options: ['The price changes for everyone', 'Nothing: the edit is only in your browser until you reload', 'You get the item free', 'The site crashes'], answer: 1, explain: 'Servers must check prices themselves.' },
      { q: 'Which panel lists every request with status codes and timings?', options: ['Elements', 'Network', 'Console', 'Application'], answer: 1, explain: 'With a waterfall chart.' },
      { q: 'Where do you look at a site\'s cookies and local storage?', options: ['Network', 'Application (Storage)', 'Performance', 'Sources'], answer: 1, explain: 'You can also clear site data there.' },
      { q: 'Someone online says "paste this into your browser console to unlock a feature". You should…', options: ['Paste it', 'Refuse: it is a known scam to run code as you', 'Paste half of it', 'Reload first, then paste'], answer: 1, explain: 'Self-XSS can steal your account.' }
    ],
    project: {
      id: 'dev-project',
      kind: 'decision',
      title: 'Investigate a broken page',
      instructions: '<p>A friend\'s portfolio site shows a blank area where a photo gallery should be. They say "it works on my computer". Write the DevTools steps you would take to find the cause.</p>',
      prompts: [
        { label: 'Panels to open, in order, and what you look for in each', rows: 5 },
        { label: 'How you would tell "never loaded" from "loaded but hidden"', rows: 3 },
        { label: 'How you would test a first-time visitor', rows: 2 }
      ],
      checklist: [
        'Console checked for red errors',
        'Network checked for failed (red, 404 or blocked) requests',
        'Elements used to see whether the gallery elements exist and their CSS',
        'Cache disabled or a private window used to mimic a first visit',
        'No real data or the live site changed while testing'
      ],
      model: '<p><b>Order:</b> Console (an error stopping the gallery script?), then Network (did gallery.js or the images fail, for example 404 because the file name case differs on the server?), then Elements (are the image elements in the DOM?).</p><p><b>Never loaded vs hidden:</b> if the elements are missing from Elements, the script never built them; if they exist, check the Styles pane for display:none, zero height or a wrong path in the src.</p><p><b>First visit:</b> tick Disable cache in Network, or use a private window, since "works on my computer" is often a cached old file.</p>',
      hint: 'Errors first, then requests, then the DOM.'
    }
  });
})();
