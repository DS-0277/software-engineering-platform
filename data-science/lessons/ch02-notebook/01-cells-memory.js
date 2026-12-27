window.LESSONS.push({
  id: 'cells-memory',
  title: 'Cells and memory',
  summary: 'Running order, hidden state, restart and run all.',
  sections: [
    {
      heading: 'The page is not the memory',
      html: `
<p>A notebook has two halves. There is <b>the page</b>, with your cells from top to bottom. And there is <b>the memory</b>, called the kernel, where all variables live. Running a cell sends its code to the memory. Nothing else does.</p>
<p>This leads to surprises:</p>
<ul><li>You change a cell and don't run it. The memory still holds the old value.</li><li>You run cells in another order than they stand. The memory follows <b>your</b> order, not the page's.</li><li>You delete a cell. What it made is still there.</li></ul>
<p>The number in brackets, such as <code>[7]</code>, tells you the order. If the numbers don't rise from top to bottom, be careful.</p>
`
    },
    {
      heading: 'The ghost in the notebook',
      html: `
<p>Here is the usual accident, in three cells:</p>
<div class="ds-slot" data-i="0"></div>
<div class="ds-slot" data-i="1"></div>
<p>Run cell 2 once and you get 18. Run it again by accident, and you get 16.2, then 14.58. The page looks the same each time. Only the memory knows.</p>
<p>The cure is simple: <b>don't overwrite a value with a changed version of itself.</b> Give the result its own name.</p>
<div class="ds-slot" data-i="2"></div>
<p>Now you can run this cell a hundred times, and the answer stays 18.</p>
`,
      examples: [
        { caption: 'Cell 1: a price', kind: 'cell', lang: 'python', code: `price = 20`, out: [] },
        { caption: 'Cell 2: take 10% off, and store it under the same name', kind: 'cell', lang: 'python', code: `price = price * 0.9
price`, out: [{"k":"text","v":"18.0\n"}] },
        { caption: 'Better: a new name for a new thing', kind: 'cell', lang: 'python', code: `full_price = 20
sale_price = full_price * 0.9
sale_price`, out: [{"k":"text","v":"18.0\n"}] }
      ]
    },
    {
      heading: 'Restart and run all',
      html: `
<p>There is one test that every notebook has to pass before anybody else sees it: <b>empty the memory, then run everything from top to bottom.</b> In Jupyter this is "Restart Kernel and Run All Cells". Here, <b>Run all</b> always starts with an empty memory.</p>
<p>If it stops with an error or gives another result than before, then your result depended on something that isn't on the page any more.</p>
`,
      tip: 'Do it before lunch and before going home. A broken order is easy to repair after two hours and very hard to repair after two weeks.'
    }
  ],
  exercises: [
    {
      id: 'cells-memory-1',
      title: 'The notebook that worked yesterday',
      instructions: `<p>A colleague sent you this notebook. "It worked yesterday!" Press <b>Run all</b> and see.</p>
<p>Repair it so that it runs from top to bottom:</p>
<ol><li>The cells are in the wrong order. Move the code where it belongs.</li><li>The price is changed in a cell that breaks when it runs twice. Give the result its own name: <code>sale_price</code>.</li><li>In the end, <code>income</code> should be <code>sale_price</code> times the number of pots sold.</li></ol>`,
      kind: 'nb',
      cells: [`income = price * sold
income`, `sold = 12
price = 20`, `price = price * 0.9`],
      goals: [
      { t: 'The sale price has its own name', py: `assert near(sale_price, 18) and near(price, 20), "<code>price</code> should stay 20, and <code>sale_price</code> should be 18."` },
      { t: 'The income is right', py: `assert near(income, 216), "12 pots at the sale price of 18 make 216."` }
    ],
      hint: 'First the numbers, then <code>sale_price = price * 0.9</code>, then the income. Empty cells do no harm.',
      solution: `# %%
sold = 12
price = 20
# %%
sale_price = price * 0.9
# %%
income = sale_price * sold
income`
    },
    {
      id: 'cells-memory-2',
      title: 'Which number is it?',
      instructions: `<p>The cells show these numbers from top to bottom: <code>[4]</code>, <code>[2]</code>, <code>[9]</code>. What do you know for sure?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The notebook is broken.', why: 'It may still be right. You just can\'t be sure.' },
      { text: 'The cells were not run from top to bottom, so the results may not come back after a restart.', why: 'Yes. Restart, run all, and you know.' },
      { text: 'The third cell ran nine times.', why: 'The number counts all runs in this memory, not the runs of one cell.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'You delete the cell <code>tax = 0.2</code> from the page. What happens to <code>tax</code>?', options: ['It is gone at once', 'It stays in the memory until you restart', 'It becomes zero', 'The next cell gives an error'], answer: 1, explain: 'The page and the memory are two things. This is how ghosts get into notebooks.' },
    { q: 'What is the best test before you share a notebook?', options: ['Read it through once more', 'Run the last cell', 'Restart and run all', 'Save it under a new name'], answer: 2, explain: 'Only then you know that the page alone makes the result.' },
    { q: 'Why is <code>price = price * 0.9</code> dangerous in a cell?', options: ['It is slow', 'Python forbids it', 'Every further run takes another 10% off', 'It changes the type'], answer: 2, explain: 'Give the changed value its own name, and running twice does no harm.' }
  ],
  project:
  {
    id: 'cells-memory-p',
    title: 'Clean up after a long day',
    instructions: `<p>This notebook answers "how many litres of water per plant?". It runs, but it is a mess: the same names are used twice, and a number is typed in by hand.</p>
<p>Rewrite it so that it is safe to run again and again:</p>
<ol><li><code>per_bed</code>: the total litres for each bed, from <code>data/waterings.csv</code>.</li><li><code>plants</code>: a dictionary with the plants per bed: A 40, B 38, C 42, D 40.</li><li><code>per_plant</code>: litres per plant for each bed. Don't change <code>per_bed</code>.</li></ol>`,
    kind: 'nb',
    data: ['waterings'],
    cells: [`import pandas as pd
w = pd.read_csv("data/waterings.csv")
w = w.groupby("bed")["litres"].sum()`, `w["A"] = w["A"] / 40
w["B"] = w["B"] / 38
w`],
    goals: [
    { t: 'The total for each bed, unchanged', py: `t = pd.read_csv("data/waterings.csv").groupby("bed")["litres"].sum()
assert near(per_bed, t), "<code>per_bed</code> should hold the totals and never be changed afterwards."` },
    { t: 'The plants for each bed', py: `assert dict(plants) == {"A": 40, "B": 38, "C": 42, "D": 40}, "A dictionary: bed as the key, number as the value."` },
    { t: 'Litres per plant, for all four beds', py: `t = pd.read_csv("data/waterings.csv").groupby("bed")["litres"].sum()
assert near(per_plant.sort_index(), t / [40, 38, 42, 40], 1e-6), "Divide the totals by the plants of the same bed."` }
  ],
    done: 'One table in, one table out, and no value is ever changed in place.',
    hint: '<code>per_bed / pd.Series(plants)</code> divides bed by bed: pandas matches the names.',
    solution: `# %%
import pandas as pd
waterings = pd.read_csv("data/waterings.csv")
plants = {"A": 40, "B": 38, "C": 42, "D": 40}
# %%
per_bed = waterings.groupby("bed")["litres"].sum()
per_plant = per_bed / pd.Series(plants)
per_plant`
  }
});
