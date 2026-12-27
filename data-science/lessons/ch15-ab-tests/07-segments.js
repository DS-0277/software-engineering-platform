window.LESSONS.push({
  id: 'segments',
  title: 'Who did it help?',
  summary: 'Planned and unplanned segments.',
  sections: [
    {
      heading: 'The question that always comes',
      html: `
<p>"On average +2%. But who did it help? The new customers? The young ones? On phones?" A good question with a trap. If you split the data into enough pieces, there will be a piece with a "significant" effect, even if nothing works at all.</p>
`
    },
    {
      heading: 'The right question is about the difference',
      html: `
<p>"Significant for women, not significant for men" doesn't mean that it works differently for women and men. One p is 0.04, the other 0.07, and the effects may be the same. You must test <b>the difference between the effects</b>: the interaction from Lesson 14.6.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'A planned question: computers and phones', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
v = pd.read_csv("data/ab_checkout.csv")
v["new"] = (v["group"] == "new").astype(int)
v["phone"] = (v["device"] == "phone").astype(int)
for name, part in v.groupby("device"):
    m = smf.ols("bought ~ new", part).fit(cov_type="HC1")
    print(f"{name:<9} {100 * m.params['new']:+.1f} points, p = {m.pvalues['new']:.3f}")
m = smf.ols("bought ~ new * phone", v).fit(cov_type="HC1")
print(f"difference between the effects: {100 * m.params['new:phone']:+.1f} points, p = {m.pvalues['new:phone']:.2f}")`, out: [{"k":"text","v":"computer  +1.7 points, p = 0.026\nphone     +1.5 points, p = 0.001\ndifference between the effects: -0.2 points, p = 0.80\n"}] }
      ]
    },
    {
      heading: 'Rules for slices',
      html: `
<ol><li><b>Planned</b>: two or three segments with a reason, written into the plan. Test them for a difference.</li><li><b>Unplanned</b>: everything else is an idea for the next test, and is called that in the report.</li><li><b>Only segments from before</b>: device, town, customer since. Never "those who clicked".</li><li><b>Pull small ones towards the middle</b> (Lesson 13.5), before you show a table with 40 towns.</li><li>Correct for the number of slices (Lesson 12.8).</li></ol>
`,
      tip: 'A nice test for a suspicious segment result: would you have believed it the other way round as well? "Only works for customers with an even customer number" shows how easy it is to find a story.'
    }
  ],
  exercises: [
    {
      id: 'segments-1',
      title: 'An honest segment table',
      instructions: `<p><code>s</code> holds the results of a test in 12 towns: <code>town</code>, <code>n_old</code>, <code>k_old</code>, <code>n_new</code>, <code>k_new</code>.</p>
<ol><li>Columns <code>diff</code> (difference in the rate), <code>se</code> and <code>p</code> (two-sided, normal distribution, z = diff/se).</li><li><code>naive</code>: the list of the towns with p < 0.05.</li><li><code>holm</code>: the list of the towns that are left after the Holm correction. (<code>multipletests(..., method="holm")</code>)</li><li><code>avg</code>: the common effect: the mean of <code>diff</code>, weighted by 1/se².</li><li><code>p_het</code>: do the towns differ at all? Q = Σ (diff − avg)² / se², compared with chi-square with 11 degrees of freedom.</li><li><code>sentence</code>: what do you tell the manager of the town with the highest value?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(3); _N = _r.integers(700, 3000, 12); s = _p.DataFrame({"town": ["Oakford", "Fernley", "Westbury", "Holm", "Saltmarsh", "Kiln", "Elmhurst", "Dell", "Northcote", "Riverton", "Ashby", "Brook"], "n_old": _N, "k_old": _r.binomial(_N, .11), "n_new": _N, "k_new": _r.binomial(_N, .124)})`,
      cells: [`import numpy as np, pandas as pd
from scipy import stats
from statsmodels.stats.multitest import multipletests
s.head(3)`, ``, `sentence = ""`],
      goals: [
      { t: 'Effect, error, p', py: `a_, b_ = s.k_old / s.n_old, s.k_new / s.n_new; e_ = (a_ * (1 - a_) / s.n_old + b_ * (1 - b_) / s.n_new) ** .5; assert near(s["diff"], b_ - a_) and near(s["se"], e_) and near(s["p"], 2 * stats.norm.sf(abs((b_ - a_) / e_))), "<code>2 * stats.norm.sf(abs(z))</code>"` },
      { t: 'Naive and corrected', py: `assert list(naive) == s.town[s["p"] < .05].tolist() and list(holm) == s.town[multipletests(s["p"], method="holm")[0]].tolist(), "<code>multipletests(p, method=\\"holm\\")[0]</code> is a mask."` },
      { t: 'The common effect', py: `w_ = 1 / s["se"] ** 2; assert near(avg, (w_ * s["diff"]).sum() / w_.sum()), "<code>np.average(s[\\"diff\\"], weights=1 / s[\\"se\\"]**2)</code>"` },
      { t: 'Do they differ?', py: `assert near(p_het, stats.chi2.sf((((s["diff"] - avg) / s["se"]) ** 2).sum(), 11)), "<code>stats.chi2.sf(Q, 11)</code>"` },
      { t: 'A sentence', py: `assert len(sentence) > 40, "Is there any evidence that this town is special?"` }
    ],
      hint: 'Look at <code>p_het</code>: if it isn\'t small, the towns may all have the same effect.',
      solution: `# %%
import numpy as np, pandas as pd
from scipy import stats
from statsmodels.stats.multitest import multipletests
# %%
a, b = s["k_old"] / s["n_old"], s["k_new"] / s["n_new"]
s["diff"] = b - a
s["se"] = np.sqrt(a * (1 - a) / s["n_old"] + b * (1 - b) / s["n_new"])
s["p"] = 2 * stats.norm.sf(abs(s["diff"] / s["se"]))
naive = s.loc[s["p"] < 0.05, "town"].tolist()
holm = s.loc[multipletests(s["p"], method="holm")[0], "town"].tolist()
avg = np.average(s["diff"], weights=1 / s["se"] ** 2)
Q = (((s["diff"] - avg) / s["se"]) ** 2).sum()
p_het = stats.chi2.sf(Q, 11)
print(naive, holm, avg, p_het)
s.round(3)
# %%
top = s.loc[s["diff"].idxmax(), "town"]
sentence = f"{top} has the highest value, but the differences between the towns are no larger than chance would make them (p = {p_het:.2f}). For {top} too I would expect about {100 * avg:+.1f} points."`
    },
    {
      id: 'segments-2',
      title: 'Only on Tuesdays',
      instructions: `<p>The test is flat. An analyst finds: on Tuesdays, customers over 50 who use a tablet bought 38% more with the new version (p = 0.01). What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Report that the test was successful.', why: 'It was flat.' },
      { text: 'Switch on the new version for this group.', why: 'Among a hundred combinations, one with p = 0.01 is normal.' },
      { text: 'Write it down as an idea, and test it on its own if there is a good reason for it.', why: 'Yes, with new data.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'The effect is significant for A (p = 0.03) and not for B (p = 0.09). Does it differ between A and B?', options: ['Yes, clearly', 'Unknown: you must test the difference between the effects', 'No, never', 'Only if A is larger'], answer: 1, explain: 'Two p-values on both sides of 0.05 say nothing about the difference.' },
    { q: 'Which segment may you use?', options: ['Visitors who clicked the new button', 'Visitors who had already bought before the test', 'Visitors who stayed longer than a minute during the test', 'Visitors who filled in the form'], answer: 1, explain: 'Only what was fixed before the test can\'t have been influenced by it.' },
    { q: '20 unplanned segments, no true effect. How many with p < 0.05 do you expect?', options: ['0', 'About 1', 'About 5', '20'], answer: 1, explain: '20 × 5% = 1.' }
  ],
  project:
  {
    id: 'segments-p',
    title: 'Plan for segments',
    instructions: `<p>How many visitors does an interaction need? Buying rate 10%, the effect is +2 points for new customers and 0 for returning ones (half of the visitors each).</p>
<ol><li>A function <code>run(n)</code>: simulate n visitors (group and customer type by lot), and return the two p-values from <code>bought ~ new * first</code>: for the main question (from <code>bought ~ new</code>) and for the interaction. Use a quick way: calculate with four means and their variances.</li></ol>
<p>   - Average effect: difference of the rates new − old over all; se = √(pq/n₁ + pq/n₀).    - Interaction: (effect for first = 1) − (effect for first = 0); se = √(sum of the four pq/n).</p>
<ol><li><code>P</code>: a DataFrame with the index n = 5,000, 20,000, 80,000 and the columns <code>average</code> and <code>interaction</code>: the power out of 300 simulations.</li><li>A chart with both curves.</li><li><code>factor</code>: by the formula: how many times more visitors does the interaction need than the average effect, if the true average is +1 and the true difference +2 points? (Variance of the interaction: 4 × that of the average. n is proportional to variance / effect².)</li><li><code>rule</code>: a sentence for the test plan.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(33)`, ``, `rule = ""`],
    goals: [
    { t: 'The function', py: `q = [run(4000) for _ in range(20)]; assert all(len(x) == 2 and 0 <= x[0] <= 1 and 0 <= x[1] <= 1 for x in q), "Return two p-values."` },
    { t: 'The power table', py: `assert list(P.index) == [5000, 20000, 80000] and P.loc[80000, "average"] > .97 and P.loc[80000, "interaction"] > .95 and P.loc[5000, "interaction"] < .4, "300 simulations for each n."` },
    { t: 'The factor', py: `assert near(factor, 1), "4 × (1/2)² = ?"` },
    { t: 'The chart and the rule', py: `assert any(len(a.lines) >= 2 for a in axes) and len(rule) > 40, "What if the difference between the groups is only half as large as the average effect?"` }
  ],
    hint: 'The factor is 4 · (average / difference)². With a difference of only +1 point it would already be 4, with half a point 16.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(33)
# %%
def pval(d, var):
    return 2 * stats.norm.sf(abs(d) / np.sqrt(var))

def run(n):
    new, first = rng.integers(0, 2, n), rng.integers(0, 2, n)
    y = rng.random(n) < 0.10 + 0.02 * new * first
    def m(mask):
        p = y[mask].mean()
        return p, p * (1 - p) / mask.sum()
    (a, va), (b, vb) = m(new == 1), m(new == 0)
    c = {(i, j): m((new == i) & (first == j)) for i in (0, 1) for j in (0, 1)}
    inter = (c[1, 1][0] - c[0, 1][0]) - (c[1, 0][0] - c[0, 0][0])
    return pval(a - b, va + vb), pval(inter, sum(v for _, v in c.values()))

N = [5000, 20000, 80000]
P = pd.DataFrame([(np.array([run(n) for _ in range(300)]) < 0.05).mean(axis=0) for n in N], index=N, columns=["average", "interaction"])
P.plot(marker="o", figsize=(6, 3), ylim=(0, 1), ylabel="power", xlabel="visitors")
factor = 4 * (1 / 2) ** 2
print(factor)
P
# %%
rule = "We only plan a segment comparison if the groups should differ by at least twice the average effect. If the difference is as large as the average effect, we would need four times as many visitors."`
  }
});
