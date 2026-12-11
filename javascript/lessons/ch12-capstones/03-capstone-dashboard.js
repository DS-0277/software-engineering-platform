window.LESSONS.push({
  id: 'capstone-dashboard',
  title: 'Capstone 3: Expense Dashboard',
  summary: 'Build a real browser app: a form, a list, totals, a chart, saved data and filters.',
  sections: [
    {
      heading: 'The challenge',
      html: `
        <p>This is the final project. You will build a small <b>expense tracker</b> that runs in the browser. It brings together almost everything in the course:</p>
        <ul>
          <li><b>DOM</b>: building the list and the totals on the page</li>
          <li><b>Events</b>: the form and the filter</li>
          <li><b>Arrays and objects</b>: your data (the "state")</li>
          <li><b>localStorage</b> and <b>JSON</b>: remembering data</li>
          <li><b>Canvas</b>: drawing a bar chart</li>
          <li><b>Intl</b>: formatting money</li>
        </ul>`,
      examples: []
    },
    {
      heading: 'The "state and render" pattern',
      html: `
        <p>Almost every app, from tiny ones to huge ones, follows one simple idea:</p>
        <ol>
          <li>Keep your data in one place. This is the <b>state</b> (here: an array of expenses).</li>
          <li>Write one function, <code>render()</code>, that draws the whole page from the state.</li>
          <li>When something changes (a click, a submit), <b>update the state</b>, then call <code>render()</code>.</li>
        </ol>
        <p>You never fix the page piece by piece. You change the data and redraw. This keeps the page and the data always in sync.</p>`,
      examples: [
        {
          caption: 'The idea in miniature (this one runs without a page).',
          code: `const state = { expenses: [] };

function render() {
  const total = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  console.log("Expenses:", state.expenses.length, "Total:", total);
}

function addExpense(title, amount) {
  state.expenses.push({ title, amount });
  render();
}

addExpense("Coffee", 4);
addExpense("Book", 20);`
        }
      ]
    },
    {
      heading: 'Plan before you code',
      html: `
        <p>Break the work into small steps and test each one:</p>
        <ol>
          <li>Add an expense to the array and show it in the list.</li>
          <li>Show the total.</li>
          <li>Show a total for each category.</li>
          <li>Save and load with <code>localStorage</code>.</li>
          <li>Add the filter.</li>
          <li>Draw the chart.</li>
        </ol>
        <p>After every step, try the app. A small working app is better than a big broken one.</p>`,
      examples: [],
      tip: 'To total by category, build an object: <code>totals[e.category] = (totals[e.category] ?? 0) + e.amount</code>.'
    }
  ],
  quiz: [
    {
      q: 'In the "state and render" pattern, what do you do when something changes?',
      options: ['Edit the page piece by piece', 'Update the state, then call render()', 'Reload the page', 'Clear localStorage'],
      answer: 1,
      explain: 'Change the data, then redraw the page from it. This keeps data and page in sync.'
    },
    {
      q: 'How do you store an array of objects in localStorage?',
      options: ['localStorage.setItem(key, array)', 'localStorage.setItem(key, JSON.stringify(array))', 'localStorage.array = array', 'It is not possible'],
      answer: 1,
      explain: 'localStorage only stores strings, so convert with JSON.stringify and read back with JSON.parse.'
    },
    {
      q: 'Which line adds amount to a category total safely when the category may not exist yet?',
      options: ['totals[c] += amount', 'totals[c] = (totals[c] ?? 0) + amount', 'totals.c = amount', 'totals.push(amount)'],
      answer: 1,
      explain: '?? gives 0 when the key is missing, so the addition works the first time.'
    },
    {
      q: 'Why call event.preventDefault() in a form submit handler?',
      options: ['To speed up the page', 'To stop the browser from reloading the page', 'To clear the inputs', 'To validate the data'],
      answer: 1,
      explain: 'By default a form submit reloads the page. preventDefault lets your code handle it.'
    }
  ],
  project: {
    id: 'capstone-dashboard-project',
    kind: 'selfcheck',
    title: 'Capstone: Expense Dashboard',
    instructions: `<p>Build the expense tracker. This project is judged by <b>you</b>: use the app, try every feature, and tick the checklist when it works. The page (HTML and styles) is ready; you write the JavaScript.</p>
      <ol>
        <li><b>Add.</b> Submitting the form adds an expense <code>{ id, title, amount, category }</code> to your array. Ignore empty titles and amounts that are not above 0. Clear the title and amount afterwards.</li>
        <li><b>List.</b> Show every (visible) expense in <code>#list</code> as a row with the title, category, the amount formatted as money (<code>Intl.NumberFormat</code>, USD) and a <b>Delete</b> button.</li>
        <li><b>Totals.</b> <code>#total</code> shows the sum of the visible expenses, formatted as money. <code>#by-category</code> shows one line per category with its total.</li>
        <li><b>Filter.</b> The <code>#filter</code> select shows <code>All</code> or one category. It changes the list, the total and the chart.</li>
        <li><b>Chart.</b> Draw one bar per category on the <code>&lt;canvas&gt;</code>. The tallest bar uses the full height; the others are in proportion. Write the category name under each bar.</li>
        <li><b>Remember.</b> Save the expenses in <code>localStorage</code> (key <code>"expenses"</code>) after every change, and load them at startup.</li>
      </ol>
      <p class="note">Tip: one <code>render()</code> function does everything. Every action is "update the array, then call <code>render()</code>".</p>
      <p class="note">Note: inside this sandbox, saved data lasts only while this lesson page stays open. In a normal browser tab it would last.</p>`,
    html: `<style>
  body { font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; padding: 8px; }
  form { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  form input, form select, form button { padding: 6px; }
  .row { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 6px 8px; border-bottom: 1px solid #ddd; }
  .row small { color: #666; }
  #total { font-size: 1.4rem; font-weight: bold; }
  canvas { border: 1px solid #ccc; width: 100%; max-width: 520px; }
</style>
<h3>Expense Dashboard</h3>
<form id="form">
  <input id="title" placeholder="What did you buy?">
  <input id="amount" type="number" step="0.01" placeholder="Amount">
  <select id="category">
    <option>Food</option>
    <option>Travel</option>
    <option>Fun</option>
    <option>Bills</option>
  </select>
  <button>Add</button>
</form>
<label>Show: <select id="filter">
  <option value="All">All</option>
  <option>Food</option>
  <option>Travel</option>
  <option>Fun</option>
  <option>Bills</option>
</select></label>
<p>Total: <span id="total">$0.00</span></p>
<div id="by-category"></div>
<div id="list"></div>
<canvas id="chart" width="520" height="200"></canvas>`,
    starter: `const form = document.getElementById("form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const filterInput = document.getElementById("filter");
const list = document.getElementById("list");
const totalEl = document.getElementById("total");
const byCategory = document.getElementById("by-category");
const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

let expenses = [];
let nextId = 1;

// 1. load saved expenses (and set nextId)

function visibleExpenses() {
  // return the expenses that match the filter
}

function render() {
  // list, total, totals per category, chart, then save
}

// 2. listen for the form submit (add an expense)
// 3. listen for the filter change
// 4. call render() once at the start
`,
    hint: 'Keep a function visibleExpenses() that returns expenses.filter(e => filterInput.value === "All" || e.category === filterInput.value). Build the category totals with an object, then Object.entries(totals) for the lines and for the bars. For bar height: (value / max) * (canvas.height - 30). Use ctx.fillText(name, x, canvas.height - 8) for labels.',
    solution: `const form = document.getElementById("form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const filterInput = document.getElementById("filter");
const list = document.getElementById("list");
const totalEl = document.getElementById("total");
const byCategory = document.getElementById("by-category");
const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

let expenses = [];
let nextId = 1;

try {
  expenses = JSON.parse(localStorage.getItem("expenses") ?? "[]");
} catch (error) {
  expenses = [];
}
nextId = expenses.reduce((max, e) => Math.max(max, e.id), 0) + 1;

function visibleExpenses() {
  const wanted = filterInput.value;
  return expenses.filter((e) => wanted === "All" || e.category === wanted);
}

function drawChart(totals) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const entries = Object.entries(totals);
  if (entries.length === 0) return;
  const max = Math.max(...entries.map(([, value]) => value));
  const slot = canvas.width / entries.length;
  const barWidth = Math.min(80, slot - 20);
  entries.forEach(([name, value], i) => {
    const height = (value / max) * (canvas.height - 40);
    const x = i * slot + (slot - barWidth) / 2;
    ctx.fillStyle = "hsl(" + ((i * 70) % 360) + ", 65%, 50%)";
    ctx.fillRect(x, canvas.height - 25 - height, barWidth, height);
    ctx.fillStyle = "#222";
    ctx.font = "13px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(name, x + barWidth / 2, canvas.height - 8);
  });
}

function render() {
  const shown = visibleExpenses();

  list.replaceChildren(
    ...shown.map((expense) => {
      const row = document.createElement("div");
      row.className = "row";
      const text = document.createElement("span");
      text.textContent = expense.title + " ";
      const small = document.createElement("small");
      small.textContent = "(" + expense.category + ")";
      text.append(small);
      const price = document.createElement("strong");
      price.textContent = money.format(expense.amount);
      const del = document.createElement("button");
      del.textContent = "Delete";
      del.addEventListener("click", () => {
        expenses = expenses.filter((e) => e.id !== expense.id);
        render();
      });
      row.append(text, price, del);
      return row;
    })
  );

  const total = shown.reduce((sum, e) => sum + e.amount, 0);
  totalEl.textContent = money.format(total);

  const totals = {};
  for (const e of shown) {
    totals[e.category] = (totals[e.category] ?? 0) + e.amount;
  }
  byCategory.replaceChildren(
    ...Object.entries(totals).map(([name, value]) => {
      const line = document.createElement("div");
      line.textContent = name + ": " + money.format(value);
      return line;
    })
  );

  drawChart(totals);
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  if (title === "" || !(amount > 0)) return;
  expenses.push({ id: nextId++, title, amount, category: categoryInput.value });
  titleInput.value = "";
  amountInput.value = "";
  render();
});

filterInput.addEventListener("change", render);

render();`,
    checklist: [
      'Submitting the form adds a row to the list, and the title and amount boxes are cleared.',
      'Empty titles, zero amounts and negative amounts are ignored.',
      'Each amount is shown as money, like $12.50.',
      'The total is correct, and it updates after adding and deleting.',
      'There is one line per category with the right total.',
      'The Delete button removes just that one expense.',
      'The filter changes the list, the total and the chart.',
      'The chart has one bar per category: the biggest is the tallest, with names under the bars.',
      'Your expenses are saved: add one, press Run again, and it is still there.'
    ],
    stretch: [
      'Add a <b>date</b> field and sort the list newest first.',
      'Add an <b>Edit</b> button for each row.',
      'Add a monthly budget and turn the total red when it is exceeded.',
      'Export the expenses as a CSV file with a <code>Blob</code> and a download link.'
    ]
  }
});
