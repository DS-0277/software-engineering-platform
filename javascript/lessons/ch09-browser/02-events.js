window.LESSONS.push({
  id: 'events',
  title: 'Events & Forms',
  summary: 'Make pages react to clicks, typing, and form submissions.',
  sections: [
    {
      heading: 'Listening for events',
      html: `
        <p>An <b>event</b> is something that happens on the page: a click, a key press, a form being submitted, the mouse moving. You tell the browser "when this happens, run my function" with <code>addEventListener</code>:</p>
        <p><code>element.addEventListener("click", function (event) { ... })</code></p>
        <p>The function you give is the <b>event handler</b>. The browser calls it for you and passes an <b>event object</b> with details.</p>`,
      examples: [
        {
          caption: 'Click the button in the preview after you run it.',
          preview: true,
          html: `<button id="btn">Click me</button>
<p id="out">Clicks: 0</p>`,
          code: `let clicks = 0;
const btn = document.getElementById("btn");
const out = document.getElementById("out");

btn.addEventListener("click", () => {
  clicks++;
  out.textContent = "Clicks: " + clicks;
  console.log("clicked", clicks);
});`
        }
      ]
    },
    {
      heading: 'Common events and the event object',
      html: `
        <ul>
          <li><code>click</code>, <code>dblclick</code>, <code>mouseover</code>, <code>mouseout</code></li>
          <li><code>input</code> (fires on every change in a text field), <code>change</code>, <code>focus</code>, <code>blur</code></li>
          <li><code>keydown</code>, <code>keyup</code> (look at <code>event.key</code>)</li>
          <li><code>submit</code> (a form is sent)</li>
        </ul>
        <p>Useful event properties: <code>event.target</code> (the element that was clicked), <code>event.key</code>, and <code>event.preventDefault()</code> (stop the browser's default action, for example a form reloading the page).</p>`,
      examples: [
        {
          preview: true,
          html: `<input id="name" placeholder="Type your name">
<p id="hello">Hello, stranger!</p>`,
          code: `const input = document.getElementById("name");
const hello = document.getElementById("hello");

input.addEventListener("input", (event) => {
  const name = event.target.value.trim();
  hello.textContent = "Hello, " + (name || "stranger") + "!";
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") console.log("Enter pressed");
});`
        }
      ]
    },
    {
      heading: 'Forms',
      html: `
        <p>A form sends its data when submitted, and by default that reloads the page. In JavaScript apps you listen for the <code>submit</code> event, call <code>event.preventDefault()</code>, read the values yourself, and update the page.</p>
        <p>Reading values: <code>input.value</code> (text), <code>checkbox.checked</code> (true/false), <code>select.value</code>. <code>new FormData(form)</code> gets everything at once, and <code>Object.fromEntries(new FormData(form))</code> turns it into an object.</p>`,
      examples: [
        {
          preview: true,
          html: `<form id="signup">
  <input name="username" placeholder="Username" required>
  <label><input type="checkbox" name="news"> Send me news</label>
  <button>Sign up</button>
</form>
<p id="result"></p>`,
          code: `const form = document.getElementById("signup");

form.addEventListener("submit", (event) => {
  event.preventDefault();                       // stop the page reload
  const data = Object.fromEntries(new FormData(form));
  console.log(data);
  document.getElementById("result").textContent =
    "Welcome, " + data.username + (data.news ? " (news on)" : "");
});`
        }
      ]
    },
    {
      heading: 'Event delegation',
      html: `
        <p>If a list has 100 items that each need a click handler, do not add 100 listeners. Add <b>one</b> listener to the parent. Events <b>bubble up</b> from the clicked element through its parents, so the parent can see them all. Use <code>event.target.closest("selector")</code> to find which item was hit. It also works for items you add <b>later</b>.</p>`,
      examples: [
        {
          preview: true,
          html: `<ul id="todos">
  <li data-id="1">Learn events <button class="del">x</button></li>
  <li data-id="2">Build an app <button class="del">x</button></li>
</ul>
<button id="add">Add a todo</button>`,
          code: `const list = document.getElementById("todos");

// one listener handles every present and future delete button
list.addEventListener("click", (event) => {
  const button = event.target.closest(".del");
  if (!button) return;
  console.log("deleting", button.parentElement.dataset.id);
  button.parentElement.remove();
});

let next = 3;
document.getElementById("add").addEventListener("click", () => {
  const li = document.createElement("li");
  li.dataset.id = next;
  li.innerHTML = "New todo " + next++ + ' <button class="del">x</button>';
  list.append(li);
});`
        }
      ]
    },
    {
      heading: 'Removing listeners, once, and custom events',
      html: `
        <ul>
          <li><code>el.removeEventListener("click", fn)</code> needs the <b>same function</b> you added (so give it a name).</li>
          <li><code>{ once: true }</code> as the third argument makes the handler run only one time.</li>
          <li>You can invent your own events: <code>el.dispatchEvent(new CustomEvent("saved", { detail: { id: 1 } }))</code>.</li>
          <li>Timers and listeners that you forget to clean up can keep running: always remove what you no longer need.</li>
        </ul>`,
      examples: [
        {
          preview: true,
          html: `<button id="once">Only works once</button>
<p id="log"></p>`,
          code: `const log = document.getElementById("log");
document.getElementById("once").addEventListener("click", () => {
  log.textContent = "That was the one and only click handled.";
}, { once: true });

document.addEventListener("saved", (e) => console.log("custom event:", e.detail.id));
document.dispatchEvent(new CustomEvent("saved", { detail: { id: 7 } }));`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'ev-click',
      kind: 'dom',
      title: 'A click counter',
      instructions: `<p>Make the button with the id <code>plus</code> work. Every click must add 1 to the number shown in <code>&lt;span id="count"&gt;</code> (it starts at <code>0</code>).</p>`,
      html: `<button id="plus">+1</button>
<span id="count">0</span>`,
      starter: `// find the button and the span, then listen for clicks
`,
      hint: 'let n = 0; document.getElementById("plus").addEventListener("click", () => { n++; document.getElementById("count").textContent = n; });',
      solution: `let n = 0;
const count = document.getElementById("count");

document.getElementById("plus").addEventListener("click", () => {
  n++;
  count.textContent = n;
});`,
      tests: `
        const btn = doc.getElementById('plus');
        const count = doc.getElementById('count');
        test('starts at 0', () => assertEqual(count.textContent, '0'));
        test('one click gives 1', () => { btn.click(); assertEqual(count.textContent, '1'); });
        test('three more clicks give 4', () => { btn.click(); btn.click(); btn.click(); assertEqual(count.textContent, '4'); });
      `
    },
    {
      id: 'ev-input',
      kind: 'dom',
      title: 'Live character counter',
      instructions: `<p>While the user types in the <code>&lt;textarea id="note"&gt;</code>, show <code>"N / 20"</code> in <code>&lt;p id="counter"&gt;</code> (N is the number of characters). When the text is <b>longer than 20 characters</b>, also add the class <code>too-long</code> to the counter (and remove it when it is short again). Use the <code>input</code> event, and show the right text when the page first loads.</p>`,
      html: `<textarea id="note"></textarea>
<p id="counter"></p>`,
      starter: `const note = document.getElementById("note");
const counter = document.getElementById("counter");

`,
      hint: 'Write function update() { counter.textContent = note.value.length + " / 20"; counter.classList.toggle("too-long", note.value.length > 20); } then call update() once and also in note.addEventListener("input", update).',
      solution: `const note = document.getElementById("note");
const counter = document.getElementById("counter");

function update() {
  counter.textContent = note.value.length + " / 20";
  counter.classList.toggle("too-long", note.value.length > 20);
}

note.addEventListener("input", update);
update();`,
      tests: `
        const note = doc.getElementById('note');
        const counter = doc.getElementById('counter');
        function type(text) { note.value = text; note.dispatchEvent(new Event('input', { bubbles: true })); }
        test('shows 0 / 20 at the start', () => assertEqual(counter.textContent, '0 / 20'));
        test('updates while typing', () => { type('hello'); assertEqual(counter.textContent, '5 / 20'); });
        test('no warning at exactly 20', () => { type('12345678901234567890'); assertEqual(counter.classList.contains('too-long'), false); });
        test('warns above 20', () => { type('123456789012345678901'); assertEqual(counter.textContent, '21 / 20'); assertEqual(counter.classList.contains('too-long'), true); });
        test('the warning goes away again', () => { type('short'); assertEqual(counter.classList.contains('too-long'), false); });
      `
    },
    {
      id: 'ev-form',
      kind: 'dom',
      title: 'Handle a form',
      instructions: `<p>When the form is submitted, <b>prevent the page from reloading</b>, read the two numbers <code>a</code> and <code>b</code>, and show their sum as <code>"Sum: X"</code> in <code>&lt;p id="answer"&gt;</code>. If either field is empty, show <code>"Please fill in both numbers"</code> instead.</p>`,
      html: `<form id="calc">
  <input id="a" type="number"> +
  <input id="b" type="number">
  <button>Add</button>
</form>
<p id="answer"></p>`,
      starter: `const form = document.getElementById("calc");

`,
      hint: 'form.addEventListener("submit", (event) => { event.preventDefault(); const a = document.getElementById("a").value; ... }); Check a === "" || b === "" first, then Number(a) + Number(b).',
      solution: `const form = document.getElementById("calc");
const answer = document.getElementById("answer");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const a = document.getElementById("a").value;
  const b = document.getElementById("b").value;
  if (a === "" || b === "") {
    answer.textContent = "Please fill in both numbers";
    return;
  }
  answer.textContent = "Sum: " + (Number(a) + Number(b));
});`,
      tests: `
        const form = doc.getElementById('calc');
        const a = doc.getElementById('a');
        const b = doc.getElementById('b');
        const answer = doc.getElementById('answer');
        function submit() { const e = new Event('submit', { cancelable: true, bubbles: true }); form.dispatchEvent(e); return e; }
        test('adds two numbers', () => { a.value = '2'; b.value = '40'; submit(); assertEqual(answer.textContent, 'Sum: 42'); });
        test('numbers are added, not joined', () => { a.value = '10'; b.value = '5'; submit(); assertEqual(answer.textContent, 'Sum: 15'); });
        test('works with 0', () => { a.value = '0'; b.value = '0'; submit(); assertEqual(answer.textContent, 'Sum: 0'); });
        test('asks for both numbers', () => { a.value = ''; b.value = '3'; submit(); assertEqual(answer.textContent, 'Please fill in both numbers'); });
        test('prevents the page reload', () => { a.value = '1'; b.value = '1'; assert(submit().defaultPrevented, 'Call event.preventDefault().'); });
      `
    },
    {
      id: 'ev-delegate',
      kind: 'dom',
      title: 'Delegate the clicks',
      instructions: `<p>Use <b>one</b> click listener on <code>&lt;ul id="tasks"&gt;</code>. When a <code>&lt;li&gt;</code> is clicked, toggle the class <code>done</code> on that li. It must also work for items that are added later (the test adds one).</p>`,
      html: `<ul id="tasks">
  <li>Write code</li>
  <li>Test code</li>
</ul>`,
      starter: `const tasks = document.getElementById("tasks");

`,
      hint: 'tasks.addEventListener("click", (event) => { const li = event.target.closest("li"); if (li) li.classList.toggle("done"); });',
      solution: `const tasks = document.getElementById("tasks");

tasks.addEventListener("click", (event) => {
  const li = event.target.closest("li");
  if (li) {
    li.classList.toggle("done");
  }
});`,
      tests: `
        const tasks = doc.getElementById('tasks');
        const items = () => [...tasks.querySelectorAll('li')];
        test('clicking marks an item as done', () => { items()[0].click(); assertEqual(items()[0].classList.contains('done'), true); });
        test('other items are not affected', () => assertEqual(items()[1].classList.contains('done'), false));
        test('clicking again undoes it', () => { items()[0].click(); assertEqual(items()[0].classList.contains('done'), false); });
        test('items added later work too', () => {
          const li = doc.createElement('li'); li.textContent = 'New'; tasks.append(li);
          li.click();
          assertEqual(li.classList.contains('done'), true);
        });
      `
    }
  ],
  mistakes: [
    'Writing <code>onclick="fn()"</code> in HTML, which mixes things up. Prefer <code>addEventListener</code>.',
    'Passing <code>fn()</code> instead of <code>fn</code> to <code>addEventListener</code>, which runs it immediately.',
    'Forgetting <code>event.preventDefault()</code> in a submit handler, so the page reloads and your changes vanish.',
    'Adding a listener to every list item in a loop, which misses items added later. Use delegation.',
    'Treating <code>input.value</code> as a number. It is always text, so convert it with <code>Number()</code>.'
  ],
  recap: [
    '<code>el.addEventListener("click", fn)</code> runs <code>fn(event)</code> when the event happens.',
    '<code>event.target</code> is the element hit. <code>event.key</code> is the key. <code>event.preventDefault()</code> stops the default behavior.',
    'Handle forms with the <code>submit</code> event and <code>FormData</code>. Use <code>input</code> for live updates.',
    '<b>Delegation:</b> one listener on a parent plus <code>event.target.closest(...)</code> handles many (and future) children.'
  ],
  quiz: [
    {
      q: 'What does <code>event.preventDefault()</code> do in a form submit handler?',
      options: ['Deletes the form', 'Stops the browser from reloading the page', 'Stops all other handlers', 'Clears the inputs'],
      answer: 1,
      explain: 'It cancels the browser\'s default action. For a form, that is sending it and reloading the page.'
    },
    {
      q: 'Which event fires on every change while typing in a text field?',
      options: ['change', 'input', 'submit', 'focus'],
      answer: 1,
      explain: 'input fires on each edit. change fires only when the field loses focus after a change.'
    },
    {
      q: 'What is event delegation?',
      options: ['Giving events to another element', 'One listener on a parent handling events from its children', 'Cancelling events', 'Sending events to a server'],
      answer: 1,
      explain: 'Events bubble up, so a parent can handle clicks for all its children, even ones added later.'
    },
    {
      q: 'What type is <code>input.value</code> for a number field?',
      options: ['number', 'string', 'boolean', 'It depends on the browser'],
      answer: 1,
      explain: 'The value of an input is always a string. Convert it with Number() when you need to calculate.'
    }
  ],
  project: {
    id: 'events-project',
    kind: 'dom',
    title: 'Project: Todo app',
    instructions: `<p>Build a small todo app! The page has a form (<code>#form</code>) with a text input (<code>#text</code>), a list (<code>#list</code>), and a summary line (<code>#summary</code>).</p>
      <ol>
        <li><b>Adding:</b> submitting the form adds a new <code>&lt;li&gt;</code> to the list with the text (trimmed). Empty texts are ignored. After adding, the input is cleared.</li>
        <li>Each <code>li</code> has a <code>&lt;span class="label"&gt;</code> with the text and a <code>&lt;button class="del"&gt;</code> with the text <code>"x"</code>.</li>
        <li><b>Completing:</b> clicking the label toggles the class <code>done</code> on the <code>li</code>.</li>
        <li><b>Deleting:</b> clicking the <code>x</code> button removes the item.</li>
        <li><b>Summary:</b> after every change, <code>#summary</code> shows <code>"N left"</code>, where N is the number of items that are <b>not</b> done (<code>"0 left"</code> when empty).</li>
      </ol>
      <p>Use <b>one</b> click listener on the list (delegation).</p>`,
    html: `<form id="form">
  <input id="text" placeholder="What needs doing?">
  <button>Add</button>
</form>
<ul id="list"></ul>
<p id="summary"></p>`,
    starter: `const form = document.getElementById("form");
const text = document.getElementById("text");
const list = document.getElementById("list");
const summary = document.getElementById("summary");

function updateSummary() {

}

updateSummary();`,
    hint: 'In the submit handler: preventDefault, read text.value.trim(), return if empty, build the li with createElement, append, clear the input, call updateSummary(). In the list click handler use event.target.closest(".del") and event.target.closest(".label").',
    solution: `const form = document.getElementById("form");
const text = document.getElementById("text");
const list = document.getElementById("list");
const summary = document.getElementById("summary");

function updateSummary() {
  const left = list.querySelectorAll("li:not(.done)").length;
  summary.textContent = left + " left";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = text.value.trim();
  if (value === "") return;

  const li = document.createElement("li");
  const label = document.createElement("span");
  label.className = "label";
  label.textContent = value;
  const del = document.createElement("button");
  del.className = "del";
  del.type = "button";
  del.textContent = "x";
  li.append(label, " ", del);
  list.append(li);

  text.value = "";
  updateSummary();
});

list.addEventListener("click", (event) => {
  const del = event.target.closest(".del");
  const label = event.target.closest(".label");
  if (del) {
    del.closest("li").remove();
  } else if (label) {
    label.closest("li").classList.toggle("done");
  }
  updateSummary();
});

updateSummary();`,
    tests: `
      const form = doc.getElementById('form');
      const text = doc.getElementById('text');
      const list = doc.getElementById('list');
      const summary = doc.getElementById('summary');
      const items = () => [...list.querySelectorAll('li')];
      function add(value) { text.value = value; const e = new Event('submit', { cancelable: true, bubbles: true }); form.dispatchEvent(e); return e; }
      test('starts with 0 left', () => assertEqual(summary.textContent, '0 left'));
      test('adding an item', () => { add('  Buy milk  '); assertEqual(items().length, 1); assertEqual(items()[0].querySelector('.label').textContent, 'Buy milk'); });
      test('the form does not reload the page', () => assert(add('Walk dog').defaultPrevented, 'Call event.preventDefault().'));
      test('the input is cleared after adding', () => assertEqual(text.value, ''));
      test('empty text is ignored', () => { const before = items().length; add('   '); assertEqual(items().length, before); });
      test('each item has a delete button with an x', () => assertEqual(items().map((li) => li.querySelector('button.del') && li.querySelector('button.del').textContent), ['x', 'x']));
      test('summary counts items that are not done', () => assertEqual(summary.textContent, '2 left'));
      test('clicking a label marks it done', () => { items()[0].querySelector('.label').click(); assertEqual(items()[0].classList.contains('done'), true); assertEqual(summary.textContent, '1 left'); });
      test('clicking the label again undoes it', () => { items()[0].querySelector('.label').click(); assertEqual(items()[0].classList.contains('done'), false); assertEqual(summary.textContent, '2 left'); });
      test('clicking x deletes the item', () => { items()[0].querySelector('.del').click(); assertEqual(items().map((li) => li.querySelector('.label').textContent), ['Walk dog']); assertEqual(summary.textContent, '1 left'); });
      test('deleting the last item gives 0 left', () => { items()[0].querySelector('.del').click(); assertEqual(items().length, 0); assertEqual(summary.textContent, '0 left'); });
    `,
    stretch: [
      'Save the todos in <code>localStorage</code> so they are still there after a reload (next lesson!).',
      'Add "Clear completed" and filter buttons (All / Active / Done).'
    ]
  }
});
