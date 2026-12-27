window.LESSONS.push({
  id: 'assumptions-fail',
  title: 'When assumptions fail',
  summary: 'Rank tests, clustered data, and what really matters.',
  sections: [
    {
      heading: 'Which assumption is the important one?',
      html: `
<p>For the t-test, people worry a lot about whether the data is normal. In truth this order is right:</p>
<ol><li><b>Independent rows.</b> If this is broken, everything is wrong, no matter how large n is.</li><li><b>A fair comparison</b>: were the groups alike before?</li><li><b>Wild values</b> with small samples.</li><li><b>Normal distribution</b>: matters least, from n = 30 to 50 hardly at all.</li></ol>
`
    },
    {
      heading: 'Clustered data: the most expensive mistake',
      html: `
<p>12 school gardens, 6 water by hand and 6 with a hose. 384 plants were measured. So n = 384?</p>
<div class="ds-slot" data-i="0"></div>
<p>The watering was decided <b>per garden</b>. So the garden is the unit, and there are 12 of them. 32 plants in the same garden share the soil, the sun and the caretaker. The simplest cure is this: <b>one number per unit</b>, then a normal test. (A mixed model can do it more finely, Chapter 17.)</p>
`,
      examples: [
        { caption: 'The same data, two answers', kind: 'cell', lang: 'python', code: `import pandas as pd
from scipy import stats
g = pd.read_csv("data/school_gardens.csv")
hose, hand = [x["height_cm"] for _, x in g.groupby("watering")][::-1]
print(f"plants as rows:  n = {len(g)}, p = {stats.ttest_ind(hose, hand, equal_var=False).pvalue:.1e}")

m = g.groupby(["garden", "watering"])["height_cm"].mean().reset_index()
r = stats.ttest_ind(m.loc[m["watering"] == "by hose", "height_cm"], m.loc[m["watering"] == "by hand", "height_cm"], equal_var=False)
print(f"gardens as rows: n = {len(m)},  p = {r.pvalue:.2f}")`, out: [{"k":"text","v":"plants as rows:  n = 384, p = 1.6e-08\ngardens as rows: n = 12,  p = 0.21\n"}] }
      ]
    },
    {
      heading: 'Rank tests',
      html: `
<p>With small samples and wild values, the <b>Mann-Whitney test</b> helps. It replaces the values by their rank and asks: how often is a random value from A larger than one from B?</p>
<div class="ds-slot" data-i="0"></div>
<p>All values in B are at least as large as those in A, but the 190 blows up the scatter, and the t-test sees nothing. For pairs, there is the <b>Wilcoxon</b> test. Rank tests answer another question, though: not "how large is the difference of the means". For money, where the <b>total</b> counts, that is often the wrong question.</p>
`,
      examples: [
        { caption: 'One wild value', kind: 'cell', lang: 'python', code: `a, b = [12, 14, 15, 15, 16, 17], [17, 18, 19, 20, 22, 190]
print("t-test:      ", stats.ttest_ind(a, b, equal_var=False).pvalue.round(3))
u = stats.mannwhitneyu(a, b)
print("Mann-Whitney:", u.pvalue.round(3), "  P(b > a) =", round(1 - u.statistic / 36, 2))`, out: [{"k":"text","v":"t-test:       0.301\nMann-Whitney: 0.006   P(b > a) = 0.99\n"}] }
      ],
      tip: 'When in doubt, simulate: create data like yours <b>without</b> an effect, run your test 2,000 times, and count how often p < 0.05. If it is much more than 5%, the test isn\'t suitable.'
    }
  ],
  exercises: [
    {
      id: 'assumptions-fail-1',
      title: 'Is my test honest?',
      instructions: `<p>You want to test data with 5 measurements per plant, 10 plants per group, without any effect.</p>
<ol><li>A function <code>fake()</code> that returns two arrays with the shape (10, 5): each plant gets its own level <code>rng.normal(20, 3)</code>, each measurement additionally <code>rng.normal(0, 1)</code>.</li><li><code>alarm_rows</code>: the share of 2,000 simulations with p < 0.05, if all 50 values per group count as separate rows.</li><li><code>alarm_plants</code>: the same with the <b>mean per plant</b> (10 per group).</li><li><code>alarm_wild</code>: the false alarms of Welch's test with 10 against 10 values from <code>rng.lognormal(0, 1.2)</code>.</li><li><code>worst</code>: which one is dangerous: <code>"rows"</code>, <code>"plants"</code> or <code>"wild"</code>?</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
from scipy import stats
rng = np.random.default_rng(7)`, ``],
      goals: [
      { t: 'The fake data', py: `a, b = fake(); a = np.asarray(a); assert a.shape == (10, 5) and a.std(axis=1).mean() < 2 and a.mean(axis=1).std() > .8, "<code>rng.normal(20, 3, (10, 1)) + rng.normal(0, 1, (10, 5))</code>"` },
      { t: 'Each measurement as a row', py: `assert .3 < alarm_rows < .6, "<code>a.ravel()</code> makes 50 separate values out of it."` },
      { t: 'One value per plant', py: `assert .03 < alarm_plants < .07, "<code>a.mean(axis=1)</code>"` },
      { t: 'Crooked data', py: `assert .005 < alarm_wild < .06, "Welch with 10 against 10 log-normal values."` },
      { t: 'The worst one', py: `assert worst == "rows", "Where is the false alarm rate far above 5%?"` }
    ],
      done: 'Crooked data makes the test rather too careful. Clustered data makes it scream: more than every third time, "effect found", although there is none.',
      hint: '<code>np.mean([p_of_one_simulation() &lt; 0.05 for _ in range(2000)])</code>',
      solution: `# %%
import numpy as np
from scipy import stats
rng = np.random.default_rng(7)
# %%
def fake():
    def group():
        return rng.normal(20, 3, (10, 1)) + rng.normal(0, 1, (10, 5))
    return group(), group()

def welch(a, b):
    return stats.ttest_ind(a, b, equal_var=False).pvalue

rows, plants, wild = [], [], []
for _ in range(2000):
    a, b = fake()
    rows.append(welch(a.ravel(), b.ravel()) < 0.05)
    plants.append(welch(a.mean(axis=1), b.mean(axis=1)) < 0.05)
    wild.append(welch(rng.lognormal(0, 1.2, 10), rng.lognormal(0, 1.2, 10)) < 0.05)
alarm_rows, alarm_plants, alarm_wild = np.mean(rows), np.mean(plants), np.mean(wild)
worst = "rows"
alarm_rows, alarm_plants, alarm_wild`
    },
    {
      id: 'assumptions-fail-2',
      title: 'What is the independent unit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The person', 'The shop', 'The class', 'The single plant', 'The week'],
      items: [
      { text: 'Every customer rates ten products', bucket: 'The person', why: 'Ten answers from one head.' },
      { text: 'New signs in 5 of 10 shops, sales per day are measured', bucket: 'The shop', why: 'The signs were assigned to shops.' },
      { text: 'Two teaching methods in 8 classes with 25 pupils each', bucket: 'The class', why: 'One teacher for all 25.' },
      { text: 'Each pot gets its feed by lot, one measurement per pot', bucket: 'The single plant', why: 'One pot, one decision, one value.' },
      { text: 'Free delivery in random weeks', bucket: 'The week', why: 'The week was drawn by lot.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which violated assumption is the most dangerous?', options: ['The data isn\'t normal', 'The rows aren\'t independent', 'The groups aren\'t of the same size', 'The values have decimals'], answer: 1, explain: 'It can turn 5% false alarms into 40% and more.' },
    { q: '10 plants per group, 20 leaves measured on each. The treatment was given to the plant. How large is n per group?', options: ['200', '10', '20', '30'], answer: 1, explain: 'Use the mean per plant.' },
    { q: 'What does the Mann-Whitney test compare?', options: ['The means', 'The sums', 'Ranks: how often is a value from one group larger than one from the other', 'The variances'], answer: 2, explain: 'So it isn\'t bothered by wild values, but it also says nothing about totals.' }
  ],
  project:
  {
    id: 'assumptions-fail-p',
    title: 'The right unit',
    instructions: `<p>A partner tested new packaging: 6 of 12 vans carried the new one. <code>v</code> holds 1,800 parcels with <code>van</code>, <code>packaging</code>, <code>damage</code>.</p>
<ol><li><code>p_parcels</code>: Welch's test with the parcels as rows.</li><li><code>per_van</code>: a table with one row per van: <code>van</code>, <code>packaging</code>, mean <code>damage</code>.</li><li><code>p_vans</code>: Welch's test with the vans.</li><li><code>p_perm</code>: a permutation test on the 12 vans (5,000 shuffles, difference of the means).</li><li><code>effect</code>, <code>low</code>, <code>high</code>: the difference new − old and its 95% interval, from the vans.</li><li><code>note</code>: two sentences for the partner: what must they do differently next time?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1203); _lv = _r.normal(0, 1.6, 12); _t = _r.permutation(["new"]*6 + ["old"]*6)
v = _p.concat([_p.DataFrame({"van": i + 1, "packaging": _t[i], "damage": _n.clip(_r.normal(8 + _lv[i] - .5 * (_t[i] == "new"), 4, 150), 0, None).round(2)}) for i in range(12)], ignore_index=True)`,
    cells: [`import numpy as np, pandas as pd
from scipy import stats
rng = np.random.default_rng(12)
v.head(3)`, ``, `note = ""`],
    goals: [
    { t: 'The parcels as rows', py: `assert near(p_parcels, stats.ttest_ind(v[v.packaging == "new"].damage, v[v.packaging == "old"].damage, equal_var=False).pvalue, 1e-5), "All 1,800 rows."` },
    { t: 'One row per van', py: `k = v.groupby(["van", "packaging"]).damage.mean(); assert len(per_van) == 12 and near(np.sort(per_van["damage"]), np.sort(k)), "<code>v.groupby([\\"van\\", \\"packaging\\"], as_index=False)[\\"damage\\"].mean()</code>"` },
    { t: 'The test with 12 vans', py: `k = v.groupby(["van", "packaging"]).damage.mean().reset_index(); q = stats.ttest_ind(k[k.packaging == "new"].damage, k[k.packaging == "old"].damage, equal_var=False); assert near(p_vans, q.pvalue, 1e-4) and abs(p_perm - q.pvalue) < .15, "6 against 6 values, and the same by shuffling the labels of the vans."` },
    { t: 'The effect', py: `k = v.groupby(["van", "packaging"]).damage.mean().reset_index(); q = stats.ttest_ind(k[k.packaging == "new"].damage, k[k.packaging == "old"].damage, equal_var=False).confidence_interval(); assert near([low, high], [q.low, q.high], .01) and near(effect, (q.low + q.high) / 2, .01), "<code>.confidence_interval()</code>"` },
    { t: 'The note', py: `assert len(note) > 60, "More parcels don't help. What does?"` }
  ],
    hint: '<code>from scipy import stats</code>; for the shuffle use <code>rng.permutation(per_van["packaging"])</code>.',
    solution: `# %%
import numpy as np, pandas as pd
from scipy import stats
rng = np.random.default_rng(12)
# %%
def split(t):
    return t.loc[t["packaging"] == "new", "damage"], t.loc[t["packaging"] == "old", "damage"]

p_parcels = stats.ttest_ind(*split(v), equal_var=False).pvalue
per_van = v.groupby(["van", "packaging"], as_index=False)["damage"].mean()
new, old = split(per_van)
r = stats.ttest_ind(new, old, equal_var=False)
p_vans = r.pvalue
low, high = r.confidence_interval()
effect = new.mean() - old.mean()
x, is_new = per_van["damage"].values, (per_van["packaging"] == "new").values
fake = []
for _ in range(5000):
    s = rng.permutation(is_new)
    fake.append(x[s].mean() - x[~s].mean())
p_perm = (abs(np.array(fake)) >= abs(effect)).mean()
p_parcels, p_vans, p_perm, effect, low, high
# %%
note = "With 6 against 6 vans we can't tell the packaging from the drivers, although 1,800 parcels were measured. Next time, mix both kinds of packaging in every van, by lot for each parcel."`
  }
});
