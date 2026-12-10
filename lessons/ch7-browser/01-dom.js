window.LESSONS.push({
  id: 'dom',
  title: 'The DOM: Changing the Page',
  summary: 'Find elements on a web page and change their text, style, and structure with JavaScript.',
  sections: [
    {
      heading: 'What is the DOM?',
      html: `
        <p>A web page is written in <b>HTML</b>: tags like <code>&lt;h1&gt;</code> and <code>&lt;button&gt;</code>. When the browser loads it, it builds a <b>tree of objects</b> in memory, one for each tag. That tree is the <b>DOM</b> (Document Object Model). JavaScript can read and change this tree, and the page on the screen updates instantly.</p>
        <p>In the browser, the global object <code>document</code> is the doorway to the whole tree. In this lesson, each example shows a small web page together with the JavaScript that controls it. Press <b>Run</b> to see the page appear.</p>`,
      examples: [
        {
          caption: 'The simplest DOM change: find the heading and change its text.',
          preview: true,
          html: `<h1 id="title">Hello!</h1>
<p>This page is controlled by JavaScript.</p>`,
          code: `const heading = document.getElementById("title");
heading.textContent = "Hello from JavaScript!";
console.log("changed the heading");`
        }
      ]
    },
    {
      heading: 'Finding elements',
      html: `
        <p>To change something, you first need to <b>find</b> it. The two main tools take a <b>CSS selector</b> (the same ones you use in CSS):</p>
        <ul>
          <li><code>document.querySelector(selector)</code> gives the <b>first</b> match (or <code>null</code>).</li>
          <li><code>document.querySelectorAll(selector)</code> gives <b>all</b> matches as a list you can loop over.</li>
          <li><code>document.getElementById("id")</code> is a quick way to find one element by its id.</li>
        </ul>
        <p>Selectors: <code>#id</code>, <code>.class</code>, <code>tag</code>, <code>ul li</code> (a li inside a ul), <code>[type="checkbox"]</code>.</p>`,
      examples: [
        {
          preview: true,
          html: `<ul id="menu">
  <li class="item">Home</li>
  <li class="item special">Shop</li>
  <li class="item">Contact</li>
</ul>`,
          code: `const first = document.querySelector(".item");
console.log("first item:", first.textContent);

const all = document.querySelectorAll("#menu .item");
console.log("how many:", all.length);

for (const li of all) {
  li.textContent = li.textContent.toUpperCase();
}`
        }
      ]
    },
    {
      heading: 'Changing content, styles and attributes',
      html: `
        <ul>
          <li><code>el.textContent = "..."</code> sets plain text. It is safe.</li>
          <li><code>el.innerHTML = "..."</code> sets HTML. Do <b>not</b> put text from users into it: it can be used to inject harmful code.</li>
          <li><code>el.classList.add("x")</code>, <code>.remove("x")</code>, <code>.toggle("x")</code>, <code>.contains("x")</code> manage CSS classes. This is the best way to change how things look.</li>
          <li><code>el.style.color = "red"</code> sets one style directly.</li>
          <li><code>el.setAttribute("href", "...")</code>, <code>el.getAttribute(...)</code>, and <code>el.dataset.name</code> for <code>data-name</code> attributes.</li>
          <li><code>input.value</code> reads and writes what is in a form field.</li>
        </ul>`,
      examples: [
        {
          preview: true,
          html: `<style>
  .big { font-size: 28px; }
  .warning { color: white; background: crimson; padding: 4px 8px; }
</style>
<p id="msg">A short message</p>
<a id="link">A link</a>`,
          code: `const msg = document.getElementById("msg");
msg.classList.add("big", "warning");
console.log("has warning?", msg.classList.contains("warning"));

const link = document.getElementById("link");
link.setAttribute("href", "https://example.com");
link.textContent = "Visit example.com";
link.style.marginLeft = "12px";
console.log(link.getAttribute("href"));`
        }
      ]
    },
    {
      heading: 'Creating and removing elements',
      html: `
        <p>You can build new elements with JavaScript, then place them on the page:</p>
        <ol>
          <li><code>const el = document.createElement("li")</code> makes an element (not on the page yet).</li>
          <li>Set its text and classes.</li>
          <li>Add it to the page: <code>parent.append(el)</code> (at the end), <code>parent.prepend(el)</code> (at the start), or <code>el.before(other)</code> / <code>el.after(other)</code>.</li>
          <li><code>el.remove()</code> removes it.</li>
        </ol>
        <p>To move around the tree: <code>el.parentElement</code>, <code>el.children</code>, <code>el.nextElementSibling</code>, <code>el.closest("selector")</code>.</p>`,
      examples: [
        {
          preview: true,
          html: `<h3>Shopping list</h3>
<ul id="list"></ul>`,
          code: `const list = document.getElementById("list");
const items = ["milk", "eggs", "bread"];

for (const name of items) {
  const li = document.createElement("li");
  li.textContent = name;
  list.append(li);
}

list.firstElementChild.remove();    // remove "milk"
console.log(list.children.length, "items left");`
        }
      ]
    },
    {
      heading: 'Templates and rendering from data',
      html: `
        <p>Real apps keep their data in arrays and objects, and then <b>render</b> (draw) the page from that data. A common pattern: a <code>render()</code> function that clears the container and rebuilds it. <code>replaceChildren()</code> clears and fills in one step, and <code>map</code> turns data into elements.</p>`,
      examples: [
        {
          preview: true,
          html: `<style>
  .card { border: 1px solid #ccc; border-radius: 8px; padding: 8px 12px; margin: 6px 0; }
  .card h4 { margin: 0 0 4px; }
</style>
<div id="cards"></div>`,
          code: `const people = [
  { name: "Ada", job: "Mathematician" },
  { name: "Alan", job: "Computer scientist" }
];

function renderCards(container, data) {
  container.replaceChildren(
    ...data.map((p) => {
      const card = document.createElement("div");
      card.className = "card";

      const title = document.createElement("h4");
      title.textContent = p.name;

      const job = document.createElement("span");
      job.textContent = p.job;

      card.append(title, job);
      return card;
    })
  );
}

renderCards(document.getElementById("cards"), people);`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'dom-text',
      kind: 'dom',
      title: 'Change the greeting',
      instructions: `<p>The page has a heading with the id <code>greeting</code>. Write JavaScript that changes its text to <code>"Welcome, Ada!"</code>, and adds the CSS class <code>highlight</code> to it.</p>`,
      html: `<h1 id="greeting">Hello</h1>`,
      starter: `// find the element, then change its text and class
`,
      hint: 'const el = document.getElementById("greeting"); el.textContent = "Welcome, Ada!"; el.classList.add("highlight");',
      solution: `const el = document.getElementById("greeting");
el.textContent = "Welcome, Ada!";
el.classList.add("highlight");`,
      tests: `
        const el = doc.getElementById('greeting');
        test('the text is changed', () => assertEqual(el.textContent, 'Welcome, Ada!'));
        test('it has the highlight class', () => assert(el.classList.contains('highlight'), 'Add the class "highlight".'));
        test('the element is still there once', () => assertEqual(doc.querySelectorAll('#greeting').length, 1));
      `
    },
    {
      id: 'dom-list',
      kind: 'dom',
      title: 'Build a list',
      instructions: `<p>There is an empty list <code>&lt;ul id="fruits"&gt;</code>. Given the array <code>fruits</code>, create one <code>&lt;li&gt;</code> per fruit (with the fruit name as text) and add them to the list, in order.</p>`,
      html: `<ul id="fruits"></ul>`,
      starter: `const fruits = ["apple", "banana", "cherry"];

// create an li for each fruit and append it to #fruits
`,
      hint: 'const list = document.getElementById("fruits"); for (const name of fruits) { const li = document.createElement("li"); li.textContent = name; list.append(li); }',
      solution: `const fruits = ["apple", "banana", "cherry"];

const list = document.getElementById("fruits");
for (const name of fruits) {
  const li = document.createElement("li");
  li.textContent = name;
  list.append(li);
}`,
      tests: `
        const items = [...doc.querySelectorAll('#fruits li')];
        test('there are 3 list items', () => assertEqual(items.length, 3));
        test('they show the fruit names in order', () => assertEqual(items.map((li) => li.textContent), ['apple', 'banana', 'cherry']));
        test('items are direct children of the list', () => assertEqual(doc.getElementById('fruits').children.length, 3));
      `
    },
    {
      id: 'dom-style',
      kind: 'dom',
      title: 'Mark the winners',
      instructions: `<p>The table has rows with a <code>data-score</code> attribute. Add the class <code>winner</code> to every row whose score is <b>50 or more</b>, and remove the row (with <code>.remove()</code>) when its score is <b>below 10</b>. Hint: <code>row.dataset.score</code> is a <b>text</b>, so convert it to a number.</p>`,
      html: `<table id="scores">
  <tr data-score="75"><td>Ada</td></tr>
  <tr data-score="8"><td>Ben</td></tr>
  <tr data-score="50"><td>Cy</td></tr>
  <tr data-score="30"><td>Di</td></tr>
</table>`,
      starter: `const rows = document.querySelectorAll("#scores tr");

`,
      hint: 'for (const row of rows) { const score = Number(row.dataset.score); if (score >= 50) row.classList.add("winner"); if (score < 10) row.remove(); }',
      solution: `const rows = document.querySelectorAll("#scores tr");

for (const row of rows) {
  const score = Number(row.dataset.score);
  if (score >= 50) {
    row.classList.add("winner");
  }
  if (score < 10) {
    row.remove();
  }
}`,
      tests: `
        const left = [...doc.querySelectorAll('#scores tr')];
        test('the low score row is removed', () => assertEqual(left.map((r) => r.textContent.trim()), ['Ada', 'Cy', 'Di']));
        test('50 or more get "winner"', () => assertEqual(left.filter((r) => r.classList.contains('winner')).map((r) => r.textContent.trim()), ['Ada', 'Cy']));
        test('others are not winners', () => assertEqual(left.find((r) => r.textContent.trim() === 'Di').classList.contains('winner'), false));
      `
    },
    {
      id: 'dom-render',
      kind: 'dom',
      title: 'Render from data',
      instructions: `<p>Write a function <code>renderProducts(products)</code> that fills the <code>&lt;div id="shop"&gt;</code>. For each product it creates a <code>&lt;div class="product"&gt;</code> that contains an <code>&lt;h3&gt;</code> with the name and a <code>&lt;p&gt;</code> with the text <code>"$PRICE"</code> (for example <code>"$12"</code>). Calling it again must <b>replace</b> the old content, not add to it. Then call it once with the given array.</p>`,
      html: `<div id="shop"></div>`,
      starter: `const products = [
  { name: "Pen", price: 2 },
  { name: "Book", price: 12 }
];

function renderProducts(items) {

}

renderProducts(products);`,
      hint: 'const shop = document.getElementById("shop"); shop.replaceChildren(...items.map((p) => { const box = document.createElement("div"); box.className = "product"; ... return box; }));',
      solution: `const products = [
  { name: "Pen", price: 2 },
  { name: "Book", price: 12 }
];

function renderProducts(items) {
  const shop = document.getElementById("shop");
  shop.replaceChildren(
    ...items.map((p) => {
      const box = document.createElement("div");
      box.className = "product";
      const title = document.createElement("h3");
      title.textContent = p.name;
      const price = document.createElement("p");
      price.textContent = "$" + p.price;
      box.append(title, price);
      return box;
    })
  );
}

renderProducts(products);`,
      tests: `
        const boxes = [...doc.querySelectorAll('#shop .product')];
        test('two products are shown', () => assertEqual(boxes.length, 2));
        test('names are in h3 elements', () => assertEqual(boxes.map((b) => b.querySelector('h3') && b.querySelector('h3').textContent), ['Pen', 'Book']));
        test('prices are in p elements', () => assertEqual(boxes.map((b) => b.querySelector('p') && b.querySelector('p').textContent), ['$2', '$12']));
        test('rendering again replaces the old content', () => {
          renderProducts([{ name: 'Lamp', price: 30 }]);
          assertEqual(doc.querySelectorAll('#shop .product').length, 1);
          assertEqual(doc.querySelector('#shop h3').textContent, 'Lamp');
        });
      `
    }
  ],
  mistakes: [
    'Running the script <b>before</b> the HTML exists, so <code>querySelector</code> returns <code>null</code>. Put the script after the HTML, or use <code>defer</code>.',
    'Using <code>innerHTML</code> with text typed by a user. Use <code>textContent</code>.',
    'Forgetting that <code>querySelectorAll</code> returns a list: you cannot do <code>.textContent = ...</code> on it, you must loop.',
    'Expecting <code>dataset</code> and <code>input.value</code> to be numbers. They are always text.'
  ],
  recap: [
    'The <b>DOM</b> is a tree of objects that JavaScript can read and change. <code>document</code> is the starting point.',
    'Find with <code>querySelector</code> / <code>querySelectorAll</code> / <code>getElementById</code>.',
    'Change with <code>textContent</code>, <code>classList</code>, <code>style</code>, <code>setAttribute</code>, <code>dataset</code>, <code>value</code>.',
    'Build with <code>createElement</code>, <code>append</code>, <code>remove</code>, <code>replaceChildren</code>. Render pages from data.'
  ],
  quiz: [
    {
      q: 'Which method finds <b>all</b> elements matching a CSS selector?',
      options: ['querySelector', 'querySelectorAll', 'getElement', 'findAll'],
      answer: 1,
      explain: 'querySelectorAll returns every match. querySelector returns only the first.'
    },
    {
      q: 'Which is the safest way to show text typed by a user?',
      options: ['el.innerHTML = text', 'el.textContent = text', 'document.write(text)', 'el.outerHTML = text'],
      answer: 1,
      explain: 'textContent treats the text as plain text, so any HTML in it is shown rather than run.'
    },
    {
      q: 'How do you add a CSS class to an element?',
      options: ['el.class = "x"', 'el.classList.add("x")', 'el.addClass("x")', 'el.style.class = "x"'],
      answer: 1,
      explain: 'classList has add, remove, toggle and contains.'
    },
    {
      q: 'After <code>document.createElement("li")</code>, is the new element visible on the page?',
      options: ['Yes, immediately', 'No, you must add it with append or similar', 'Only after a refresh', 'Only if it has text'],
      answer: 1,
      explain: 'A created element floats in memory until you place it into the page.'
    }
  ],
  project: {
    id: 'dom-project',
    kind: 'dom',
    title: 'Project: Team roster',
    instructions: `<p>Build a roster that draws itself from data. The page has an empty <code>&lt;div id="roster"&gt;</code> and a <code>&lt;p id="count"&gt;</code>.</p>
      <ol>
        <li>Write <code>render(team)</code>. For each member <code>{ name, role, online }</code> it creates a <code>&lt;div class="member"&gt;</code> containing a <code>&lt;strong&gt;</code> with the name and a <code>&lt;span class="role"&gt;</code> with the role. If the member is <code>online</code>, the div also gets the class <code>online</code>. It replaces the previous content.</li>
        <li>It also sets the count text to <code>"3 members, 2 online"</code> (use the real numbers; <code>"1 member"</code> for exactly one: <code>"1 member, 0 online"</code>).</li>
        <li>Sort the members so the <b>online</b> ones come first (keep the original order inside each group). Do not change the original array.</li>
        <li>Call <code>render(team)</code> once with the given team.</li>
      </ol>`,
    html: `<p id="count"></p>
<div id="roster"></div>`,
    starter: `const team = [
  { name: "Ada", role: "Lead", online: false },
  { name: "Ben", role: "Designer", online: true },
  { name: "Cy", role: "Developer", online: true }
];

function render(members) {

}

render(team);`,
    hint: 'Sort a copy: [...members].sort((a, b) => Number(b.online) - Number(a.online)) (sort is stable, so equal items keep their order). Count with filter(...).length.',
    solution: `const team = [
  { name: "Ada", role: "Lead", online: false },
  { name: "Ben", role: "Designer", online: true },
  { name: "Cy", role: "Developer", online: true }
];

function render(members) {
  const sorted = [...members].sort((a, b) => Number(b.online) - Number(a.online));
  const roster = document.getElementById("roster");
  roster.replaceChildren(
    ...sorted.map((m) => {
      const box = document.createElement("div");
      box.className = "member";
      if (m.online) box.classList.add("online");
      const name = document.createElement("strong");
      name.textContent = m.name;
      const role = document.createElement("span");
      role.className = "role";
      role.textContent = m.role;
      box.append(name, " ", role);
      return box;
    })
  );
  const onlineCount = members.filter((m) => m.online).length;
  const word = members.length === 1 ? "member" : "members";
  document.getElementById("count").textContent = members.length + " " + word + ", " + onlineCount + " online";
}

render(team);`,
    tests: `
      const members = () => [...doc.querySelectorAll('#roster .member')];
      test('one box per member', () => assertEqual(members().length, 3));
      test('online members come first, order kept', () => assertEqual(members().map((m) => m.querySelector('strong').textContent), ['Ben', 'Cy', 'Ada']));
      test('roles are shown', () => assertEqual(members().map((m) => m.querySelector('.role').textContent), ['Designer', 'Developer', 'Lead']));
      test('online members have the "online" class', () => assertEqual(members().map((m) => m.classList.contains('online')), [true, true, false]));
      test('the count text', () => assertEqual(doc.getElementById('count').textContent, '3 members, 2 online'));
      test('rendering again replaces the content', () => {
        render([{ name: 'Zed', role: 'Solo', online: false }]);
        assertEqual(members().length, 1);
        assertEqual(doc.getElementById('count').textContent, '1 member, 0 online');
      });
      test('does not change the original array', () => assertEqual(team.map((m) => m.name), ['Ada', 'Ben', 'Cy']));
    `,
    stretch: [
      'Add a <code>filter</code> parameter so you can show only online members.',
      'Show each member\'s initials in a round colored badge using CSS.'
    ]
  }
});
