window.LESSONS.push({
  id: 'trial-garden',
  title: 'Meet the trial garden',
  summary: 'The company\'s new data and the notebook in the page.',
  sections: [
    {
      heading: 'A garden for questions',
      html: `
<p>Behind the shop in Saltmarsh, Fern & Field has rented a piece of land. It has beds with numbers, a seed laboratory, a small weather station, and one person who runs it all: <b>Juno</b>. Here the company tries out what it later sells. And you are its first data scientist.</p>
<p>The people you will meet:</p>
<div class="tbl"><table><tr><th>Who</th><th>Does what</th><th>Usually asks</th></tr><tr><td>Rosa</td><td>Owns the company</td><td>"Should we do it?"</td></tr><tr><td>Juno</td><td>Runs the trial garden</td><td>"Is it really better?"</td></tr><tr><td>Ida</td><td>Marketing and the website</td><td>"Which version wins?"</td></tr><tr><td>Omar</td><td>Buys from the suppliers</td><td>"How much do we need?"</td></tr><tr><td>Tess</td><td>Money</td><td>"What does it cost if we are wrong?"</td></tr><tr><td>Milo</td><td>Runs the shops</td><td>"What should I tell my people?"</td></tr></table></div>
<p>If you know the Data Analytics course, you know the company. If not, that's fine: it has three shops, a website and 37 products, and sells most in April and May. "Today" is always <b>30 June 2026</b>.</p>
<p>The company and its data are <b>invented</b>. True effects were hidden in the data on purpose. So after you have tested or estimated something, the course can tell you whether you were right. In real life nobody can.</p>
`
    },
    {
      heading: 'The notebook in this page',
      html: `
<p>A <b>notebook</b> is a page of cells with code. You run a cell, and its result appears right below it. The notebooks here run real Python, with the same libraries that data scientists use at work. Everything happens inside your browser, and nothing is sent anywhere.</p>
<ul><li>Run a cell with <b>▶</b>, or with Ctrl and Enter (Cmd and Enter on a Mac).</li><li>The last line of a cell shows its value. You don't need <code>print</code> for it.</li><li>All cells of a notebook share one memory. What one cell makes, the next can use.</li></ul>
<p>The first run of a visit takes some seconds, because Python has to start. After that it is quick.</p>
`
    },
    {
      heading: 'Code in the lessons',
      html: `
<p>The code in the lesson texts has been run as well, and you see its real output. Press <b>Change it</b> to turn a block into an editor and try your own version.</p>
<div class="ds-slot" data-i="0"></div>
<p>One row is one seedling: its number, its bed, the lamp above it, and its height at the start and after six weeks. If you want to work on your own computer, press <b>Files</b> in any notebook: you can save the data and the whole notebook, and open them in Jupyter.</p>
<div class="home-box"><b>Jupyter and VS Code</b><p>The notebook you know from work or university is called Jupyter. This opens it in your browser:</p><pre>pip install jupyterlab pandas matplotlib scipy statsmodels scikit-learn seaborn
jupyter lab</pre><p>VS Code and Google Colab open the same files, ending in <code>.ipynb</code>. Lesson 2.5 shows how to install all this in a clean way.</p></div>
`,
      examples: [
        { caption: 'The first rows of the trial', kind: 'cell', lang: 'python', code: `import pandas as pd
trial = pd.read_csv("data/light_trial.csv")
trial.head(4)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>plant</th><th>bed</th><th>light</th><th>start_cm</th><th>height_cm</th></tr></thead><tbody><tr><th>0</th><td>1</td><td>A</td><td>white</td><td>8.0</td><td>22.3</td></tr><tr><th>1</th><td>2</td><td>B</td><td>white</td><td>9.5</td><td>20.8</td></tr><tr><th>2</th><td>3</td><td>C</td><td>white</td><td>9.3</td><td>25.5</td></tr><tr><th>3</th><td>4</td><td>D</td><td>white</td><td>7.4</td><td>21.1</td></tr></tbody></table><small>4 rows × 5 columns</small>"}] }
      ]
    }
  ],
  exercises: [
    {
      id: 'trial-garden-1',
      title: 'First steps',
      instructions: `<p>Say hello to the data of the trial garden.</p>
<ol><li>Read <code>data/germination.csv</code> into a table called <code>seeds</code>.</li><li>Put the number of rows into <code>rows</code>.</li><li>Put the total of the column <code>sprouted</code> into <code>total</code>.</li></ol>`,
      kind: 'nb',
      data: ['germination'],
      cells: [`import pandas as pd

seeds =`, ``],
      goals: [
      { t: 'The table <code>seeds</code> is there', py: `assert len(seeds) == 36 and "sprouted" in seeds, "Read the file with <code>pd.read_csv</code>."` },
      { t: 'The number of rows', py: `assert rows == 36, "<code>len(seeds)</code> gives the number of rows."` },
      { t: 'The number of seeds that sprouted', py: `assert total == seeds["sprouted"].sum(), "<code>seeds[\\"sprouted\\"].sum()</code> adds up a column."` }
    ],
      hint: '<code>seeds = pd.read_csv("data/germination.csv")</code>, then <code>len(seeds)</code> and <code>seeds["sprouted"].sum()</code>.',
      solution: `# %%
import pandas as pd

seeds = pd.read_csv("data/germination.csv")
# %%
rows = len(seeds)
total = seeds["sprouted"].sum()
rows, total`
    },
    {
      id: 'trial-garden-2',
      title: 'One row',
      instructions: `<p><code>germination.csv</code> has the columns <code>seed</code>, <code>treatment</code>, <code>tray</code>, <code>sown</code> and <code>sprouted</code>. In every row, <code>sown</code> is 50. What does one row stand for?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'One tray with 50 seeds', why: 'Yes. A row says how many of the 50 in that tray came up.' },
      { text: 'One kind of seed', why: 'There are only three kinds, but 36 rows.' },
      { text: 'One day', why: 'No date appears anywhere.' },
      { text: 'One seed', why: 'Then <code>sown</code> would always be 1.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Two cells of a notebook: the first says <code>x = 5</code>, the second <code>x + 1</code>. What does the second one show?', options: ['An error', '6', 'x + 1', 'Nothing'], answer: 1, explain: 'The cells share one memory, and the last line of a cell shows its value.' },
    { q: 'Why can this course tell you whether your estimate was right?', options: ['Because its methods never fail', 'Because the data is invented, with true effects hidden in it', 'Because it asks an expert', 'Because the numbers are rounded'], answer: 1, explain: 'In real life the truth is unknown. Practising on invented data shows how often a method is right.' },
    { q: 'What is the first thing to ask about an unknown table?', options: ['How large is the file?', 'What does one row stand for?', 'Which column is the longest?', 'Who made it?'], answer: 1, explain: 'Every count, mean and test depends on it.' }
  ],
  project:
  {
    id: 'trial-garden-p',
    title: 'A tour of your own',
    instructions: `<p>Look at a table that you don't know yet: <code>data/tomatoes.csv</code>, 180 tomato plants from the summer.</p>
<ol><li>Read it into <code>tomatoes</code>.</li><li><code>best</code>: the highest value of <code>yield_kg</code>.</li><li><code>per_variety</code>: the mean <code>yield_kg</code> for each <code>variety</code>, with <code>groupby</code>.</li><li>Draw a scatter plot with <code>sun_hours</code> along the bottom and <code>yield_kg</code> upwards.</li></ol>`,
    kind: 'nb',
    data: ['tomatoes'],
    cells: [`import pandas as pd`, ``],
    goals: [
    { t: 'The table is loaded', py: `assert len(tomatoes) == 180, "Read <code>data/tomatoes.csv</code> into <code>tomatoes</code>."` },
    { t: 'The best plant', py: `assert near(best, tomatoes["yield_kg"].max()), "<code>.max()</code> gives the highest value of a column."` },
    { t: 'The mean for each variety', py: `assert same(per_variety, tomatoes.groupby("variety")["yield_kg"].mean()), "<code>groupby(\\"variety\\")</code>, then the column, then <code>.mean()</code>."` },
    { t: 'A scatter plot of sun and yield', py: `assert axes, "There is no chart yet."
assert "sun" in axes[0].get_xlabel() and "yield" in axes[0].get_ylabel(), "Sun hours belong along the bottom, the yield upwards."` }
  ],
    done: 'More sun, more tomatoes. How much more, and whether feed helps too, is the topic of Chapter 16.',
    hint: '<code>tomatoes.plot.scatter(x="sun_hours", y="yield_kg")</code>',
    solution: `# %%
import pandas as pd
tomatoes = pd.read_csv("data/tomatoes.csv")
best = tomatoes["yield_kg"].max()
best
# %%
per_variety = tomatoes.groupby("variety")["yield_kg"].mean()
per_variety
# %%
tomatoes.plot.scatter(x="sun_hours", y="yield_kg")`
  }
});
