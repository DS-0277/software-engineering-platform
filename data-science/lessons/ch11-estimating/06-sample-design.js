window.LESSONS.push({
  id: 'sample-design',
  title: 'Designing a sample',
  summary: 'Random, stratified and clustered samples, weights.',
  sections: [
    {
      heading: 'How do you choose?',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>How</th><th>Good for</th></tr><tr><td><b>Simple random</b></td><td>everybody has the same chance</td><td>when you have a complete list</td></tr><tr><td><b>Stratified</b></td><td>first divide into groups, then draw in each</td><td>groups differ a lot, or small groups must be represented</td></tr><tr><td><b>Cluster</b></td><td>draw whole groups (shops, schools, beds)</td><td>when travelling is expensive</td></tr><tr><td><b>Systematic</b></td><td>every 20th customer</td><td>at the till, without a list</td></tr><tr><td><b>Convenience</b></td><td>whoever happens to be there</td><td>almost nothing</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>Always 80 plants, but how different! With clusters, the 20 plants of one bed say nearly the same thing. The <b>design effect</b> says how much is lost: here it is as if you had measured only a handful of plants.</p>
`,
      examples: [
        { caption: 'Stratified is more exact, clusters are less so', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(16)
beds = np.repeat(np.arange(40), 100)                                     # 40 beds with 100 plants
h = 40 + rng.normal(0, 6, 40)[beds] + rng.normal(0, 4, 4000)             # beds differ strongly
P = pd.DataFrame({"bed": beds, "h": h})

simple  = [P["h"].sample(80, random_state=i).mean() for i in range(400)]
strat   = [P.groupby("bed")["h"].sample(2, random_state=i).mean() for i in range(400)]
cluster = [P.loc[P["bed"].isin(rng.choice(40, 4, replace=False)), "h"].sample(80, random_state=i).mean() for i in range(400)]
for n, x in [("simple", simple), ("2 of every bed", strat), ("20 of each of 4 beds", cluster)]:
    print(f"{n:<22} 80 plants, SE {np.std(x):.2f}")`, out: [{"k":"text","v":"simple                 80 plants, SE 0.82\n2 of every bed         80 plants, SE 0.45\n20 of each of 4 beds   80 plants, SE 2.93\n"}] }
      ]
    },
    {
      heading: 'Weights put it right',
      html: `
<p>In Rosa's survey, too many people over 55 took part. If their opinions differ, the average is off. A <b>weight</b> says how many people each answer stands for: share in the whole ÷ share in the sample.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Weighing the survey', kind: 'cell', lang: 'python', code: `s = pd.read_csv("data/survey.csv")
truth = pd.Series({"18-34": 0.35, "35-54": 0.35, "55+": 0.30})            # shares among all customers
sample = s["age_group"].value_counts(normalize=True)
s["w"] = s["age_group"].map(truth / sample)
print(pd.DataFrame({"all customers": truth, "in the survey": sample, "weight": truth / sample}).round(2))
print("unweighted:", s["wants_workshops"].mean().round(3), "  weighted:", np.average(s["wants_workshops"], weights=s["w"]).round(3))`, out: [{"k":"text","v":"       all customers  in the survey  weight\n18-34           0.35           0.14    2.50\n35-54           0.35           0.30    1.17\n55+             0.30           0.56    0.54\nunweighted: 0.334   weighted: 0.438\n"}] }
      ]
    },
    {
      heading: 'Weights can\'t do everything',
      html: `
<p>They only correct what you know: age, town, sex. If only enthusiastic garden lovers answer <b>within</b> each age group, nobody sees it. Those who don't answer (<b>non-response</b>) are often the most interesting.</p>
`,
      tip: 'Better a small sample with a good selection and lots of follow-up calls than a huge one with whoever feels like it.'
    }
  ],
  exercises: [
    {
      id: 'sample-design-1',
      title: 'Weigh it yourself',
      instructions: `<p>You ask how many times a month people visit (<code>visits_a_month</code>).</p>
<ol><li><code>by_age</code>: the mean per age group (Series).</li><li><code>plain</code>: the simple mean of all answers.</li><li><code>weights</code>: one weight per row (Series), with the shares <code>truth</code>.</li><li><code>weighted</code>: the weighted mean.</li><li><code>other_way</code>: the sum of <code>by_age × truth</code>. What do you notice?</li><li><code>n_eff</code>: the effective sample size.</li></ol>`,
      kind: 'nb',
      data: ['survey'],
      cells: [`import numpy as np, pandas as pd
s = pd.read_csv("data/survey.csv")
truth = pd.Series({"18-34": 0.35, "35-54": 0.35, "55+": 0.30})`, ``],
      goals: [
      { t: 'Mean per group, and of all', py: `assert near(by_age.sort_index(), s.groupby("age_group").visits_a_month.mean()) and near(plain, s.visits_a_month.mean()), "<code>groupby(\\"age_group\\")[\\"visits_a_month\\"].mean()</code>"` },
      { t: 'The weights', py: `k = s.age_group.map(truth / s.age_group.value_counts(normalize=True)); assert near(np.asarray(weights) / np.mean(weights), k / k.mean()), "Share in the whole ÷ share in the survey, with <code>map</code>."` },
      { t: 'Weighted, in two ways', py: `k = (s.groupby("age_group").visits_a_month.mean() * truth).sum(); assert near(weighted, k) and near(other_way, k), "<code>np.average(..., weights=weights)</code> and <code>(by_age * truth).sum()</code>. Both must be equal."` },
      { t: 'The effective size', py: `k = s.age_group.map(truth / s.age_group.value_counts(normalize=True)); assert near(n_eff, k.sum() ** 2 / (k ** 2).sum(), .1), "(Σw)² / Σw²"` }
    ],
      done: 'Weighing is nothing but this: mean per group, then mixed in the right proportions.',
      hint: 'pandas matches the age groups by their labels, so <code>by_age * truth</code> fits together on its own.',
      solution: `# %%
import numpy as np, pandas as pd
s = pd.read_csv("data/survey.csv")
truth = pd.Series({"18-34": 0.35, "35-54": 0.35, "55+": 0.30})
# %%
by_age = s.groupby("age_group")["visits_a_month"].mean()
plain = s["visits_a_month"].mean()
weights = s["age_group"].map(truth / s["age_group"].value_counts(normalize=True))
weighted = np.average(s["visits_a_month"], weights=weights)
other_way = (by_age * truth).sum()
n_eff = weights.sum() ** 2 / (weights ** 2).sum()
plain, weighted, other_way, n_eff`
    },
    {
      id: 'sample-design-2',
      title: 'Which design?',
      instructions: `<p>Juno wants to compare the soil in 60 gardens, spread over the whole country. Per garden she can take as many samples as she likes, but every trip costs a day. She has 12 days. What do you advise?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '12 gardens chosen by lot, perhaps from each region, with about 5 samples each.', why: 'Yes. The number of gardens limits you, so choose them well, and don\'t waste time in one of them.' },
      { text: 'The 12 nearest gardens.', why: 'They have the same climate and the same soil. That is convenience, not a sample.' },
      { text: '12 gardens, 50 samples each: 600 measurements!', why: 'After a few samples, a garden has told you nearly everything about itself.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When is a stratified sample more exact than a simple one?', options: ['Always equally exact', 'When the groups differ clearly from each other', 'When all groups are alike', 'When there is only one group'], answer: 1, explain: 'Then no group can be over- or under-represented by chance.' },
    { q: 'What does a weight of 2.5 mean?', options: ['The person was asked 2.5 times', 'This answer stands for more people than its share in the sample', 'The answer is 2.5 times as true', 'It is a mistake'], answer: 1, explain: 'Its group is under-represented by this factor.' },
    { q: 'What can\'t weights repair?', options: ['Too many older people in the sample', 'Too few people from one town', 'Differences that weren\'t recorded, such as enthusiasm', 'Different sizes of the groups'], answer: 2, explain: 'You can only correct what you know.' }
  ],
  project:
  {
    id: 'sample-design-p',
    title: 'Plan the next survey',
    instructions: `<p>You may ask 600 customers. You know from the past: the three groups have the shares <code>W</code>, and the answers scatter within them by <code>S</code>.</p>
<ol><li><code>prop</code>: how many per group if you divide <b>proportionally</b> (600 × W)?</li><li><code>equal</code>: 200 for each group.</li><li><code>best</code>: the optimum (<b>Neyman</b>): proportional to W × S, 600 in total.</li><li>A function <code>se(n)</code>: the standard error of the weighted mean: √(Σ W² · S² / n).</li><li><code>table</code>: a Series with the standard errors of the three plans, with the index <code>"prop"</code>, <code>"equal"</code>, <code>"best"</code>.</li><li><code>small_se</code>: the standard error of group C <b>alone</b> in the plans <code>prop</code> and <code>equal</code>, as a pair. <code>choice</code>: a sentence: which plan if Rosa also wants to know something about group C?</li></ol>`,
    kind: 'nb',
    setup: `import pandas as _p
W = _p.Series({"A": .60, "B": .35, "C": .05}); S = _p.Series({"A": 8.0, "B": 20.0, "C": 45.0})`,
    cells: [`import numpy as np, pandas as pd
pd.DataFrame({"share": W, "sd": S})`, ``, `choice = ""`],
    goals: [
    { t: 'Three plans', py: `b = W * S / (W * S).sum() * 600; assert near(prop, 600 * W) and near(equal, [200] * 3) and near(best, b, 1.01), "<code>W * S / (W * S).sum() * 600</code>"` },
    { t: 'The function', py: `assert near(se(pd.Series({"A": 100, "B": 100, "C": 100})), ((W ** 2 * S ** 2 / 100).sum()) ** .5), "<code>np.sqrt((W ** 2 * S ** 2 / n).sum())</code>"` },
    { t: 'The comparison', py: `f = lambda n: ((W ** 2 * S ** 2 / n).sum()) ** .5; assert near(table[["prop", "equal", "best"]], [f(600 * W), f(pd.Series([200] * 3, index=W.index)), f(W * S / (W * S).sum() * 600)], .01) and table.idxmin() == "best", "Call <code>se</code> for each plan."` },
    { t: 'Group C alone', py: `assert near(small_se, [45 / 30 ** .5, 45 / 200 ** .5], .02), "S / √n for group C: once with 30 people, once with 200."` },
    { t: 'A choice', py: `assert len(choice) > 40, "What does each plan cost you?"` }
  ],
    hint: '<code>equal = pd.Series(200, index=W.index)</code>',
    solution: `# %%
import numpy as np, pandas as pd
prop = 600 * W
equal = pd.Series(200, index=W.index)
best = 600 * W * S / (W * S).sum()

def se(n):
    return np.sqrt((W ** 2 * S ** 2 / n).sum())

table = pd.Series({"prop": se(prop), "equal": se(equal), "best": se(best)})
small_se = (S["C"] / np.sqrt(prop["C"]), S["C"] / np.sqrt(equal["C"]))
print(best.round())
table.round(3)
# %%
choice = "The best plan gives the most exact overall mean. If Rosa wants to know something about the small group C as well, I would ask about 150 of them and weight the overall result."`
  }
});
