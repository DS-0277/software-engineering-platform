window.LESSONS.push({
  id: 'long-errors',
  title: 'Reading long error messages',
  summary: 'Finding the one line that matters in an error from pandas or NumPy.',
  sections: [
    {
      heading: 'Read from the bottom',
      html: `
<p>Libraries call each other. If something breaks deep inside pandas, Python lists every step on the way, often forty lines. Beginners read from the top and give up. <b>Start at the bottom.</b></p>
<ol><li><b>The last line</b> says what went wrong.</li><li><b>The lines from your own cell</b> say where. Everything in between is the inside of the library and rarely interests you.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>The last line reads <code>KeyError: 'height'</code>. There is no column with this name. The notebook here shows your own line right below it, and the long version only if you ask for it. In Jupyter you get the whole list.</p>
`,
      examples: [
        { caption: 'A typical error: the column has another name', kind: 'cell', lang: 'python', code: `import pandas as pd
trial = pd.read_csv("data/light_trial.csv")
trial["height"].mean()`, out: [{"k":"err","v":"KeyError: 'height'","lines":[{"cell":"cell 1","n":3,"code":"trial[\"height\"].mean()"}],"full":"Traceback (most recent call last):\n  File \"/lib/python3.14/site-packages/pandas/core/indexes/base.py\", line 3641, in get_loc\n    return self._engine.get_loc(casted_key)\n           ~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^\n  File \"pandas/_libs/index.pyx\", line 168, in pandas._libs.index.IndexEngine.get_loc\n  File \"pandas/_libs/index.pyx\", line 197, in pandas._libs.index.IndexEngine.get_loc\n  File \"pandas/_libs/hashtable_class_helper.pxi\", line 7668, in pandas._libs.hashtable.PyObjectHashTable.get_item\n  File \"pandas/_libs/hashtable_class_helper.pxi\", line 7676, in pandas._libs.hashtable.PyObjectHashTable.get_item\nKeyError: 'height'\n\nThe above exception was the direct cause of the following exception:\n\nTraceback (most recent call last):\n  File \"<exec>\", line 94, in _exec\n  File \"<cell 1>\", line 3, in <module>\n    trial[\"height\"].mean()\n    ~~~~~^^^^^^^^^^\n  File \"/lib/python3.14/site-packages/pandas/core/frame.py\", line 4378, in __getitem__\n    indexer = self.columns.get_loc(key)\n  File \"/lib/python3.14/site-packages/pandas/core/indexes/base.py\", line 3648, in get_loc\n    raise KeyError(key) from err\nKeyError: 'height'\n"}] }
      ]
    },
    {
      heading: 'The usual suspects',
      html: `
<div class="tbl"><table><tr><th>The last line</th><th>What it usually means</th><th>First look</th></tr><tr><td><code>KeyError: 'height'</code></td><td>No column or key with this name</td><td><code>df.columns</code>, and mind spaces</td></tr><tr><td><code>NameError: name 'df' is not defined</code></td><td>The cell that makes it hasn't run</td><td>Run all</td></tr><tr><td><code>AttributeError: 'NoneType' object has no attribute ...</code></td><td>A step before gave back nothing</td><td>The line above</td></tr><tr><td><code>TypeError: unsupported operand type(s) for +: 'int' and 'str'</code></td><td>A number that is text</td><td><code>df.dtypes</code></td></tr><tr><td><code>ValueError: The truth value of a Series is ambiguous</code></td><td><code>and</code> or <code>if</code> with a whole column</td><td><code>&amp;</code> with brackets, or <code>.any()</code></td></tr><tr><td><code>ValueError: operands could not be broadcast together with shapes (4,) (3,)</code></td><td>Two arrays of different length</td><td><code>.shape</code> of both</td></tr></table></div>
`
    },
    {
      heading: 'The error that doesn\'t come',
      html: `
<p>The most dangerous mistakes give <b>no message at all</b>. The code runs, and the number is wrong. A merge that doubles rows. An average that skips empty cells. A test on the wrong column.</p>
<p>An error message is a friend: it stops you on the spot. For the silent kind you need checks of your own. The fix-it sets at the end of many chapters are full of them.</p>
`,
      tip: 'Search the web for the last line without your own names in it: "KeyError pandas read_csv column space" finds help, "KeyError: \'plant height Juno\'" doesn\'t.'
    }
  ],
  exercises: [
    {
      id: 'long-errors-1',
      title: 'Three cells, three errors',
      instructions: `<p>Each cell stops with an error. Run them one after the other, read the last line, and repair the cause.</p>
<ol><li><code>mean_height</code>: the mean height at the end, in cm.</li><li><code>tall</code>: the rows with a height over 25 cm <b>and</b> the red-blue lamp.</li><li><code>total</code>: the total of <code>amounts</code>.</li></ol>`,
      kind: 'nb',
      data: ['light_trial'],
      cells: [`import pandas as pd
trial = pd.read_csv("data/light_trial.csv")
mean_height = trial["Height_cm"].mean()
mean_height`, `tall = trial[trial["height_cm"] > 25 and trial["light"] == "red-blue"]
tall`, `amounts = [12, 7, "9", 4]
total = sum(amounts)
total`],
      goals: [
      { t: 'The mean height', py: `assert near(mean_height, pd.read_csv("data/light_trial.csv")["height_cm"].mean(), 1e-6), "Upper and lower case count in column names."` },
      { t: 'The tall plants under the new lamp', py: `d = pd.read_csv("data/light_trial.csv")
assert len(tall) == ((d["height_cm"] > 25) & (d["light"] == "red-blue")).sum(), "Use <code>&amp;</code>, with brackets around both conditions."` },
      { t: 'The total of all four amounts', py: `assert total == 32, "One of the amounts is a text. <code>int(\\"9\\")</code> makes it a number."` }
    ],
      hint: '<code>trial[(trial["height_cm"] &gt; 25) &amp; (trial["light"] == "red-blue")]</code>',
      solution: `# %%
import pandas as pd
trial = pd.read_csv("data/light_trial.csv")
mean_height = trial["height_cm"].mean()
mean_height
# %%
tall = trial[(trial["height_cm"] > 25) & (trial["light"] == "red-blue")]
tall
# %%
amounts = [12, 7, "9", 4]
total = sum(int(a) for a in amounts)
total`
    },
    {
      id: 'long-errors-2',
      title: 'Forty lines',
      instructions: `<p>You get forty lines of error. The third line from the bottom is inside <code>pandas/core/indexes/base.py</code>, the last one says <code>KeyError: 'date '</code>. What do you do first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Report a bug to pandas.', why: 'Almost never. The library is only where it became visible.' },
      { text: 'Look at the column name: there is a space after "date".', why: 'Right. The quotes in the message show it.' },
      { text: 'Install pandas again.', why: 'That changes nothing about your column name.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Where do you start reading a long error?', options: ['At the first line', 'At the last line', 'In the middle', 'At the longest line'], answer: 1, explain: 'It says what went wrong. Then look for the line of your own code.' },
    { q: '<code>ValueError: The truth value of a Series is ambiguous</code> appears. What did you probably write?', options: ['<code>and</code> between two conditions on columns', 'A column name with a typo', 'A division by zero', 'A missing import'], answer: 0, explain: 'For whole columns it is <code>&amp;</code> and <code>|</code>, with brackets around each condition.' },
    { q: 'Which mistake is the most dangerous?', options: ['One with a very long message', 'One that stops the notebook', 'One that gives a wrong number without any message', 'One in a comment'], answer: 2, explain: 'Nobody notices it. That\'s why you check results, not only whether the code runs.' }
  ],
  project:
  {
    id: 'long-errors-p',
    title: 'Errors that explain themselves',
    instructions: `<p>Milo always forgets which column names exist. Write a function <code>column(df, name)</code> that gives back the column <code>name</code> of a table. If there is no such column, it should stop with a <code>KeyError</code> whose text contains</p>
<ul><li>the name that was asked for, and</li><li>the names that exist.</li></ul>
<p>Then call it: <code>ok</code> is <code>column(trial, "bed")</code>.</p>`,
    kind: 'nb',
    data: ['light_trial'],
    cells: [`import pandas as pd
trial = pd.read_csv("data/light_trial.csv")

def column(df, name):
    return df[name]`],
    goals: [
    { t: 'It gives back an existing column', py: `assert list(ok) == list(trial["bed"]), "<code>ok = column(trial, \\"bed\\")</code>"` },
    { t: 'It stops with a helpful KeyError', py: `try:
    column(trial, "hight")
except KeyError as e:
    m = str(e)
    assert "hight" in m, "The text should contain the name that was asked for."
    assert "height_cm" in m and "light" in m, "The text should list the columns that exist."
else:
    raise AssertionError("It should stop with <code>raise KeyError(...)</code>.")` }
  ],
    done: 'Good messages are written once and read a hundred times, usually by yourself.',
    hint: '<code>if name not in df.columns: raise KeyError(f"no column {name!r}, only: {\', \'.join(df.columns)}")</code>',
    solution: `# %%
import pandas as pd
trial = pd.read_csv("data/light_trial.csv")

def column(df, name):
    """The column of a table, with a helpful message if it doesn't exist."""
    if name not in df.columns:
        raise KeyError(f"no column {name!r}, only: {', '.join(df.columns)}")
    return df[name]

ok = column(trial, "bed")
ok.head()`
  }
});
