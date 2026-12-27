window.LESSONS.push({
  id: 'seeds-repeat',
  title: 'Seeds and repeatable results',
  summary: 'Random generators, and why two runs should match.',
  sections: [
    {
      heading: 'Random on demand',
      html: `
<p>Data science uses chance all the time: shuffling, sampling, simulating. But if you run the notebook again and the numbers have changed, nobody can check your work.</p>
<p>Computers don't roll dice. They calculate a long series of numbers that only <b>looks</b> random, from a starting value: the <b>seed</b>. The same seed gives the same series.</p>
<div class="ds-slot" data-i="0"></div>
<p><code>default_rng</code> gives you a <b>generator</b>. Make one at the top of the notebook, call it <code>rng</code>, and use it everywhere.</p>
`,
      examples: [
        { caption: 'The same seed, the same numbers', kind: 'cell', lang: 'python', code: `import numpy as np
a = np.random.default_rng(42)
b = np.random.default_rng(42)
print(a.integers(1, 7, size=8))
print(b.integers(1, 7, size=8))
print(a.integers(1, 7, size=8), "a goes on, so it differs now")`, out: [{"k":"text","v":"[1 5 4 3 3 6 1 5]\n[1 5 4 3 3 6 1 5]\n[2 1 4 6 5 5 5 5] a goes on, so it differs now\n"}] }
      ]
    },
    {
      heading: 'The old way',
      html: `
<p>In older code you will see <code>np.random.seed(42)</code> and then <code>np.random.rand()</code>. That sets <b>one seed for the whole program</b>. Any library that also draws random numbers shifts your series. It still works, but write new code with your own generator.</p>
<p>Some libraries take the seed as a setting, <code>random_state=42</code>. pandas and scikit-learn do. They mean the same thing.</p>
`
    },
    {
      heading: 'Don\'t shop for a seed',
      html: `
<p>A seed makes a result repeatable. It doesn't make it <b>right</b>. Try the same small study with six different seeds:</p>
<div class="ds-slot" data-i="0"></div>
<p>All six are "repeatable". If you try seeds until the result pleases you, you are cheating, with a clean conscience at best. <b>Choose the seed before you look</b>, and try a few others afterwards: if the conclusion changes, it isn't stable.</p>
`,
      examples: [
        { caption: 'One question, six seeds', kind: 'cell', lang: 'python', code: `import pandas as pd
def survey(seed):
    rng = np.random.default_rng(seed)
    return round(100 * rng.binomial(50, 0.30) / 50)      # 50 people, the truth is 30%
print({seed: survey(seed) for seed in range(1, 7)})`, out: [{"k":"text","v":"{1: 30, 2: 26, 3: 22, 4: 40, 5: 36, 6: 30}\n"}] }
      ],
      tip: 'Pick one habit, such as always 42 or always the date, and nobody has to wonder why it is this number.'
    }
  ],
  exercises: [
    {
      id: 'seeds-repeat-1',
      title: 'Make it repeatable',
      instructions: `<p>Every run of this notebook gives another winner. Repair it.</p>
<ol><li>Make a generator <code>rng</code> with the seed 7, in the first cell.</li><li><code>winners</code>: three different names from <code>names</code>, drawn with your generator, without drawing anybody twice.</li><li><code>again</code>: draw once more in the same way with a <b>new</b> generator, also with the seed 7. It has to give the same names.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
names = ["Ada", "Ben", "Cleo", "Dan", "Eve", "Finn", "Gia", "Hugo"]`, `winners = np.random.choice(names, 3)
winners`],
      goals: [
      { t: 'Your own generator with the seed 7', py: `assert used("default_rng(7)"), "<code>rng = np.random.default_rng(7)</code>"
assert not used("np.random.choice("), "Draw with <code>rng.choice</code>, not with <code>np.random.choice</code>."` },
      { t: 'Three different winners', py: `assert not used("np.random.choice("), "Draw with <code>rng.choice</code> first."
assert len(winners) == 3 and len(set(winners)) == 3 and set(winners) <= set(names), "<code>replace=False</code> stops anybody from winning twice."` },
      { t: 'The second draw matches the first', py: `assert list(again) == list(winners) and src.count("default_rng(7)") >= 2, "Start a second generator with the same seed."` }
    ],
      hint: '<code>rng.choice(names, 3, replace=False)</code>',
      solution: `# %%
import numpy as np
names = ["Ada", "Ben", "Cleo", "Dan", "Eve", "Finn", "Gia", "Hugo"]
rng = np.random.default_rng(7)
# %%
winners = rng.choice(names, 3, replace=False)
winners
# %%
again = np.random.default_rng(7).choice(names, 3, replace=False)
again`
    },
    {
      id: 'seeds-repeat-2',
      title: 'The better seed',
      instructions: `<p>With seed 42 the new banner looks a little worse, with seed 43 a little better. Ida suggests using 43 in the report. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take the average of both.', why: 'Two draws are not enough either, and it hides the real message.' },
      { text: 'Fine, both are repeatable.', why: 'Repeatable, yes. Honest, no.' },
      { text: 'If the seed decides, we don\'t know which banner is better. That is what the report should say.', why: 'Exactly. This is a result too.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does the seed decide?', options: ['How random the numbers are', 'Where the series of numbers starts', 'How many numbers there are', 'Whether the result is right'], answer: 1, explain: 'The same start gives the same series, and so the same result.' },
    { q: 'You run a cell with <code>rng.normal(size=3)</code> twice, without running the cell that makes <code>rng</code>. What do you get?', options: ['The same three numbers twice', 'Different numbers, because the generator goes on', 'An error', 'Zeros'], answer: 1, explain: 'The generator remembers where it was. Restart and run all, and you get the first three again.' },
    { q: 'The conclusion changes with the seed. What does that mean?', options: ['The seed 42 is the right one', 'The code is wrong', 'The result is not stable, and the report should say so', 'You need another library'], answer: 2, explain: 'Often more data, or more simulations, make it stable.' }
  ],
  project:
  {
    id: 'seeds-repeat-p',
    title: 'How much does chance change?',
    instructions: `<p>Juno will plant 60 of 200 seedlings, chosen by lot. Will the average height of the chosen ones differ much from one lot to the next?</p>
<ol><li><code>all_heights</code>: 200 numbers from a normal distribution with mean 20 and spread 3, drawn with a generator with the seed 1.</li><li><code>lots</code>: a list with 1,000 averages. Each one is the mean of 60 heights drawn without replacement, with the same generator.</li><li><code>lowest</code> and <code>highest</code>: the smallest and the largest of the 1,000 averages.</li><li>Draw a histogram of <code>lots</code>.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(1)`, ``],
    goals: [
    { t: '200 heights from the seed 1', py: `assert near(all_heights, np.random.default_rng(1).normal(20, 3, 200)), "<code>rng.normal(20, 3, 200)</code>, as the first thing drawn."` },
    { t: '1,000 averages of 60', py: `assert len(lots) == 1000 and abs(np.mean(lots) - np.mean(all_heights)) < 0.05, "Each average comes from 60 of the 200 heights."
assert 0.2 < np.std(lots) < 0.42, "Draw 60 heights each time, without replacement."` },
    { t: 'The lowest and the highest average', py: `assert near(lowest, min(lots)) and near(highest, max(lots)), "<code>min</code> and <code>max</code> of <code>lots</code>."` },
    { t: 'A histogram', py: `assert axes and len(axes[0].patches) >= 5, "<code>plt.hist(lots, bins=30)</code>"` }
  ],
    done: 'Single plants range from about 12 to 28 cm. Averages of 60 stay within about a centimetre. This is the most important fact of statistics, and Chapter 11 is built on it.',
    hint: '<code>lots = [rng.choice(all_heights, 60, replace=False).mean() for _ in range(1000)]</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(1)
all_heights = rng.normal(20, 3, 200)
# %%
lots = [rng.choice(all_heights, 60, replace=False).mean() for _ in range(1000)]
lowest, highest = min(lots), max(lots)
lowest, highest
# %%
plt.hist(lots, bins=30)
plt.title("1,000 lots of 60 seedlings")
plt.xlabel("average height (cm)")`
  }
});
