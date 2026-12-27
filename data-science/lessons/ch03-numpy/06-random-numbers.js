window.LESSONS.push({
  id: 'random-numbers',
  title: 'Random numbers',
  summary: 'Drawing, shuffling and sampling.',
  sections: [
    {
      heading: 'One generator, many ways to draw',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>size</code> can also be a shape. <code>rng.normal(20, 3, size=(1000, 48))</code> plays an experiment with 48 plants a thousand times.</p>
`,
      examples: [
        { caption: 'The four you will use most', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(3)
print(rng.integers(1, 7, size=6))               # whole numbers: dice, the end is left out
print(rng.uniform(0, 10, size=3).round(2))      # anywhere between two borders
print(rng.normal(20, 3, size=3).round(1))       # bell curve: mean 20, spread 3
print(rng.choice(["fern", "rose", "basil"], size=5, p=[0.6, 0.3, 0.1]))`, out: [{"k":"text","v":"[5 1 2 2 2 5]\n[5.82 0.94 4.33]\n[13.9 19.3 17.4]\n['fern' 'fern' 'fern' 'fern' 'fern']\n"}] }
      ]
    },
    {
      heading: 'Shuffle and sample',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>All three have a job later on. The permutation is behind the shuffled labels of Lesson 1.5. Drawing without putting back is a <b>sample</b>. Drawing with putting back is the <b>bootstrap</b> of Chapter 11.</p>
`,
      examples: [
        { caption: 'Deal out, or draw with and without putting back', kind: 'cell', lang: 'python', code: `plants = np.arange(1, 11)
print(rng.permutation(plants))                          # all of them in a new order
print(rng.choice(plants, 5, replace=False))             # five different ones
print(rng.choice(plants, 10, replace=True))             # put back each time: some come twice`, out: [{"k":"text","v":"[ 6  3  4  2  7  5  9  8  1 10]\n[3 2 8 1 7]\n[6 3 5 2 8 5 1 3 8 6]\n"}] }
      ]
    },
    {
      heading: 'Playing a question through',
      html: `
<p>In the seed laboratory a large jar holds 30% red seeds. You take a scoop of 25. How often is it more than half red, just by luck?</p>
<div class="ds-slot" data-i="0"></div>
<p>There is a formula for this, too. But the simulation needs no formula, only a precise idea of <b>how the data comes about</b>. This is why it helps with so many hard questions.</p>
`,
      examples: [
        { caption: 'A hundred thousand scoops', kind: 'cell', lang: 'python', code: `red = rng.binomial(25, 0.30, size=100_000)
print(red[:12])
print(f"more than half red: {(red > 12.5).mean():.2%}")`, out: [{"k":"text","v":"[ 5  8 11  6  8  6  9  9  6 10  8  9]\nmore than half red: 1.74%\n"}] }
      ],
      tip: 'How many repetitions? 1,000 for a first look, 10,000 for a share such as 5%, 100,000 for a rare thing. If the second digit still moves when you change the seed, take more.'
    }
  ],
  exercises: [
    {
      id: 'random-numbers-1',
      title: 'Draw it',
      instructions: `<p>Use one generator, <code>rng</code>, with the seed 10.</p>
<ol><li><code>dice</code>: 10,000 throws of <b>two</b> dice, as the sum of both. Two draws of 10,000 numbers, added.</li><li><code>seven</code>: the share of throws with the sum 7.</li><li><code>tray</code>: 20 seeds, drawn from <code>kinds</code> with the chances 50%, 30%, 20%.</li><li><code>order</code>: the numbers 1 to 12 in random order.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
kinds = ["fern", "rose", "basil"]
rng = np.random.default_rng(10)`, ``],
      goals: [
      { t: 'The sums of two dice', py: `assert len(dice) == 10000 and min(dice) == 2 and max(dice) == 12, "<code>rng.integers(1, 7, 10000)</code>, twice. The end, 7, is left out."
assert 6.9 < np.mean(dice) < 7.1 and (np.array(dice) == 7).mean() > (np.array(dice) == 12).mean() * 3, "Add two separate dice. <code>integers(2, 13)</code> would make all sums equally likely."` },
      { t: 'How often is it seven?', py: `assert near(seven, np.mean(np.array(dice) == 7)), "The mean of <code>dice == 7</code>."` },
      { t: 'Twenty seeds with the right chances', py: `assert len(tray) == 20 and set(tray) <= set(kinds) and used("0.5", "0.3", "0.2"), "<code>rng.choice(kinds, 20, p=[0.5, 0.3, 0.2])</code>"` },
      { t: 'Twelve numbers in random order', py: `assert sorted(order) == list(range(1, 13)) and list(order) != list(range(1, 13)), "<code>rng.permutation(np.arange(1, 13))</code>"` }
    ],
      hint: 'Seven is the most frequent sum, with a chance of 1 in 6.',
      solution: `# %%
import numpy as np
kinds = ["fern", "rose", "basil"]
rng = np.random.default_rng(10)
# %%
dice = rng.integers(1, 7, 10_000) + rng.integers(1, 7, 10_000)
seven = (dice == 7).mean()
tray = rng.choice(kinds, 20, p=[0.5, 0.3, 0.2])
order = rng.permutation(np.arange(1, 13))
seven, tray, order`
    },
    {
      id: 'random-numbers-2',
      title: 'Two dice in one?',
      instructions: `<p>Somebody simulates the sum of two dice with <code>rng.integers(2, 13, 10000)</code>. What is wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The seed is missing.', why: 'That would only make it unrepeatable.' },
      { text: 'Nothing, the sums go from 2 to 12.', why: 'The range is right. The chances aren\'t.' },
      { text: 'All sums become equally likely, while 7 is six times as likely as 2.', why: 'Right. A simulation has to copy how the data comes about, not only its borders.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is the difference between drawing with and without replacement?', options: ['With replacement the same one can come up again', 'Without replacement is faster', 'With replacement needs a seed', 'There is none'], answer: 0, explain: 'Without: a sample. With: the bootstrap.' },
    { q: '<code>rng.integers(1, 7)</code> can give which numbers?', options: ['1 to 7', '1 to 6', '0 to 7', '0 to 6'], answer: 1, explain: 'The end is left out, as with slices.' },
    { q: 'What does a simulation need above all?', options: ['A formula for the answer', 'Very large arrays', 'A precise idea of how the data comes about', 'Real data'], answer: 2, explain: 'Copy the process, repeat it often, and count.' }
  ],
  project:
  {
    id: 'random-numbers-p',
    title: 'The birthday table',
    instructions: `<p>23 people come to a workshop in the trial garden. Juno bets that two of them have the same birthday. Would you bet against her?</p>
<ol><li>Write <code>shared(n, rng)</code>: draws <code>n</code> birthdays (whole numbers from 0 to 364) and gives back <code>True</code> if at least two are equal.</li><li><code>chance23</code>: the share of <code>True</code> in 5,000 workshops with 23 people.</li><li><code>chances</code>: a list with the same share for 10, 20, 30, 40 and 50 people.</li><li>Draw <code>chances</code> as a line.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(23)`, ``],
    goals: [
    { t: 'The function finds equal birthdays', py: `g = np.random.default_rng(1)
assert shared(400, g), "With 400 people two must share a birthday."
assert not shared(1, g), "One person alone can't share anything."
assert 0.3 < np.mean([shared(20, g) for _ in range(600)]) < 0.52, "If all birthdays differ, <code>len(set(days))</code> equals <code>n</code>."` },
    { t: 'The chance with 23 people', py: `assert 0.48 < chance23 < 0.535, "Call <code>shared(23, rng)</code> 5,000 times and take the mean."` },
    { t: 'The chances for 10 to 50 people', py: `assert len(chances) == 5 and np.all(np.diff(chances) > 0) and chances[-1] > 0.94, "For 10, 20, 30, 40, 50, in this order."` },
    { t: 'A line', py: `assert axes and axes[0].lines, "<code>plt.plot([10, 20, 30, 40, 50], chances)</code>"` }
  ],
    done: 'A little more than 50%: with 23 people there are 253 pairs, and every pair is a chance.',
    hint: '<code>days = rng.integers(0, 365, n)</code>, then <code>len(set(days)) &lt; n</code>, or <code>len(np.unique(days)) &lt; n</code>.',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(23)

def shared(n, rng):
    """Do at least two of n people share a birthday?"""
    days = rng.integers(0, 365, n)
    return len(np.unique(days)) < n
# %%
chance23 = np.mean([shared(23, rng) for _ in range(5000)])
people = [10, 20, 30, 40, 50]
chances = [np.mean([shared(n, rng) for _ in range(5000)]) for n in people]
chance23, chances
# %%
plt.plot(people, chances, marker="o")
plt.axhline(0.5, ls=":")
plt.xlabel("people")
plt.title("The chance that two share a birthday");`
  }
});
