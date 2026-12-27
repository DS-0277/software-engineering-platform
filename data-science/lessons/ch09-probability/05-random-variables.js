window.LESSONS.push({
  id: 'random-variables',
  title: 'Random variables',
  summary: 'Expected value, variance, and adding them up.',
  sections: [
    {
      heading: 'A number that chance decides',
      html: `
<p>A <b>random variable</b> is a number that isn't known before the throw: the prize in the lucky dip, the number of customers tomorrow, the height of a plant. Three things describe it:</p>
<ul><li>which values are possible, and how likely each one is</li><li>the <b>expected value</b>: the average in the long run</li><li>the <b>variance</b> and its root, the <b>standard deviation</b>: how far it usually lies from the average</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>A ticket costs $3. Players lose almost a dollar per ticket on average. Nobody ever wins exactly $2.05. The expected value isn't "what to expect", it is the average of very many tickets.</p>
`,
      examples: [
        { caption: 'The lucky dip at the spring fair', kind: 'cell', lang: 'python', code: `import numpy as np
prize = np.array([0, 2, 5, 40])            # value of the prize in $
p     = np.array([0.55, 0.30, 0.13, 0.02])
mean = (prize * p).sum()
var  = ((prize - mean) ** 2 * p).sum()
print(f"expected value \${mean:.2f}, standard deviation \${var ** 0.5:.2f}")`, out: [{"k":"text","v":"expected value $2.05, standard deviation $5.68\n"}] }
      ]
    },
    {
      heading: 'Adding up',
      html: `
<p><b>Expected values always add up</b>, whether independent or not. Two tickets: twice the expected value.</p>
<p><b>Variances only add up if the parts are independent.</b> And it is the variances that add up, not the standard deviations. For 100 tickets the variance is 100 times as large, the standard deviation only 10 times.</p>
<div class="ds-slot" data-i="0"></div>
<p>This <b>square root law</b> is behind everything that follows. The total grows by 100, the scatter only by 10. So the <i>average</i> of 100 values scatters only a tenth as much as a single value. This is why samples work.</p>
`,
      examples: [
        { caption: '100 tickets', kind: 'cell', lang: 'python', code: `one = np.random.default_rng(2).choice(prize, size=(20_000, 100), p=p)
total = one.sum(axis=1)
print("mean:", total.mean().round(1), " expected:", (100 * mean).round(1))
print("sd:  ", total.std().round(1), " expected:", (10 * var ** 0.5).round(1))`, out: [{"k":"text","v":"mean: 204.8  expected: 205.0\nsd:   57.1  expected: 56.8\n"}] }
      ]
    },
    {
      heading: 'If the parts belong together',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>In both cases one shop scatters by 20. But if rain hits all three at once, the total scatters more than the root law says. Spreading risk helps only against things that don't happen everywhere at the same time.</p>
`,
      examples: [
        { caption: 'Three shops, one weather', kind: 'cell', lang: 'python', code: `rng = np.random.default_rng(7)
w = rng.normal(0, 1, 50_000)
separate = [rng.normal(100, 20, 50_000) for _ in range(3)]
together = [100 + 16 * w + rng.normal(0, 12, 50_000) for _ in range(3)]
for name, s in [("independent", separate), ("same weather", together)]:
    t = sum(s)
    print(f"{name:<13} one shop: sd {s[0].std():.0f}   three shops: sd {t.std():.0f}")`, out: [{"k":"text","v":"independent   one shop: sd 20   three shops: sd 35\nsame weather  one shop: sd 20   three shops: sd 52\n"}] }
      ],
      tip: 'The average of a function isn\'t the function of the average. If the van needs 60 minutes on average, being on time isn\'t guaranteed by leaving 60 minutes before.'
    }
  ],
  exercises: [
    {
      id: 'random-variables-1',
      title: 'What does the guarantee cost?',
      instructions: `<p>Rosa promises: if a tree dies within a year, there is a new one. A tree costs $45 to replace. It dies with a probability of 0.08. In a year, 400 trees are sold.</p>
<ol><li><code>per_tree</code>: the expected cost per tree.</li><li><code>total_mean</code>: the expected cost for 400 trees.</li><li><code>total_sd</code>: the standard deviation of the total, if the trees are independent. (One tree: 45 × √(p(1−p)).)</li><li><code>sim</code>: 20,000 simulated years, each with its total cost.</li><li><code>budget</code>: the amount that is enough in 95% of the years.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
rng = np.random.default_rng(45)
n, p, cost = 400, 0.08, 45`, ``],
      goals: [
      { t: 'Per tree and in total', py: `assert near(per_tree, 3.6) and near(total_mean, 1440), "45 × 0.08, then times 400."` },
      { t: 'The standard deviation', py: `assert near(total_sd, 45 * (400 * .08 * .92) ** .5, .01), "Variances add up: √400 times that of a single tree."` },
      { t: '20,000 years', py: `assert len(sim) == 20000 and abs(np.mean(sim) - 1440) < 15 and abs(np.std(sim) - 244) < 12, "<code>(rng.random((20000, n)) < p).sum(axis=1) * cost</code>"` },
      { t: 'The budget', py: `assert near(budget, np.quantile(sim, .95), 50) and budget > 1700, "<code>np.quantile(sim, 0.95)</code>"` }
    ],
      done: 'If you put aside only the expected amount, the money runs out in nearly every second year. And in a dry summer all trees suffer at once. Then even this budget isn\'t enough.',
      hint: '<code>(rng.random((20_000, 400)) &lt; 0.08)</code> needs 8 million numbers, which is fine. <code>rng.binomial(n, p, 20_000)</code> does it in one go.',
      solution: `# %%
import numpy as np
rng = np.random.default_rng(45)
n, p, cost = 400, 0.08, 45
# %%
per_tree = p * cost
total_mean = n * per_tree
total_sd = cost * np.sqrt(n * p * (1 - p))
sim = rng.binomial(n, p, 20_000) * cost
budget = np.quantile(sim, 0.95)
per_tree, total_mean, total_sd, budget`
    },
    {
      id: 'random-variables-2',
      title: 'Ten shops or one?',
      instructions: `<p>A small insurer covers ten nurseries against hail. All stand in the same valley. What about the risk?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The expected damage gets smaller.', why: 'Expected values add up. They get neither smaller nor larger through spreading.' },
      { text: 'Ten times as many customers, so it is well spread.', why: 'Hail in the valley hits all ten.' },
      { text: 'Almost as if it were a single large one: they are hit together.', why: 'Yes. The root law needs independence.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'The expected value of a ticket is $2.05. What does this mean?', options: ['Most people win $2.05', 'Everybody wins at least $2.05', 'Over very many tickets, the average is $2.05', 'The most frequent prize is $2.05'], answer: 2, explain: 'Most people win nothing at all.' },
    { q: 'One part scatters with sd 10. How much does the sum of 25 independent parts scatter?', options: ['10', '50', '250', '2'], answer: 1, explain: '√25 × 10. The variances add up, not the standard deviations.' },
    { q: 'When do the variances of two quantities add up exactly?', options: ['Always', 'When they are uncorrelated, for example independent', 'When both have the same mean', 'Never'], answer: 1, explain: 'If they rise and fall together, the sum scatters more.' }
  ],
  project:
  {
    id: 'random-variables-p',
    title: 'How long does the round take?',
    instructions: `<p>Milo drives to three shops. Each part takes a different time. He wants to know when he has to leave in order to be back by noon in 9 out of 10 cases.</p>
<p><code>drive</code> (minutes): normal with mean 95 and sd 12. <code>unload</code>: for <b>each</b> shop an exponential time with mean 15. <code>jam</code>: on 20% of the days 25 minutes are added.</p>
<ol><li><code>total</code>: 50,000 simulated rounds.</li><li><code>mean_calc</code>: the expected value, calculated without the simulation.</li><li><code>leave_before</code>: how many minutes before noon does he have to leave in order to be on time in 90% of the cases?</li><li><code>on_time_mean</code>: in what share of the cases is he on time if he only plans the mean?</li><li>A histogram with both times as vertical lines and a legend.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(12)
n = 50_000`, ``],
    goals: [
    { t: 'Simulated rounds', py: `assert len(total) == 50000 and abs(total.mean() - 145) < 1 and 27 < total.std() < 33, "Drive + three times unloading + jam. Each shop needs its own random numbers."` },
    { t: 'The expected value by hand', py: `assert near(mean_calc, 145), "Expected values add up: 95 + 3 × 15 + 0.2 × 25."` },
    { t: 'On time in 90%', py: `assert near(leave_before, np.quantile(total, .9), .5), "<code>np.quantile(total, 0.9)</code>"` },
    { t: 'Only the mean', py: `assert near(on_time_mean, (total <= 145).mean(), .01), "<code>(total <= mean_calc).mean()</code>"` },
    { t: 'The histogram', py: `assert any(len(a.patches) >= 20 and len(a.lines) >= 2 and a.get_legend() for a in axes), "<code>ax.hist</code>, two <code>ax.axvline(..., label=...)</code>, <code>ax.legend()</code>"` }
  ],
    hint: '<code>rng.exponential(15, (n, 3)).sum(axis=1)</code> and <code>(rng.random(n) &lt; 0.2) * 25</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(12)
n = 50_000
# %%
total = rng.normal(95, 12, n) + rng.exponential(15, (n, 3)).sum(axis=1) + (rng.random(n) < 0.2) * 25
mean_calc = 95 + 3 * 15 + 0.2 * 25
leave_before = np.quantile(total, 0.9)
on_time_mean = (total <= mean_calc).mean()
fig, ax = plt.subplots(figsize=(6, 3))
ax.hist(total, bins=60)
ax.axvline(mean_calc, color="C1", label=f"mean: on time in {on_time_mean:.0%}")
ax.axvline(leave_before, color="C2", label="on time in 90%")
ax.legend(); ax.set_xlabel("minutes");`
  }
});
