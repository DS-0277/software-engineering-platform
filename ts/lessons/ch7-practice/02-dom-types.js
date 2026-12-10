window.LESSONS.push({
  id: 'dom-types',
  title: 'Typing the DOM and Events',
  summary: 'TypeScript in the browser: element types like HTMLInputElement, why querySelector can return null, typed events, forms, and a typed custom event.',
  sections: [
    {
      heading: 'The DOM has types',
      html: `
        <p>With the <code>dom</code> lib, TypeScript knows every browser API. Each kind of element has its own type, all extending <code>HTMLElement</code>:</p>
        <table class="ty-table">
          <tr><th>Tag</th><th>Type</th><th>Has, for example</th></tr>
          <tr><td>&lt;input&gt;</td><td><code>HTMLInputElement</code></td><td><code>value</code>, <code>checked</code>, <code>valueAsNumber</code></td></tr>
          <tr><td>&lt;button&gt;</td><td><code>HTMLButtonElement</code></td><td><code>disabled</code></td></tr>
          <tr><td>&lt;select&gt;</td><td><code>HTMLSelectElement</code></td><td><code>value</code>, <code>selectedIndex</code>, <code>options</code></td></tr>
          <tr><td>&lt;canvas&gt;</td><td><code>HTMLCanvasElement</code></td><td><code>getContext("2d")</code></td></tr>
          <tr><td>&lt;a&gt;</td><td><code>HTMLAnchorElement</code></td><td><code>href</code></td></tr>
        </table>
        <p>The examples in this lesson show a small web page next to the code. Press <b>Run</b> to see it.</p>`,
      examples: [
        {
          preview: true,
          html: `<h1 id="title">Hello</h1>
<p class="note">One</p>
<p class="note">Two</p>`,
          code: ts`const h1 = document.querySelector("h1");          // HTMLHeadingElement | null
const notes = document.querySelectorAll("p.note");  // NodeListOf<Element>

if (h1) h1.textContent = "Hello, TypeScript";
notes.forEach((p, i) => { p.textContent = "Note " + (i + 1); });
console.log(notes.length + " notes updated");`
        }
      ]
    },
    {
      heading: 'Why null keeps appearing',
      html: `
        <p><code>querySelector</code> and <code>getElementById</code> return <code>null</code> when nothing matches, so their types include <code>| null</code>. You must handle it: an <code>if</code>, optional chaining <code>?.</code>, or a small helper that throws a clear error if a required element is missing.</p>
        <p>With a <b>tag name</b> selector like <code>"input"</code>, TypeScript knows the exact element type. With a class or id selector it only knows <code>Element</code>, so pass a type argument or check with <code>instanceof</code>:</p>`,
      examples: [
        {
          preview: true,
          html: `<input id="name" value="Ada">
<p id="out"></p>`,
          code: ts`function $<T extends Element>(selector: string, type: new () => T): T {
  const el = document.querySelector(selector);
  if (!(el instanceof type)) throw new Error("Missing or wrong element: " + selector);
  return el;                                        // narrowed to T by instanceof
}

const input = $("#name", HTMLInputElement);        // HTMLInputElement
const out = $("#out", HTMLParagraphElement);
out.textContent = "Hi " + input.value.toUpperCase();`
        },
        {
          code: ts`const input = document.getElementById("name");
console.log(input.value);     // two errors: input might be null, and HTMLElement has no value`,
          expectError: true
        }
      ],
      tip: '<code>document.querySelector&lt;HTMLInputElement&gt;("#name")</code> also works, but it is an unchecked assertion. The <code>instanceof</code> helper checks for real.'
    },
    {
      heading: 'Typed events',
      html: `
        <p><code>addEventListener</code> knows each event name: for <code>"click"</code> the handler gets a <code>MouseEvent</code>, for <code>"keydown"</code> a <code>KeyboardEvent</code>, for <code>"input"</code> an <code>Event</code>. The map behind this is <code>HTMLElementEventMap</code>, an indexed access type just like in Chapter 4.</p>
        <p><code>event.target</code> is only <code>EventTarget | null</code> (it could be any element inside), while <code>event.currentTarget</code> is the element you attached the listener to. Narrow the target with <code>instanceof</code>.</p>`,
      examples: [
        {
          preview: true,
          html: `<input id="q" placeholder="Type here">
<p id="len">0 characters</p>
<ul id="list"><li>Apple</li><li>Banana</li></ul>
<p id="picked"></p>`,
          code: ts`const q = document.querySelector("input")!;
const len = document.getElementById("len")!;
const list = document.getElementById("list")!;
const picked = document.getElementById("picked")!;

q.addEventListener("input", () => {
  len.textContent = q.value.length + " characters";
});

list.addEventListener("click", (e: MouseEvent) => {
  if (e.target instanceof HTMLLIElement) picked.textContent = "You picked " + e.target.textContent;
});

document.addEventListener("keydown", (e) => {     // e: KeyboardEvent
  if (e.key === "Escape") q.value = "";
});`
        }
      ]
    },
    {
      heading: 'Forms',
      html: `
        <p>For forms, listen to <code>"submit"</code>, call <code>preventDefault()</code> so the page does not reload, and read the fields with <code>FormData</code>. <code>FormData.get</code> returns <code>FormDataEntryValue | null</code> (a string or a File), so convert carefully, ideally with a validator like in Chapter 6.</p>`,
      examples: [
        {
          preview: true,
          html: `<form id="f">
  <input name="email" value="ada@x.dev">
  <input name="age" type="number" value="36">
  <label><input name="news" type="checkbox" checked> Newsletter</label>
  <button>Send</button>
</form>
<pre id="result"></pre>`,
          code: ts`type Signup = { email: string; age: number; news: boolean };

const form = document.getElementById("f") as HTMLFormElement;
const result = document.getElementById("result")!;

function read(data: FormData): Signup {
  return {
    email: String(data.get("email") ?? ""),
    age: Number(data.get("age")),
    news: data.get("news") === "on"
  };
}

form.addEventListener("submit", (e: SubmitEvent) => {
  e.preventDefault();
  result.textContent = JSON.stringify(read(new FormData(form)), null, 2);
});
// the preview frame blocks real form sending, so fire the submit event by hand:
form.dispatchEvent(new SubmitEvent("submit", { cancelable: true }));`
        }
      ]
    },
    {
      heading: 'Creating elements and custom events',
      html: `
        <p><code>document.createElement("button")</code> returns an <code>HTMLButtonElement</code>: the tag name decides the type. For your own events, <code>CustomEvent&lt;T&gt;</code> carries typed data in <code>detail</code>. Adding your event to <code>HTMLElementEventMap</code> (with a <code>declare global</code> block, see the declaration files lesson) even types <code>addEventListener</code> for it.</p>`,
      examples: [
        {
          preview: true,
          html: `<div id="app"></div>
<p id="log"></p>`,
          code: ts`type Rating = { stars: number };

const app = document.getElementById("app")!;
const log = document.getElementById("log")!;

for (let stars = 1; stars <= 5; stars++) {
  const b = document.createElement("button");          // HTMLButtonElement
  b.textContent = "★".repeat(stars);
  b.addEventListener("click", () => {
    app.dispatchEvent(new CustomEvent<Rating>("rate", { detail: { stars } }));
  });
  app.append(b);
}

app.addEventListener("rate", (e) => {
  const { stars } = (e as CustomEvent<Rating>).detail;
  log.textContent = "You rated " + stars + " / 5";
});`
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>!</code> or <code>as</code> on every query. Fine for elements you control, but prefer a checked helper for anything that might be missing.',
    'Reading <code>.value</code> on an <code>HTMLElement</code>; you need the specific type (HTMLInputElement).',
    'Using <code>e.target</code> as if it were the element with the listener. Use <code>currentTarget</code> or narrow target.',
    'Forgetting <code>preventDefault()</code> in a submit handler, so the page reloads.'
  ],
  recap: [
    'Each tag has its own element type; tag-name selectors return it automatically.',
    'Queries return <code>T | null</code>: handle null.',
    'instanceof narrows Elements and event targets safely.',
    'Event handlers get typed events (MouseEvent, KeyboardEvent, SubmitEvent).',
    'CustomEvent&lt;T&gt; carries typed data in detail.'
  ],
  exercises: [
    {
      id: 'dt-total',
      kind: 'dom',
      title: 'A price calculator',
      instructions: `<p>The page has a number input <code>#qty</code>, a select <code>#size</code> with prices as values, and a paragraph <code>#total</code>. Whenever either control changes (<code>input</code> event on the input, <code>change</code> on the select), show <code>"Total: $X.XX"</code> = quantity × price. Show the right total when the page loads too. Use the proper element types (no <code>any</code>).</p>`,
      html: `<input id="qty" type="number" value="2" min="0">
<select id="size">
  <option value="3">Small $3</option>
  <option value="4.5" selected>Medium $4.50</option>
  <option value="6">Large $6</option>
</select>
<p id="total"></p>`,
      starter: ts`// find the elements, then update the total
`,
      hint: 'const qty = document.getElementById("qty") as HTMLInputElement; const size = document.getElementById("size") as HTMLSelectElement; function update(): void { total.textContent = "Total: $" + (qty.valueAsNumber * Number(size.value)).toFixed(2); }',
      solution: ts`const qty = document.getElementById("qty") as HTMLInputElement;
const size = document.getElementById("size") as HTMLSelectElement;
const total = document.getElementById("total") as HTMLParagraphElement;

function update(): void {
  const n = Number.isNaN(qty.valueAsNumber) ? 0 : qty.valueAsNumber;
  total.textContent = "Total: $" + (n * Number(size.value)).toFixed(2);
}

qty.addEventListener("input", update);
size.addEventListener("change", update);
update();`,
      tests: `
        const qty = doc.getElementById('qty');
        const size = doc.getElementById('size');
        const total = doc.getElementById('total');
        test('shows the first total', () => assertEqual(total.textContent, 'Total: $9.00'));
        test('updates on input', () => { qty.value = '3'; qty.dispatchEvent(new Event('input')); assertEqual(total.textContent, 'Total: $13.50'); });
        test('updates on change', () => { size.value = '6'; size.dispatchEvent(new Event('change')); assertEqual(total.textContent, 'Total: $18.00'); });
      `
    },
    {
      id: 'dt-todo',
      kind: 'dom',
      title: 'A typed todo list',
      instructions: `<p>Submitting the form <code>#add</code> must add the text from the input <code>name="title"</code> as a new <code>&lt;li&gt;</code> in <code>#todos</code> (ignore empty or blank text) and clear the input. Clicking an <code>li</code> toggles the class <code>done</code> on it (use one listener on the list and narrow <code>e.target</code>). Keep <code>#count</code> showing <code>"N left"</code> (items without <code>done</code>).</p>`,
      html: `<form id="add"><input name="title"><button>Add</button></form>
<ul id="todos"></ul>
<p id="count">0 left</p>`,
      starter: ts`const form = document.getElementById("add") as HTMLFormElement;
`,
      hint: 'form.addEventListener("submit", (e) => { e.preventDefault(); const input = form.elements.namedItem("title") as HTMLInputElement; ... }); list.addEventListener("click", (e) => { if (e.target instanceof HTMLLIElement) { e.target.classList.toggle("done"); refresh(); } });',
      solution: ts`const form = document.getElementById("add") as HTMLFormElement;
const input = form.elements.namedItem("title") as HTMLInputElement;
const list = document.getElementById("todos") as HTMLUListElement;
const count = document.getElementById("count") as HTMLParagraphElement;

function refresh(): void {
  const left = list.querySelectorAll("li:not(.done)").length;
  count.textContent = left + " left";
}

form.addEventListener("submit", (e: SubmitEvent) => {
  e.preventDefault();
  const title = input.value.trim();
  if (title === "") return;
  const li = document.createElement("li");
  li.textContent = title;
  list.append(li);
  input.value = "";
  refresh();
});

list.addEventListener("click", (e: MouseEvent) => {
  if (e.target instanceof HTMLLIElement) {
    e.target.classList.toggle("done");
    refresh();
  }
});`,
      tests: `
        const form = doc.getElementById('add');
        const input = form.querySelector('input');
        const list = doc.getElementById('todos');
        const count = doc.getElementById('count');
        const add = (t) => { input.value = t; form.dispatchEvent(new SubmitEvent('submit', { cancelable: true, bubbles: true })); };
        test('adds items', () => { add('Milk'); add('Bread'); assertEqual(list.children.length, 2); assertEqual(input.value, ''); assertEqual(count.textContent, '2 left'); });
        test('ignores blank', () => { add('   '); assertEqual(list.children.length, 2); });
        test('toggles done', () => { list.children[0].click(); assert(list.children[0].classList.contains('done'), 'The clicked item should get the class done.'); assertEqual(count.textContent, '1 left'); list.children[0].click(); assertEqual(count.textContent, '2 left'); });
      `
    }
  ],
  quiz: [
    {
      q: 'What type does <code>document.querySelector("input")</code> return?',
      options: ['Element', 'HTMLInputElement', 'HTMLInputElement | null', 'any'],
      answer: 2,
      explain: 'A tag-name selector gives the exact type, plus null when nothing matches.'
    },
    {
      q: 'What type is the event in <code>el.addEventListener("keydown", e =&gt; ...)</code>?',
      options: ['Event', 'KeyboardEvent', 'MouseEvent', 'any'],
      answer: 1,
      explain: 'The event map links each event name to its event type.'
    },
    {
      q: 'Why is <code>e.target</code> not typed as the element you listen on?',
      options: ['A bug', 'Because the event may come from any element inside it', 'Because it is always null', 'It is typed that way'],
      answer: 1,
      explain: 'Events bubble; use currentTarget or narrow target with instanceof.'
    },
    {
      q: 'How do you carry typed data in your own event?',
      options: ['window.data', 'CustomEvent<T> and its detail property', 'event.value', 'You cannot'],
      answer: 1,
      explain: 'new CustomEvent<T>(name, { detail })'
    }
  ],
  project: {
    id: 'dt-quiz',
    kind: 'dom',
    title: 'Project: A typed flash card app',
    instructions: `<p>Build a small flash card app in the page.</p>
      <ul>
        <li><code>type Card = { q: string; a: string }</code>; use the three cards in the starter.</li>
        <li><code>#question</code> shows the current card's question; <code>#answer</code> is empty until <code>#reveal</code> is clicked, then shows the answer.</li>
        <li><code>#next</code> moves to the next card (wrapping around to the first) and hides the answer again.</li>
        <li><code>#progress</code> shows <code>"Card 1 of 3"</code>.</li>
        <li>Pressing the <code>ArrowRight</code> key anywhere does the same as <code>#next</code>.</li>
      </ul>`,
    html: `<h2 id="question"></h2>
<p id="answer"></p>
<button id="reveal">Show answer</button>
<button id="next">Next</button>
<p id="progress"></p>`,
    starter: ts`type Card = { q: string; a: string };

const cards: Card[] = [
  { q: "What does tsc do?", a: "Type-checks and compiles TypeScript" },
  { q: "What is keyof?", a: "The union of a type's keys" },
  { q: "What does satisfies keep?", a: "The value's precise type" }
];
`,
    hint: 'Keep let index = 0; write function show(): void that fills question, progress and clears answer. next() does index = (index + 1) % cards.length; show();',
    solution: ts`type Card = { q: string; a: string };

const cards: Card[] = [
  { q: "What does tsc do?", a: "Type-checks and compiles TypeScript" },
  { q: "What is keyof?", a: "The union of a type's keys" },
  { q: "What does satisfies keep?", a: "The value's precise type" }
];

function byId<T extends HTMLElement>(id: string, type: new () => T): T {
  const el = document.getElementById(id);
  if (!(el instanceof type)) throw new Error("Missing #" + id);
  return el;
}

const question = byId("question", HTMLHeadingElement);
const answer = byId("answer", HTMLParagraphElement);
const progress = byId("progress", HTMLParagraphElement);
let index = 0;

function current(): Card {
  const card = cards[index];
  if (!card) throw new Error("No card " + index);
  return card;
}

function show(): void {
  question.textContent = current().q;
  answer.textContent = "";
  progress.textContent = "Card " + (index + 1) + " of " + cards.length;
}

function next(): void {
  index = (index + 1) % cards.length;
  show();
}

byId("reveal", HTMLButtonElement).addEventListener("click", () => {
  answer.textContent = current().a;
});
byId("next", HTMLButtonElement).addEventListener("click", next);
document.addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "ArrowRight") next();
});
show();`,
    tests: `
      const q = doc.getElementById('question');
      const a = doc.getElementById('answer');
      const p = doc.getElementById('progress');
      test('first card', () => { assertEqual(q.textContent, 'What does tsc do?'); assertEqual(a.textContent, ''); assertEqual(p.textContent, 'Card 1 of 3'); });
      test('reveal', () => { doc.getElementById('reveal').click(); assertEqual(a.textContent, 'Type-checks and compiles TypeScript'); });
      test('next hides answer', () => { doc.getElementById('next').click(); assertEqual(q.textContent, 'What is keyof?'); assertEqual(a.textContent, ''); assertEqual(p.textContent, 'Card 2 of 3'); });
      test('arrow key and wrap', () => {
        doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
        doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
        assertEqual(p.textContent, 'Card 1 of 3');
      });
    `,
    stretch: [
      'Shuffle the cards with a generic <code>shuffle&lt;T&gt;(items: T[]): T[]</code>.',
      'Save the current index in <code>localStorage</code> and validate it when loading.'
    ]
  }
});
