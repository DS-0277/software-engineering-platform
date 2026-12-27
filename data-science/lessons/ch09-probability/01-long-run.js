window.LESSONS.push({
  id: 'long-run',
  title: 'Chance as a long-run share',
  summary: 'Outcomes, events, simulating instead of guessing.',
  sections: [
    {
      heading: 'What does "70% germinate" mean?',
      html: `
<p>The packet says: 70% germinate. You sow ten seeds, and five come up. Was the packet lying? Not at all. A probability says little about ten seeds. It says what share you get <b>in the long run</b>, when you repeat something very often.</p>
<div class="ds-slot" data-i="0"></div>
<p>This is called the <b>law of large numbers</b>. Notice what it does not say. It doesn't say that bad luck is made up for. After five failures the sixth seed still has a 70% chance. The bad luck isn't repaid. It just gets smaller and smaller compared with everything that comes after it.</p>
`,
      examples: [
        { caption: 'The share settles down', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(3)
sprouts = rng.random(100_000) < 0.7
for n in [10, 100, 1000, 10_000, 100_000]:
    print(f"{n:>7} seeds: {sprouts[:n].mean():.3f}")`, out: [{"k":"text","v":"     10 seeds: 0.800\n    100 seeds: 0.700\n   1000 seeds: 0.711\n  10000 seeds: 0.699\n 100000 seeds: 0.700\n"}] }
      ]
    },
    {
      heading: 'Four words',
      html: `
<div class="tbl"><table><tr><th>Word</th><th>Example</th></tr><tr><td><b>Experiment</b></td><td>sow three seeds</td></tr><tr><td><b>Outcome</b></td><td>yes, no, yes</td></tr><tr><td><b>Event</b></td><td>"at least two come up": a collection of outcomes</td></tr><tr><td><b>Probability</b></td><td>the share of cases in which the event happens, between 0 and 1</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>Counting only works if all outcomes are equally likely. "It rains or it doesn't, so 50%" is wrong for this reason.</p>
`,
      examples: [
        { caption: 'With equally likely outcomes you can count', kind: 'cell', lang: 'python', code: `from itertools import product
outcomes = list(product([1, 2, 3, 4, 5, 6], repeat=2))       # two dice
event = [o for o in outcomes if sum(o) == 7]
print(len(event), "of", len(outcomes), "=", round(len(event) / len(outcomes), 3))`, out: [{"k":"text","v":"6 of 36 = 0.167\n"}] }
      ]
    },
    {
      heading: 'The recipe for a simulation',
      html: `
<p>You don't need a formula for most questions about chance. You need these three steps:</p>
<ol><li><b>One round</b>: write a line that lets it happen once.</li><li><b>Many rounds</b>: repeat it 10,000 times. With NumPy, one row per round.</li><li><b>The share</b>: how often did the event happen? <code>(...).mean()</code></li></ol>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Three seeds in a pot. How often do at least two come up?', kind: 'cell', lang: 'python', code: `seeds = rng.random((10_000, 3)) < 0.7        # 10,000 pots, 3 seeds each
up = seeds.sum(axis=1)                        # sprouts per pot
print((up >= 2).mean())`, out: [{"k":"text","v":"0.7804\n"}] }
      ],
      tip: 'How exact is a simulation? With 10,000 rounds, a share is off by about 0.01 at most. For one more decimal place you need 100 times as many rounds.'
    }
  ],
  exercises: [
    {
      id: 'long-run-1',
      title: 'Simulate the shelf',
      instructions: `<p>In one tray there are 12 cells with one seed each. Every seed comes up with a probability of 0.7. Customers only take trays with <b>at least 10</b> plants.</p>
<ol><li><code>trays</code>: a true/false array with 20,000 rows and 12 columns.</li><li><code>full</code>: the number of plants for each tray.</li><li><code>p_sell</code>: the share of trays that can be sold.</li><li><code>p_sell_85</code>: the same with better seed (0.85).</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
rng = np.random.default_rng(1)`, ``],
      goals: [
      { t: '20,000 trays', py: `assert trays.shape == (20000, 12) and .68 < trays.mean() < .72, "<code>rng.random((20000, 12)) < 0.7</code>"` },
      { t: 'Plants for each tray', py: `assert near(full, trays.sum(axis=1)), "Add up along the 12 cells: <code>axis=1</code>."` },
      { t: 'Trays that can be sold', py: `assert near(p_sell, (trays.sum(axis=1) >= 10).mean()), "<code>(full >= 10).mean()</code>"` },
      { t: 'With better seed', py: `assert .70 < p_sell_85 < .77, "The same steps with 0.85."` }
    ],
      done: '15 points more germination, and nearly three times as many trays can be sold. Intuition is bad at this kind of thing. A simulation isn\'t.',
      hint: 'At least 10 means 10, 11 or 12: <code>&gt;=</code>.',
      solution: `# %%
import numpy as np
rng = np.random.default_rng(1)
# %%
trays = rng.random((20_000, 12)) < 0.7
full = trays.sum(axis=1)
p_sell = (full >= 10).mean()
p_sell_85 = ((rng.random((20_000, 12)) < 0.85).sum(axis=1) >= 10).mean()
p_sell, p_sell_85`
    },
    {
      id: 'long-run-2',
      title: 'Red came five times',
      instructions: `<p>On the wheel of fortune at the spring fair, red has come up five times in a row. Omar bets on black: "It has to come now." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Red is more likely, it has a run.', why: 'Only if the wheel is broken. That would be worth checking, but five rounds don\'t prove it.' },
      { text: 'Right, it has to balance out.', why: 'The wheel has no memory.' },
      { text: 'The chance of black is exactly what it was before.', why: 'Yes. The balance comes from thousands of later rounds, not from the next one.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'A seed comes up with probability 0.7. Five seeds have failed. What is the chance for the sixth?', options: ['More than 0.7', '0.7', 'Less than 0.7', '0'], answer: 1, explain: 'The seeds know nothing of each other.' },
    { q: '"It rains tomorrow or it doesn\'t, so the chance is 50%." What is wrong?', options: ['Nothing', 'The two outcomes aren\'t equally likely', 'There are three outcomes', 'Rain can\'t be measured'], answer: 1, explain: 'You may only count outcomes if all of them are equally likely.' },
    { q: 'You want one more exact decimal place from a simulation. How many more rounds?', options: ['2 times', '10 times', 'About 100 times', 'None'], answer: 2, explain: 'The error shrinks with the square root of the number of rounds.' }
  ],
  project:
  {
    id: 'long-run-p',
    title: 'The birthday of the plants',
    instructions: `<p>Rosa gives every one of the 23 employees a plant on their birthday and believes that two on the same day are "practically impossible".</p>
<ol><li><code>birthdays</code>: 10,000 rounds with 23 random days from 1 to 365.</li><li><code>p23</code>: the share of rounds in which at least two have the same day.</li><li><code>curve</code>: a list with this share for 5, 10, 15, ... 60 people.</li><li>A line chart of the curve, with a line at 50% and named axes.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(23)`, ``],
    goals: [
    { t: '10,000 rounds', py: `assert birthdays.shape == (10000, 23) and birthdays.min() >= 1 and birthdays.max() <= 365, "<code>rng.integers(1, 366, (10000, 23))</code>. The upper border isn't included."` },
    { t: 'Two on one day', py: `assert .48 < p23 < .535, "Sort each row. If two neighbours are equal, there is a pair: <code>(np.diff(np.sort(birthdays, axis=1), axis=1) == 0).any(axis=1)</code>"` },
    { t: 'The curve', py: `assert len(curve) == 12 and near(curve[-1], .994, .01) and curve[0] < .06, "One value for each of 5, 10, ..., 60 people: <code>range(5, 61, 5)</code>"` },
    { t: 'The chart', py: `assert any(len(l.get_ydata()) == 12 for a in axes for l in a.lines) and any(set(np.ravel(l.get_ydata())) == {.5} for a in axes for l in a.lines) and all(a.get_xlabel() and a.get_ylabel() for a in axes if a.lines), "<code>ax.plot</code>, <code>ax.axhline(0.5)</code>, and the names of the axes."` }
  ],
    hint: 'Put the calculation into a function <code>p_pair(n)</code>.',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(23)
# %%
def has_pair(days):
    return (np.diff(np.sort(days, axis=1), axis=1) == 0).any(axis=1)

birthdays = rng.integers(1, 366, (10_000, 23))
p23 = has_pair(birthdays).mean()
people = range(5, 61, 5)
curve = [has_pair(rng.integers(1, 366, (10_000, n))).mean() for n in people]
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(people, curve, marker="o")
ax.axhline(0.5, linestyle="--", linewidth=1)
ax.set_xlabel("people"); ax.set_ylabel("chance of a shared birthday")
ax.set_title(f"With 23 people it is already {p23:.0%}");`
  }
});
