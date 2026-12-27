window.LESSONS.push({
  id: 'shuffling',
  title: 'Shuffling the labels',
  summary: 'Permutation tests: what would chance alone do?',
  sections: [
    {
      heading: 'The red-blue lamp',
      html: `
<p>Juno grew 48 plants, 24 under white light and 24 under a red-blue lamp. The red-blue ones are 2.1 cm taller on average. Does the lamp work? Or did it just happen that way? Plants always differ, after all.</p>
<p>A clever thought: <b>suppose the lamp does nothing.</b> Then each plant would have reached the same height under the other lamp, too. So the labels "white" and "red-blue" would be meaningless, and you could swap them as you like.</p>
<p>So swap them! Shuffle the 48 labels, calculate the difference again, and do this thousands of times. Then you see which differences <b>chance alone</b> produces.</p>
<div class="ds-slot" data-i="0"></div>
<p>Only about 1 in 100 shuffles gives such a large difference. Chance alone is therefore a poor explanation. That share is the <b>p-value</b>.</p>
`,
      examples: [
        { caption: 'The permutation test', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(1)
d = pd.read_csv("data/light_trial.csv")
h, red = d["height_cm"].values, (d["light"] == "red-blue").values

seen = h[red].mean() - h[~red].mean()
def shuffled():
    r = rng.permutation(red)
    return h[r].mean() - h[~r].mean()

fake = np.array([shuffled() for _ in range(10_000)])
p = (abs(fake) >= abs(seen)).mean()
print(f"seen: {seen:.2f} cm")
print(f"largest difference in 10,000 shuffles: {abs(fake).max():.2f} cm")
print(f"share of shuffles at least as extreme: {p:.4f}")`, out: [{"k":"text","v":"seen: 2.09 cm\nlargest difference in 10,000 shuffles: 2.80 cm\nshare of shuffles at least as extreme: 0.0102\n"}] }
      ]
    },
    {
      heading: 'The four parts of every test',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Here</th></tr><tr><td><b>Null hypothesis</b> H₀: nothing is going on</td><td>the lamp has no effect</td></tr><tr><td><b>Test statistic</b>: one number that measures the effect</td><td>difference of the means</td></tr><tr><td><b>Null distribution</b>: what this number does under H₀</td><td>the 10,000 shuffles</td></tr><tr><td><b>p-value</b>: how extreme is the real value in it?</td><td>0.010</td></tr></table></div>
<p>All the tests with complicated names in this chapter are nothing but shortcuts for this. They calculate the third line with a formula instead of by shuffling.</p>
`
    },
    {
      heading: 'Free choice of the number',
      html: `
<p>The nice thing about shuffling is that you may use <b>any</b> number: the difference of the medians, of the largest values, of the 90% quantiles. No formula needed, no bell curve.</p>
`,
      tip: '"At least as extreme" goes in <b>both</b> directions (<code>abs</code>). Only test one direction if you have written it down before seeing the data, and if the other direction really wouldn\'t matter to you.'
    }
  ],
  exercises: [
    {
      id: 'shuffling-1',
      title: 'Shuffle it yourself',
      instructions: `<p>Do two groups of visitors stay on the page for different lengths of time? <code>v</code> holds <code>seconds</code> and <code>version</code> ("A" or "B").</p>
<ol><li><code>seen</code>: the difference of the <b>medians</b>, B minus A.</li><li><code>fake</code>: 5,000 differences with shuffled labels.</li><li><code>p</code>: the share of <code>fake</code> that is at least as extreme as <code>seen</code> (both directions).</li><li>A histogram of <code>fake</code> with a vertical line at <code>seen</code>.</li><li><code>surprised</code>: is <code>p</code> smaller than 0.05? (<code>True</code> or <code>False</code>)</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(16); v = _p.DataFrame({"version": ["A"]*90 + ["B"]*85, "seconds": _n.concatenate([_r.lognormal(3.4, .8, 90), _r.lognormal(3.78, .8, 85)]).round(1)})`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
rng = np.random.default_rng(5)
v.groupby("version")["seconds"].median()`, ``],
      goals: [
      { t: 'The real difference', py: `m = v.groupby("version").seconds.median(); assert near(seen, m["B"] - m["A"]), "Median of B minus median of A."` },
      { t: '5,000 shuffles', py: `assert len(fake) == 5000 and abs(np.mean(fake)) < 1.5 and np.std(fake) > 1, "<code>rng.permutation</code> shuffles the labels, the seconds stay in place."` },
      { t: 'The p-value', py: `assert near(p, (abs(np.asarray(fake)) >= abs(seen)).mean()), "<code>(abs(fake) >= abs(seen)).mean()</code>"` },
      { t: 'The picture', py: `assert any(len(a.patches) >= 10 and any(near(np.ravel(l.get_xdata())[:1], [seen], .01) for l in a.lines) for a in axes), "<code>ax.hist(fake, bins=40)</code> and <code>ax.axvline(seen)</code>"` },
      { t: 'Surprised?', py: `assert surprised == (p < .05), "Compare with 0.05."` }
    ],
      hint: '<code>is_b = (v["version"] == "B").values</code>, then <code>r = rng.permutation(is_b)</code>.',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
rng = np.random.default_rng(5)
# %%
s, is_b = v["seconds"].values, (v["version"] == "B").values
seen = np.median(s[is_b]) - np.median(s[~is_b])
fake = []
for _ in range(5000):
    r = rng.permutation(is_b)
    fake.append(np.median(s[r]) - np.median(s[~r]))
fake = np.array(fake)
p = (abs(fake) >= abs(seen)).mean()
surprised = bool(p < 0.05)
fig, ax = plt.subplots(figsize=(6, 3))
ax.hist(fake, bins=40)
ax.axvline(seen, color="C1", linewidth=2)
ax.set_xlabel("difference of the medians after shuffling, in seconds")
seen, p, surprised`
    },
    {
      id: 'shuffling-2',
      title: 'The permutation test',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Decide on a number that measures the effect', 'Calculate it for the real data', 'Shuffle the labels and calculate it again', 'Repeat this thousands of times', 'Count how many shuffles are at least as extreme as the real value']
    }
  ],
  quiz: [
    { q: 'What do you assume in a permutation test?', options: ['The lamp works', 'The labels mean nothing, so they may be swapped', 'The data is normal', 'Both groups have the same size'], answer: 1, explain: 'You then look at how strange the real result is in this world.' },
    { q: '40 of 10,000 shuffles are at least as extreme as your result. How large is p?', options: ['0.4', '0.04', '0.004', '40'], answer: 2, explain: '40 / 10,000.' },
    { q: 'Why do you count in both directions?', options: ['It is more work', 'It makes p smaller', 'A large difference the other way would have surprised you just as much', 'Because of the bell curve'], answer: 2, explain: 'Only a direction fixed beforehand allows you to look at one side.' }
  ],
  project:
  {
    id: 'shuffling-p',
    title: 'The question of the green thumb',
    instructions: `<p>Juno believes that plants grow better if you talk to them. She talked to 12 of 24 plants (chosen by lot). <code>g</code> holds <code>talk</code> (1 or 0) and <code>growth_cm</code>.</p>
<ol><li>A function <code>perm_test(x, group, stat, n=5000)</code> that works with <b>any</b> statistic: <code>stat(a, b)</code> gets the two groups. It returns the real value and the p-value.</li><li><code>m</code>: the result for the difference of the means.</li><li><code>q</code>: the result for the difference of the <b>largest</b> values.</li><li><code>s</code>: the result for the difference of the <b>standard deviations</b>.</li><li><code>answer</code>: a sentence for Juno. Attention: you tested three things!</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1212); g = _p.DataFrame({"talk": _r.permutation([1]*12 + [0]*12), "growth_cm": _r.normal(8, 2.1, 24).round(1)})`,
    cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(24)
g.groupby("talk")["growth_cm"].agg(["mean", "std", "max"]).round(2)`, ``, `answer = ""`],
    goals: [
    { t: 'A function for any statistic', py: `a = perm_test(np.array([1, 2, 3, 4, 11, 12, 13, 14.]), np.array([0, 0, 0, 0, 1, 1, 1, 1]), lambda a, b: a.mean() - b.mean(), n=2000); assert abs(abs(a[0]) - 10) < 1e-9 and .005 < a[1] < .06, "It returns <code>(value, p)</code>. <code>group == 1</code> is the first group."` },
    { t: 'The means', py: `x = g.groupby("talk").growth_cm.mean(); assert near(abs(m[0]), abs(x[1] - x[0])) and 0 < m[1] <= 1, "<code>lambda a, b: a.mean() - b.mean()</code>"` },
    { t: 'The largest, and the scatter', py: `x = g.groupby("talk").growth_cm; assert near(abs(q[0]), abs(x.max()[1] - x.max()[0])) and (near(abs(s[0]), abs(x.std()[1] - x.std()[0]), .001) or near(abs(s[0]), abs(x.std(ddof=0)[1] - x.std(ddof=0)[0]), .001)), "<code>a.max() - b.max()</code> and <code>a.std(ddof=1) - b.std(ddof=1)</code>"` },
    { t: 'An answer', py: `assert len(answer) > 40, "What does the test say, and what doesn't it say?"` }
  ],
    hint: 'Inside: <code>r = rng.permutation(group)</code> and <code>stat(x[r == 1], x[r == 0])</code>.',
    solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(24)
# %%
def perm_test(x, group, stat, n=5000):
    x, group = np.asarray(x), np.asarray(group)
    seen = stat(x[group == 1], x[group == 0])
    fake = np.empty(n)
    for i in range(n):
        r = rng.permutation(group)
        fake[i] = stat(x[r == 1], x[r == 0])
    return seen, (abs(fake) >= abs(seen) - 1e-12).mean()

x, t = g["growth_cm"], g["talk"]
m = perm_test(x, t, lambda a, b: a.mean() - b.mean())
q = perm_test(x, t, lambda a, b: a.max() - b.max())
s = perm_test(x, t, lambda a, b: a.std(ddof=1) - b.std(ddof=1))
m, q, s
# %%
answer = "Differences like these also appear when I shuffle the plants, so this trial shows no effect of talking. With only 24 plants, a small effect could have been missed."`
  }
});
