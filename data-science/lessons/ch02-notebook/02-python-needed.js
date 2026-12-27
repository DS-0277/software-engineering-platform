window.LESSONS.push({
  id: 'python-needed',
  title: 'The Python you need',
  summary: 'A short check of lists, dictionaries, functions and imports, with links to your Python course.',
  sections: [
    {
      heading: 'A warm-up, not a course',
      html: `
<p>This course uses rather little Python, but the same parts again and again. If the examples here look familiar, you are ready. If they don't, the <a href="../python/index.html">Python course</a> in this library starts from zero.</p>
<div class="ds-slot" data-i="0"></div>
<div class="ds-slot" data-i="1"></div>
`,
      examples: [
        { caption: 'Lists and dictionaries', kind: 'cell', lang: 'python', code: `beds = ["A", "B", "C", "D"]
litres = {"A": 512, "B": 498, "C": 640, "D": 505}

print(beds[0], beds[-1], beds[1:3])
print(litres["C"], list(litres.keys()))`, out: [{"k":"text","v":"A D ['B', 'C']\n640 ['A', 'B', 'C', 'D']\n"}] },
        { caption: 'A list comprehension: one line for "do this to each of them"', kind: 'cell', lang: 'python', code: `thirsty = [bed for bed in beds if litres[bed] > 505]
gallons = {bed: round(l / 3.785, 1) for bed, l in litres.items()}
print(thirsty)
print(gallons)`, out: [{"k":"text","v":"['A', 'C']\n{'A': 135.3, 'B': 131.6, 'C': 169.1, 'D': 133.4}\n"}] }
      ]
    },
    {
      heading: 'Functions',
      html: `
<p>A function is a name for some steps. Write one as soon as you copy a line for the second time.</p>
<div class="ds-slot" data-i="0"></div>
<p>The text in triple quotes says what the function is for. <code>digits=1</code> is used unless you say something else. Many functions in pandas have twenty such settings. You only name the ones you want to change.</p>
`,
      examples: [
        { caption: 'A function with a default value', kind: 'cell', lang: 'python', code: `def change(new, old, digits=1):
    """How much larger is new than old, in percent?"""
    return round(100 * (new - old) / old, digits)

print(change(645, 512))
print(change(645, 512, digits=3))`, out: [{"k":"text","v":"26.0\n25.977\n"}] }
      ]
    },
    {
      heading: 'Imports, and the usual short names',
      html: `
<p>Python itself is small. The tools of data science are libraries that you import. The whole world uses the same short names, so use them too:</p>
<div class="ds-slot" data-i="0"></div>
<p>A small thing that surprises many: NumPy numbers show their type when a cell ends with a list or a pair of them, as in <code>(36, np.int64(1149))</code>. It is only the number 1149. With <code>print</code> or in a table it looks normal.</p>
`,
      examples: [
        { caption: 'The five lines on top of most notebooks', kind: 'cell', lang: 'python', code: `import numpy as np                     # fast arrays of numbers
import pandas as pd                    # tables
import matplotlib.pyplot as plt        # charts
from scipy import stats                # distributions and tests
import statsmodels.formula.api as smf  # regression
print("ready")`, out: [{"k":"text","v":"ready\n"}] }
      ],
      tip: 'You don\'t have to know functions by heart. Know that they exist, and look up the settings. <code>help(pd.read_csv)</code> works in every notebook.'
    }
  ],
  exercises: [
    {
      id: 'python-needed-1',
      title: 'Five small steps',
      instructions: `<p>No data yet, only Python.</p>
<ol><li><code>prices</code> is a list. Make <code>with_tax</code>: every price plus 20%, rounded to 2 digits, as a list comprehension.</li><li>Write a function <code>label(name, price)</code> that gives a text such as <code>"Fern: $12.50"</code>. Two digits after the point, always.</li><li><code>labels</code>: a dictionary with the name as the key and the label as the value, for all plants in <code>plants</code>.</li></ol>`,
      kind: 'nb',
      cells: [`prices = [12.5, 8, 24.9]
plants = {"Fern": 12.5, "Basil": 3, "Monstera": 24}`, ``],
      goals: [
      { t: 'Prices with tax', py: `assert [float(x) for x in with_tax] == [15.0, 9.6, 29.88], "<code>round(p * 1.2, 2)</code> for each <code>p</code> in <code>prices</code>."` },
      { t: 'The function label', py: `assert label("Fern", 12.5) == "Fern: $12.50" and label("Rose", 3) == "Rose: $3.00", "Two digits: <code>{price:.2f}</code> inside an f-string."` },
      { t: 'A label for every plant', py: `assert labels == {"Fern": "Fern: $12.50", "Basil": "Basil: $3.00", "Monstera": "Monstera: $24.00"}, "Go through <code>plants.items()</code>."` }
    ],
      hint: '<code>return f"{name}: ${price:.2f}"</code>',
      solution: `# %%
prices = [12.5, 8, 24.9]
plants = {"Fern": 12.5, "Basil": 3, "Monstera": 24}
# %%
with_tax = [round(p * 1.2, 2) for p in prices]
with_tax
# %%
def label(name, price):
    """The text for a price tag."""
    return f"{name}: \${price:.2f}"

labels = {name: label(name, price) for name, price in plants.items()}
labels`
    },
    {
      id: 'python-needed-2',
      title: 'Reading a dictionary comprehension',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['for bed, l in litres.items(): take the pairs one after the other', 'if l > 505: keep only some of them', 'bed: l / 3.785: make a new key and value from each', '{ ... }: collect them in a new dictionary'],
      explain: 'Read a comprehension from the <code>for</code> on, not from the left.'
    }
  ],
  quiz: [
    { q: 'What does <code>beds[1:3]</code> give for <code>beds = ["A", "B", "C", "D"]</code>?', options: ['A, B, C', 'B, C', 'B, C, D', 'A, B'], answer: 1, explain: 'Counting starts at 0, and the end is left out.' },
    { q: 'Why does everyone write <code>import pandas as pd</code>?', options: ['pandas doesn\'t work otherwise', 'It is a habit everybody shares, so all code is easy to read', 'It is faster', 'It saves memory'], answer: 1, explain: 'Any other name would work, and would confuse every reader.' },
    { q: 'What is a default value in a function?', options: ['The value the function gives back', 'The value a setting has if you don\'t name it', 'A value that can\'t be changed', 'The first value in a list'], answer: 1, explain: '<code>digits=1</code> counts as long as nobody writes something else.' }
  ],
  project:
  {
    id: 'python-needed-p',
    title: 'A helper for later',
    instructions: `<p>Write a function <code>summary(numbers)</code> that takes a list and gives back a dictionary with four keys: <code>n</code>, <code>mean</code>, <code>min</code> and <code>max</code>. The mean is rounded to 2 digits.</p>
<p>Then use it: <code>by_bed</code> is a dictionary with one summary for each list in <code>heights</code>.</p>
<p>Your function must also survive an <b>empty list</b>: then <code>n</code> is 0, and the other three are <code>None</code>.</p>`,
    kind: 'nb',
    cells: [`heights = {"A": [21.5, 23.0, 19.8], "B": [24.1, 22.2], "C": []}`, ``],
    goals: [
    { t: 'It works for a normal list', py: `s = summary([1, 2, 6])
assert s["n"] == 3 and near(s["mean"], 3) and s["min"] == 1 and s["max"] == 6, "Keys: n, mean, min, max."` },
    { t: 'An empty list doesn\'t break it', py: `assert summary([]) == {"n": 0, "mean": None, "min": None, "max": None}, "Check <code>if not numbers:</code> first."` },
    { t: 'A summary for every bed', py: `assert set(by_bed) == {"A", "B", "C"} and near(by_bed["A"]["mean"], 21.43) and by_bed["C"]["n"] == 0, "One summary per bed, with the bed as the key."` }
  ],
    hint: '<code>sum(numbers) / len(numbers)</code> is the mean. Leave the function early if the list is empty.',
    solution: `# %%
heights = {"A": [21.5, 23.0, 19.8], "B": [24.1, 22.2], "C": []}
# %%
def summary(numbers):
    """Count, mean, smallest and largest value of a list."""
    if not numbers:
        return {"n": 0, "mean": None, "min": None, "max": None}
    return {"n": len(numbers), "mean": round(sum(numbers) / len(numbers), 2), "min": min(numbers), "max": max(numbers)}

by_bed = {bed: summary(values) for bed, values in heights.items()}
by_bed`
  }
});
