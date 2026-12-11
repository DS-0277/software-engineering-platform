window.LESSONS.push({
  id: 'browser-apis',
  title: 'Browser APIs: Storage, Timers & More',
  summary: 'Save data in the browser, draw on a canvas, and use other built-in superpowers.',
  sections: [
    {
      heading: 'What is a browser API?',
      html: `
        <p>The browser gives your JavaScript many <b>built-in tools</b> beyond the language itself. They are called <b>Web APIs</b>. You already used some: <code>document</code> (the DOM), <code>fetch</code>, <code>setTimeout</code>. Now you will meet more:</p>
        <ul>
          <li><b>Storage:</b> <code>localStorage</code> and <code>sessionStorage</code> remember data</li>
          <li><b>Location and history:</b> the page address (<code>URL</code>, <code>URLSearchParams</code>)</li>
          <li><b>Canvas:</b> draw pictures and animations</li>
          <li><b>Observers:</b> <code>IntersectionObserver</code>, <code>ResizeObserver</code>, and more</li>
          <li><b>Other:</b> clipboard, geolocation, notifications, <code>requestAnimationFrame</code>, Web Workers</li>
        </ul>
        <p>Some of these ask the user for permission, and some only work on secure (HTTPS) pages.</p>`,
      examples: []
    },
    {
      heading: 'localStorage: remembering things',
      html: `
        <p><code>localStorage</code> keeps <b>text</b> data in the browser, even after the page is closed. It works with <b>keys</b> and <b>values</b>, and values must be strings, so use <code>JSON.stringify</code> and <code>JSON.parse</code> for objects.</p>
        <ul>
          <li><code>localStorage.setItem(key, value)</code>, <code>getItem(key)</code> (null if missing), <code>removeItem(key)</code>, <code>clear()</code></li>
          <li><code>sessionStorage</code> works the same, but forgets when the tab is closed.</li>
          <li>It holds only a few megabytes, is not secure (never store passwords), and can fail (full or blocked), so wrap it in <code>try/catch</code>.</li>
        </ul>`,
      examples: [
        {
          preview: true,
          html: `<input id="name" placeholder="Your name">
<button id="save">Save</button>
<p id="saved"></p>`,
          code: `const input = document.getElementById("name");
const saved = document.getElementById("saved");

function show() {
  const name = localStorage.getItem("name");
  saved.textContent = name ? "Saved name: " + name : "Nothing saved yet";
}

document.getElementById("save").addEventListener("click", () => {
  localStorage.setItem("name", input.value);
  show();
});

show();

// objects need JSON
localStorage.setItem("settings", JSON.stringify({ theme: "dark", size: 14 }));
const settings = JSON.parse(localStorage.getItem("settings"));
console.log(settings.theme);`
        }
      ]
    },
    {
      heading: 'URLs and query strings',
      html: `
        <p>The <code>URL</code> class takes apart a web address, and <code>URLSearchParams</code> reads and builds the <b>query string</b> (the <code>?key=value&amp;...</code> part). Single-page apps use the URL to remember what the user is looking at. <code>location.href</code> is the current address, and <code>history.pushState</code> changes it without reloading.</p>`,
      examples: [
        {
          code: `const url = new URL("https://shop.example.com/search?q=red+shoes&page=2#results");

console.log(url.hostname);                 // shop.example.com
console.log(url.pathname);                 // /search
console.log(url.searchParams.get("q"));    // red shoes
console.log(Number(url.searchParams.get("page")));
console.log(url.hash);                     // #results

url.searchParams.set("page", 3);
url.searchParams.append("sort", "price");
console.log(url.toString());

console.log(Object.fromEntries(new URLSearchParams("a=1&b=two")));`
        }
      ]
    },
    {
      heading: 'Canvas: drawing with code',
      html: `
        <p>The <code>&lt;canvas&gt;</code> element is a blank sheet. You get a <b>drawing context</b> with <code>canvas.getContext("2d")</code> and then draw shapes: <code>fillRect</code>, <code>arc</code> (for circles), <code>lineTo</code>, <code>fillText</code>. For animation, call <code>requestAnimationFrame(fn)</code>: the browser runs <code>fn</code> before each screen refresh (about 60 times a second).</p>`,
      examples: [
        {
          preview: true,
          html: `<canvas id="c" width="300" height="120" style="border:1px solid #999"></canvas>`,
          code: `const ctx = document.getElementById("c").getContext("2d");

ctx.fillStyle = "#4f6df5";
ctx.fillRect(10, 10, 80, 50);          // x, y, width, height

ctx.fillStyle = "tomato";
ctx.beginPath();
ctx.arc(160, 60, 35, 0, Math.PI * 2);  // x, y, radius, start, end
ctx.fill();

ctx.fillStyle = "#222";
ctx.font = "20px sans-serif";
ctx.fillText("Canvas!", 215, 70);`
        },
        {
          caption: 'A tiny animation loop (a ball bouncing).',
          preview: true,
          html: `<canvas id="c" width="300" height="100" style="border:1px solid #999"></canvas>`,
          code: `const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
let x = 20, speed = 3;

function frame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  ctx.arc(x, 50, 14, 0, Math.PI * 2);
  ctx.fillStyle = "seagreen";
  ctx.fill();

  x += speed;
  if (x > canvas.width - 14 || x < 14) speed = -speed;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);`
        }
      ]
    },
    {
      heading: 'Observers, clipboard and other helpers',
      html: `
        <ul>
          <li><b><code>IntersectionObserver</code></b> tells you when an element scrolls into view: perfect for lazy-loading images and "infinite scroll".</li>
          <li><b><code>ResizeObserver</code></b> and <b><code>MutationObserver</code></b> notice size changes and DOM changes.</li>
          <li><b>Clipboard:</b> <code>await navigator.clipboard.writeText("hi")</code> (needs a user click and a secure page).</li>
          <li><b>Geolocation:</b> <code>navigator.geolocation.getCurrentPosition(...)</code> asks permission first.</li>
          <li><b>Web Workers</b> run heavy code in the background so the page stays smooth.</li>
          <li><b><code>matchMedia("(prefers-color-scheme: dark)")</code></b> reads user preferences.</li>
          <li><b><code>AbortController</code></b> cancels a <code>fetch</code>.</li>
        </ul>
        <p>Whenever you need a browser feature, the best place to look is the <b>MDN Web Docs</b> website, which has examples for every API.</p>`,
      examples: [
        {
          caption: 'Feature detection: check that something exists before you use it.',
          code: `console.log("localStorage:", typeof localStorage !== "undefined");
console.log("fetch:", typeof fetch === "function");
console.log("IntersectionObserver:", typeof IntersectionObserver);
console.log("requestAnimationFrame:", typeof requestAnimationFrame);

const controller = new AbortController();
controller.abort();
console.log("aborted?", controller.signal.aborted);`,
          noRun: false
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'ba-storage',
      kind: 'dom',
      title: 'Remember the counter',
      instructions: `<p>The page has a button <code>&lt;button id="inc"&gt;</code> and a <code>&lt;span id="n"&gt;</code>. Keep a counter that goes up by 1 on every click, shows its value in the span, and is <b>saved in <code>localStorage</code> under the key <code>"clicks"</code></b>. When the page loads, it must start from the saved value (or 0).</p>`,
      html: `<button id="inc">Click</button> Clicks: <span id="n">0</span>`,
      starter: `const button = document.getElementById("inc");
const span = document.getElementById("n");

`,
      hint: 'let count = Number(localStorage.getItem("clicks") ?? 0); span.textContent = count; then in the click handler: count++; localStorage.setItem("clicks", count); span.textContent = count;',
      solution: `const button = document.getElementById("inc");
const span = document.getElementById("n");

let count = Number(localStorage.getItem("clicks") ?? 0);
span.textContent = count;

button.addEventListener("click", () => {
  count++;
  localStorage.setItem("clicks", count);
  span.textContent = count;
});`,
      tests: `
        const button = doc.getElementById('inc');
        const span = doc.getElementById('n');
        test('shows 0 at the start', () => assertEqual(span.textContent, '0'));
        test('counts clicks', () => { button.click(); button.click(); assertEqual(span.textContent, '2'); });
        test('saves the count in localStorage under "clicks"', () => assertEqual(localStorage.getItem('clicks'), '2'));
        test('keeps counting from the saved value', () => { button.click(); assertEqual(localStorage.getItem('clicks'), '3'); assertEqual(span.textContent, '3'); });
      `
    },
    {
      id: 'ba-json',
      kind: 'dom',
      title: 'Save a list of notes',
      instructions: `<p>Write two functions: <code>saveNotes(notes)</code> stores an array of note texts in <code>localStorage</code> under <code>"notes"</code> (as JSON), and <code>loadNotes()</code> returns the saved array, or <code>[]</code> if nothing is saved <b>or the saved text is broken</b>.</p>`,
      html: `<p>Storage practice: use the JavaScript editor.</p>`,
      starter: `function saveNotes(notes) {

}

function loadNotes() {

}`,
      hint: 'saveNotes: localStorage.setItem("notes", JSON.stringify(notes)). loadNotes: try { return JSON.parse(localStorage.getItem("notes")) ?? []; } catch (e) { return []; }',
      solution: `function saveNotes(notes) {
  localStorage.setItem("notes", JSON.stringify(notes));
}

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem("notes")) ?? [];
  } catch (error) {
    return [];
  }
}`,
      tests: `
        test('nothing saved gives an empty list', () => { localStorage.removeItem('notes'); assertEqual(loadNotes(), []); });
        test('saves and loads', () => { saveNotes(['a', 'b']); assertEqual(loadNotes(), ['a', 'b']); });
        test('stored as JSON text', () => assertEqual(localStorage.getItem('notes'), '["a","b"]'));
        test('broken data gives an empty list', () => { localStorage.setItem('notes', '{ not json'); assertEqual(loadNotes(), []); });
        test('can overwrite', () => { saveNotes(['x']); saveNotes([]); assertEqual(loadNotes(), []); });
      `
    },
    {
      id: 'ba-url',
      title: 'Read the query string',
      instructions: `<p>Write <code>parseQuery(url)</code>. Given a full URL text, return an object with <code>q</code> (the search text, or <code>""</code>), <code>page</code> (a <b>number</b>, default 1) and <code>tags</code> (an array of every <code>tag</code> parameter, possibly empty). Use <code>URL</code> and <code>searchParams</code>.</p>`,
      starter: `function parseQuery(url) {

}`,
      hint: 'const params = new URL(url).searchParams; return { q: params.get("q") ?? "", page: Number(params.get("page") ?? 1), tags: params.getAll("tag") };',
      solution: `function parseQuery(url) {
  const params = new URL(url).searchParams;
  return {
    q: params.get("q") ?? "",
    page: Number(params.get("page") ?? 1),
    tags: params.getAll("tag")
  };
}`,
      tests: `
        test('reads everything', () => assertEqual(parseQuery('https://x.com/s?q=red+shoes&page=3&tag=a&tag=b'), { q: 'red shoes', page: 3, tags: ['a', 'b'] }));
        test('defaults', () => assertEqual(parseQuery('https://x.com/s'), { q: '', page: 1, tags: [] }));
        test('page is a number', () => assertEqual(typeof parseQuery('https://x.com/s?page=2').page, 'number'));
        test('decodes special characters', () => assertEqual(parseQuery('https://x.com/s?q=a%26b').q, 'a&b'));
      `
    },
    {
      id: 'ba-canvas',
      kind: 'dom',
      title: 'Draw a flag',
      instructions: `<p>Draw on the canvas <code>#flag</code> (300 by 200). Fill the <b>top half</b> (y from 0 to 100) with the color <code>#ff0000</code> and the <b>bottom half</b> with <code>#0000ff</code>, using <code>fillRect</code>.</p>`,
      html: `<canvas id="flag" width="300" height="200"></canvas>`,
      starter: `const canvas = document.getElementById("flag");
const ctx = canvas.getContext("2d");

`,
      hint: 'ctx.fillStyle = "#ff0000"; ctx.fillRect(0, 0, 300, 100); then ctx.fillStyle = "#0000ff"; ctx.fillRect(0, 100, 300, 100);',
      solution: `const canvas = document.getElementById("flag");
const ctx = canvas.getContext("2d");

ctx.fillStyle = "#ff0000";
ctx.fillRect(0, 0, 300, 100);

ctx.fillStyle = "#0000ff";
ctx.fillRect(0, 100, 300, 100);`,
      tests: `
        const ctx = doc.getElementById('flag').getContext('2d');
        const pixel = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data);
        test('the top is red', () => { assertEqual(pixel(10, 10), [255, 0, 0, 255]); assertEqual(pixel(290, 90), [255, 0, 0, 255]); });
        test('the bottom is blue', () => { assertEqual(pixel(10, 110), [0, 0, 255, 255]); assertEqual(pixel(290, 190), [0, 0, 255, 255]); });
        test('the halves meet at y = 100', () => { assertEqual(pixel(150, 99), [255, 0, 0, 255]); assertEqual(pixel(150, 100), [0, 0, 255, 255]); });
      `
    }
  ],
  mistakes: [
    'Storing an object directly in <code>localStorage</code>: you get <code>"[object Object]"</code>. Use <code>JSON.stringify</code>.',
    'Forgetting that stored values come back as <b>strings</b> (<code>"5"</code>, not <code>5</code>).',
    'Putting passwords or secrets in <code>localStorage</code>. Anyone with access to the page can read it.',
    'Calling <code>getContext</code> on something that is not a canvas, or drawing before the canvas exists.'
  ],
  recap: [
    '<b>Web APIs</b> are tools built into the browser: storage, URLs, canvas, observers, clipboard, and more. MDN documents all of them.',
    '<code>localStorage</code> keeps strings between visits. Use <code>JSON.stringify</code>/<code>parse</code> for objects, and handle errors.',
    '<code>URL</code> and <code>URLSearchParams</code> read and build addresses. Canvas draws with <code>getContext("2d")</code>, and <code>requestAnimationFrame</code> animates.'
  ],
  quiz: [
    {
      q: 'What does <code>localStorage.getItem("missing")</code> return?',
      options: ['undefined', 'null', '""', 'An error'],
      answer: 1,
      explain: 'getItem gives null when the key does not exist.'
    },
    {
      q: 'How do you store an object in localStorage?',
      options: ['localStorage.setItem("k", obj)', 'localStorage.setItem("k", JSON.stringify(obj))', 'localStorage.k = obj', 'localStorage.save(obj)'],
      answer: 1,
      explain: 'localStorage holds only strings, so turn the object into JSON text first.'
    },
    {
      q: 'What is <code>requestAnimationFrame</code> used for?',
      options: ['Saving data', 'Running a function before the next screen repaint, for smooth animation', 'Loading images', 'Waiting 1 second'],
      answer: 1,
      explain: 'It lets you update the screen in step with the display, about 60 times per second.'
    },
    {
      q: 'Where can you find reliable documentation and examples for every Web API?',
      options: ['A random forum', 'MDN Web Docs', 'Only the browser source code', 'Nowhere'],
      answer: 1,
      explain: 'MDN Web Docs is the standard reference for web technologies.'
    }
  ],
  project: {
    id: 'browser-apis-project',
    kind: 'selfcheck',
    title: 'Project: Sticky notes board',
    instructions: `<p>Build a small notes app that <b>remembers</b> your notes and draws a little chart. This one is judged by you: run it, try every feature, and tick the checklist below when it works.</p>
      <p>The HTML is ready. Write the JavaScript:</p>
      <ol>
        <li>Typing a note and pressing <b>Add</b> (or Enter) adds a note card to <code>#board</code>. Empty notes are ignored.</li>
        <li>Each card has a <b>Delete</b> button.</li>
        <li>Notes are <b>saved in <code>localStorage</code></b> (key <code>"board-notes"</code>) after every change and loaded when the page starts.</li>
        <li><code>#count</code> shows <code>"N notes"</code> (<code>"1 note"</code> for one).</li>
        <li>The <code>&lt;canvas&gt;</code> draws one colored bar per note whose width depends on the note's length (for example <code>text.length * 4</code> pixels, at most 280). Redraw it after each change.</li>
      </ol>
      <p class="note">Tip: keep your notes in an array (the <b>state</b>), and write one <code>render()</code> function that rebuilds the cards, updates the count, saves, and redraws the canvas. Then every change is just "update the array, call <code>render()</code>".</p>
      <p class="note">Note: inside this sandbox, saved notes last as long as this lesson page stays open. In a normal browser tab they would survive restarts.</p>`,
    html: `<style>
  body { font-family: system-ui, sans-serif; }
  .note-card { background: #fff3a3; padding: 8px 12px; margin: 6px 0; border-radius: 6px; display: flex; justify-content: space-between; gap: 8px; }
</style>
<form id="form"><input id="text" placeholder="Write a note"> <button>Add</button></form>
<p id="count"></p>
<div id="board"></div>
<canvas id="chart" width="300" height="120" style="border:1px solid #ccc"></canvas>`,
    starter: `const form = document.getElementById("form");
const text = document.getElementById("text");
const board = document.getElementById("board");
const count = document.getElementById("count");
const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");

let notes = [];

function render() {
  // 1. rebuild the cards in #board
  // 2. update #count
  // 3. save notes to localStorage
  // 4. redraw the canvas bars
}

// load saved notes, listen for the form, then render()
`,
    hint: 'Start with: notes = JSON.parse(localStorage.getItem("board-notes") ?? "[]"). In render(): board.replaceChildren(...notes.map((n, i) => { const card = document.createElement("div"); card.className = "note-card"; ... })). For the bars: notes.forEach((n, i) => ctx.fillRect(0, i * 14, Math.min(280, n.length * 4), 10)).',
    solution: `const form = document.getElementById("form");
const text = document.getElementById("text");
const board = document.getElementById("board");
const count = document.getElementById("count");
const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");

let notes = [];
try {
  notes = JSON.parse(localStorage.getItem("board-notes") ?? "[]");
} catch (error) {
  notes = [];
}

function render() {
  board.replaceChildren(
    ...notes.map((note, index) => {
      const card = document.createElement("div");
      card.className = "note-card";
      const label = document.createElement("span");
      label.textContent = note;
      const del = document.createElement("button");
      del.textContent = "Delete";
      del.addEventListener("click", () => {
        notes.splice(index, 1);
        render();
      });
      card.append(label, del);
      return card;
    })
  );

  count.textContent = notes.length + (notes.length === 1 ? " note" : " notes");
  localStorage.setItem("board-notes", JSON.stringify(notes));

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  notes.forEach((note, i) => {
    ctx.fillStyle = "hsl(" + ((i * 50) % 360) + ", 70%, 55%)";
    ctx.fillRect(0, i * 14 + 2, Math.min(280, note.length * 4), 10);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = text.value.trim();
  if (value === "") return;
  notes.push(value);
  text.value = "";
  render();
});

render();`,
    checklist: [
      'Adding a note shows a yellow card in the board.',
      'Empty notes are ignored, and the input is cleared after adding.',
      'The Delete button removes just that note.',
      'The counter says "1 note" / "2 notes" / "0 notes" correctly.',
      'The chart shows one bar per note, longer for longer notes, and updates when you add or delete.',
      'After adding notes and pressing Run again, the notes are still there (they were saved).'
    ],
    stretch: [
      'Let the user edit a note by double-clicking it.',
      'Add a "Clear all" button and a search box that filters the notes.',
      'Use <code>sessionStorage</code> for a "draft" of what is typed.'
    ]
  }
});
