(function () {
  window.LESSONS.push({
    id: 'loading-a-page',
    title: 'How a Browser Loads a Page',
    summary: 'What happens between typing an address and seeing a page: finding the server, asking for the HTML, parsing it into the DOM, fetching CSS, scripts and images, building the render tree, then layout, paint and compositing, and why scripts can block all of it.',
    sections: [
      {
        heading: 'A browser is an operating system for web pages',
        html: `
          <p>A modern browser (Chrome, Edge, Safari, Firefox) is one of the most complicated programs on your computer. It downloads code from strangers, runs it safely, draws it at 60 frames a second and remembers things for later.</p>
          <p>Inside, it is several cooperating processes (Chapter 10):</p>
          <ul>
            <li>A <b>browser process</b> for the address bar, tabs and bookmarks.</li>
            <li>A <b>renderer process</b> per site, sandboxed, which turns HTML, CSS and JavaScript into pixels. If one crashes, only that tab dies ("Aw, snap!").</li>
            <li>A <b>GPU process</b> for drawing (Chapter 5) and a <b>network process</b> for downloads.</li>
          </ul>
          <p>The parts that turn code into pixels are the <b>rendering engine</b> (Blink in Chrome and Edge, WebKit in Safari, Gecko in Firefox) and the <b>JavaScript engine</b> (V8, JavaScriptCore, SpiderMonkey), which uses the JIT compilers of Chapter 12.</p>`
      },
      {
        heading: 'From address to HTML',
        html: `
          <ol>
            <li>You type <code>https://example.com/shop</code>. The browser splits it into a <b>scheme</b> (https), a <b>host</b> (example.com) and a <b>path</b> (/shop).</li>
            <li><b>DNS</b> turns the host name into an IP address, the server\'s number on the internet (Chapter 15).</li>
            <li>The browser connects and sets up encryption (the "s" in https).</li>
            <li>It sends an <b>HTTP request</b>: <code>GET /shop</code>, plus headers such as which languages you prefer and any cookies for that site (Lesson 3).</li>
            <li>The server answers with a <b>status code</b> (200 OK, 404 Not Found, 301 Moved) and the HTML.</li>
          </ol>
          <p>Networking gets its own course. For now the key fact is that every file on a page (HTML, each CSS file, each script, each image) is a separate request, and each takes time.</p>`
      },
      {
        heading: 'Parsing: HTML to the DOM',
        html: `
          <p>The HTML arrives as plain text. The browser <b>parses</b> it (like the compiler front end in Chapter 12) into a tree of objects called the <b>DOM</b> (Document Object Model): one node for each element, attribute and piece of text.</p>
          <pre><code>&lt;body&gt;                      body
  &lt;h1&gt;Shop&lt;/h1&gt;              ├── h1 ── "Shop"
  &lt;ul&gt;                       └── ul
    &lt;li&gt;Tea&lt;/li&gt;                 ├── li ── "Tea"
    &lt;li&gt;Cake&lt;/li&gt;                └── li ── "Cake"
  &lt;/ul&gt;
&lt;/body&gt;</code></pre>
          <p>The parser is very forgiving: a missing closing tag is quietly fixed, so the DOM can differ from what was written. As it parses, it finds <code>&lt;link&gt;</code>, <code>&lt;script&gt;</code> and <code>&lt;img&gt;</code> tags and starts fetching those files. CSS is parsed into a second tree, the <b>CSSOM</b>.</p>
          <p>JavaScript can then change the DOM at any time: add items, remove them, change text. That is how most modern pages are built, and why "what the server sent" and "what you see" can be very different (Lesson 2).</p>`
      },
      {
        heading: 'Layout, paint and composite',
        html: `
          <ol>
            <li><b>Style</b>: combine the DOM and CSSOM to work out every visible element\'s final styles (the <b>render tree</b>; hidden elements are left out).</li>
            <li><b>Layout</b> (or reflow): work out each box\'s exact position and size, given the window width.</li>
            <li><b>Paint</b>: draw text, colours, borders and images into layers.</li>
            <li><b>Composite</b>: the GPU stacks the layers into the final picture.</li>
          </ol>
          <p>When something changes, the browser redoes only what it must. Changing a colour needs repaint; changing a width needs layout again, which can ripple through the whole page. Moving something with CSS <code>transform</code> can often skip straight to compositing, which is why smooth animations use it.</p>
          <p>To stay smooth at 60 frames a second, all of this plus your JavaScript must fit in about <b>16 ms</b> per frame.</p>`
      },
      {
        heading: 'Scripts that block',
        html: `
          <p>A plain <code>&lt;script src="app.js"&gt;</code> in the middle of the HTML makes the parser <b>stop</b>, download the script, run it, and only then carry on, because the script might change the page being parsed. A slow script at the top means a blank page.</p>
          <table class="tbl">
            <tr><th>Tag</th><th>Downloads</th><th>Runs</th></tr>
            <tr><td><code>&lt;script&gt;</code></td><td>Blocking parsing</td><td>At once, before parsing continues</td></tr>
            <tr><td><code>&lt;script defer&gt;</code></td><td>In parallel</td><td>After the HTML is parsed, in order</td></tr>
            <tr><td><code>&lt;script async&gt;</code></td><td>In parallel</td><td>As soon as it arrives, in any order</td></tr>
          </table>
          <p>The browser runs page JavaScript on one <b>main thread</b>, the same one that does layout and responds to clicks. A long-running script freezes the page: clicks do nothing until it finishes.</p>`
      }
    ],
    mistakes: [
      'Thinking the page is one download; every image, script and style sheet is its own request.',
      'Putting large blocking scripts at the top of the HTML.',
      'Animating width or top instead of transform, forcing layout every frame.',
      'Assuming the DOM is exactly the HTML that was sent.',
      'Running heavy JavaScript on the main thread and freezing clicks.'
    ],
    recap: [
      'Browsers use separate, sandboxed processes; rendering and JavaScript engines do the work.',
      'URL → DNS → connection → HTTP request → status code and HTML.',
      'HTML is parsed into the DOM, CSS into the CSSOM; JavaScript can change the DOM.',
      'Style → layout → paint → composite, ideally inside 16 ms per frame.',
      'Plain scripts block parsing; defer and async do not.'
    ],
    exercises: [
      {
        id: 'load-order',
        kind: 'scenario',
        type: 'order',
        title: 'From address to pixels',
        instructions: '<p>Put the steps in order.</p>',
        items: [
          'Look up the host name with DNS',
          'Send the HTTP request and receive the HTML',
          'Parse the HTML into the DOM (and CSS into the CSSOM)',
          'Work out styles and lay out every box',
          'Paint the layers',
          'Composite the layers on the GPU'
        ],
        hint: 'Network first, then parsing, then drawing.'
      },
      {
        id: 'load-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'What does this change cost?',
        instructions: '<p>Which work does each change make the browser redo?</p>',
        buckets: ['Layout, paint and composite', 'Paint and composite', 'Composite only'],
        items: [
          { text: 'Changing a box\'s width', bucket: 'Layout, paint and composite', why: 'Sizes and positions change.' },
          { text: 'Changing a text colour', bucket: 'Paint and composite', why: 'Same boxes, different pixels.' },
          { text: 'Sliding a menu in with transform: translateX', bucket: 'Composite only', why: 'The layer just moves.' },
          { text: 'Adding a new paragraph to the page', bucket: 'Layout, paint and composite', why: 'Everything below moves down.' },
          { text: 'Fading a layer with opacity', bucket: 'Composite only', why: 'The GPU blends the layer.' },
          { text: 'Changing a background colour', bucket: 'Paint and composite', why: 'No sizes change.' }
        ],
        hint: 'Does anything move or change size?'
      },
      {
        id: 'load-code',
        title: 'Count the DOM',
        instructions: `<p>A DOM tree is given as nested objects <code>{ tag, children }</code>, where a text node is a plain string. Write <code>countNodes(node)</code> returning <code>{ elements, text, depth }</code>: the number of element nodes, the number of text nodes and the depth of the deepest node (the root element is depth 1; its text or children are depth 2).</p>`,
        starter: `function countNodes(node) {
}

const page = { tag: 'body', children: [
  { tag: 'h1', children: ['Shop'] },
  { tag: 'ul', children: [{ tag: 'li', children: ['Tea'] }, { tag: 'li', children: ['Cake'] }] }
] };
console.log(countNodes(page));`,
        solution: `function countNodes(node) {
  let elements = 0, text = 0, depth = 0;
  function walk(n, d) {
    depth = Math.max(depth, d);
    if (typeof n === 'string') { text++; return; }
    elements++;
    for (const c of n.children || []) walk(c, d + 1);
  }
  walk(node, 1);
  return { elements, text, depth };
}

const page = { tag: 'body', children: [
  { tag: 'h1', children: ['Shop'] },
  { tag: 'ul', children: [{ tag: 'li', children: ['Tea'] }, { tag: 'li', children: ['Cake'] }] }
] };
console.log(countNodes(page));`,
        tests: `
          const page = { tag: 'body', children: [{ tag: 'h1', children: ['Shop'] }, { tag: 'ul', children: [{ tag: 'li', children: ['Tea'] }, { tag: 'li', children: ['Cake'] }] }] };
          test('elements', () => assertEqual(countNodes(page).elements, 5));
          test('text', () => assertEqual(countNodes(page).text, 3));
          test('depth', () => assertEqual(countNodes(page).depth, 4));
          test('empty element', () => assertEqual(JSON.stringify(countNodes({ tag: 'p', children: [] })), JSON.stringify({ elements: 1, text: 0, depth: 1 })));
        `,
        hint: 'Walk the tree recursively, carrying the current depth.'
      }
    ],
    quiz: [
      { q: 'What is the DOM?', options: ['The server\'s database', 'A tree of objects the browser builds from the HTML', 'A kind of image', 'The browser\'s cache'], answer: 1, explain: 'JavaScript can change it at any time.' },
      { q: 'Why does each browser tab often run in its own process?', options: ['To use more RAM on purpose', 'So a crash or attack in one site cannot take down or read the others', 'Because of DNS', 'It does not'], answer: 1, explain: 'Sandboxing and stability (Chapter 10).' },
      { q: 'What does a plain &lt;script src&gt; in the middle of the HTML do?', options: ['Downloads in the background', 'Stops parsing until it is downloaded and run', 'Runs after the page loads', 'Nothing'], answer: 1, explain: 'Use defer or async to avoid it.' },
      { q: 'Which change usually needs only compositing?', options: ['Changing width', 'Adding a paragraph', 'Moving an element with transform', 'Changing font size'], answer: 2, explain: 'That is why smooth animations use transform and opacity.' },
      { q: 'About how long does the browser have to make each frame at 60 fps?', options: ['1 second', '16 ms', '1 ms', '100 ms'], answer: 1, explain: '1000 / 60 ≈ 16.7 ms.' },
      { q: 'An HTTP status of 404 means…', options: ['Success', 'Not found', 'Moved', 'Server crashed'], answer: 1, explain: '200 is OK, 301 moved, 500 server error.' }
    ],
    project: {
      id: 'load-project',
      title: 'Plan the downloads',
      instructions: `<p>Model a page load. <code>files</code> is a list of <code>{ name, ms, blocking }</code> in the order they appear in the HTML. Blocking files (plain scripts) must finish before anything after them can start; non-blocking files (images, defer/async scripts) start when the parser reaches them and download in parallel. Write <code>loadTime(files)</code> returning the time in ms when the last file finishes. The parser itself takes no time.</p>`,
      starter: `function loadTime(files) {
}

console.log(loadTime([
  { name: 'style.css', ms: 100, blocking: false },
  { name: 'app.js', ms: 300, blocking: true },
  { name: 'hero.jpg', ms: 200, blocking: false }
]));`,
      solution: `function loadTime(files) {
  let now = 0, last = 0;
  for (const f of files) {
    const end = now + f.ms;
    last = Math.max(last, end);
    if (f.blocking) now = end;
  }
  return last;
}

console.log(loadTime([
  { name: 'style.css', ms: 100, blocking: false },
  { name: 'app.js', ms: 300, blocking: true },
  { name: 'hero.jpg', ms: 200, blocking: false }
]));`,
      tests: `
        test('mixed', () => assertEqual(loadTime([{ name: 'a', ms: 100, blocking: false }, { name: 'b', ms: 300, blocking: true }, { name: 'c', ms: 200, blocking: false }]), 500));
        test('all parallel', () => assertEqual(loadTime([{ name: 'a', ms: 100, blocking: false }, { name: 'b', ms: 300, blocking: false }, { name: 'c', ms: 200, blocking: false }]), 300));
        test('all blocking', () => assertEqual(loadTime([{ name: 'a', ms: 100, blocking: true }, { name: 'b', ms: 300, blocking: true }]), 400));
        test('empty', () => assertEqual(loadTime([]), 0));
      `,
      hint: 'Track "now" (when the parser can move on) and the latest finish time seen.'
    }
  });
})();
