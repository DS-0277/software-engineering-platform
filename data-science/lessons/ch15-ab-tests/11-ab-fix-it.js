window.LESSONS.push({
  id: 'ab-fix-it',
  title: 'Fix-it set: five tests that went wrong',
  summary: 'Five tests that reached the wrong decision.',
  sections: [
    {
      heading: 'The checklist for every test',
      html: `
<ol><li>Does the split match (p > 0.001)?</li><li>Are there duplicates, robots, staff?</li><li>Is the unit in the analysis the one that was assigned?</li><li>How many looks, how many segments?</li><li>Is the metric counted for <b>all</b> those assigned?</li><li>Is it practically important, and would it last?</li></ol>
`,
      tip: 'In each ticket the code runs without an error message. The mistake is in the thinking.'
    }
  ],
  exercises: [
    {
      id: 'ab-fix-it-1',
      title: 'Ticket 1: the banner that won',
      instructions: `<p>"The new banner wins: 8.36% against 7.78%, p = 0.002." Only the check of the split was forgotten.</p>
<p>Correct <code>verdict</code> to <code>"stop"</code> if the split is broken (p < 0.001). And calculate <code>fair</code>: the effect only for devices whose own split is in order (p > 0.001), as the difference of the rates over these devices.</p>`,
      kind: 'nb',
      data: ['ab_banner'],
      cells: [`import pandas as pd
from scipy import stats
a = pd.read_csv("data/ab_banner.csv")`, `r = a.groupby("group")["bought"].mean()
verdict = "ship"
fair = r["new"] - r["old"]
verdict, fair`],
      goals: [
      { t: 'Stop', py: `assert verdict == "stop" and "chisquare" in src, "<code>stats.chisquare(a[\\"group\\"].value_counts()).pvalue</code>"` },
      { t: 'Only sound devices', py: `k = pd.crosstab(a.device, a.group); g_ = [d for d in k.index if stats.chisquare(k.loc[d]).pvalue > .001]; q = a[a.device.isin(g_)].groupby("group").bought.mean(); assert near(fair, q["new"] - q["old"], 1e-6), "Check the split for each device, and keep only the sound ones."` }
    ],
      done: 'The advantage doesn\'t disappear completely: on computers something remains. That is a reason for a new, repaired test, not for the old verdict.',
      hint: '<code>k = pd.crosstab(a["device"], a["group"])</code>',
      solution: `# %%
import pandas as pd
from scipy import stats
a = pd.read_csv("data/ab_banner.csv")
# %%
verdict = "ship" if stats.chisquare(a["group"].value_counts()).pvalue > 0.001 else "stop"
k = pd.crosstab(a["device"], a["group"])
good = [d for d in k.index if stats.chisquare(k.loc[d]).pvalue > 0.001]
r = a[a["device"].isin(good)].groupby("group")["bought"].mean()
fair = r["new"] - r["old"]
verdict, good, fair`
    },
    {
      id: 'ab-fix-it-2',
      title: 'Ticket 2: bigger baskets',
      instructions: `<p>"The new page raises the basket by 9%!" The calculation only includes people who bought. Repair <code>lift</code>: the relative change in spend per <b>assigned visitor</b>, and <code>p</code> (Welch).</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1612); _m = 12000; d = _p.DataFrame({"group": _r.permutation(["new", "old"] * (_m // 2))}); _z = _r.lognormal(3.3, .6, _m); _th = _n.where(d.group == "new", 20, 0); d["spend"] = _n.where((_r.random(_m) < .14) & ((_z > _th) | (_r.random(_m) < .25)), _z, 0).round(2)`,
      cells: [`import pandas as pd
from scipy import stats
d.head(3)`, `buyers = d[d["spend"] > 0]
m = buyers.groupby("group")["spend"].mean()
lift = m["new"] / m["old"] - 1
p = stats.ttest_ind(buyers.loc[buyers["group"] == "new", "spend"], buyers.loc[buyers["group"] == "old", "spend"], equal_var=False).pvalue
lift, p`],
      goals: [
      { t: 'Everyone counts', py: `m = d.groupby("group").spend.mean(); assert near(lift, m["new"] / m["old"] - 1, 1e-6), "Take <code>d</code>, with all the zeros."` },
      { t: 'And the test as well', py: `assert near(p, stats.ttest_ind(d[d.group == "new"].spend, d[d.group == "old"].spend, equal_var=False).pvalue, 1e-6), "Welch with all visitors."` }
    ],
      done: 'The new page put off people with small orders. Whoever is left has a larger basket, but altogether we take in less.',
      hint: 'Compare the number of buyers in both groups as well.',
      solution: `# %%
import pandas as pd
from scipy import stats
# %%
m = d.groupby("group")["spend"].mean()
lift = m["new"] / m["old"] - 1
p = stats.ttest_ind(d.loc[d["group"] == "new", "spend"], d.loc[d["group"] == "old", "spend"], equal_var=False).pvalue
print(d[d["spend"] > 0].groupby("group").size())
lift, p`
    },
    {
      id: 'ab-fix-it-3',
      title: 'Ticket 3: victory on day 5',
      instructions: `<p>"On day 5 we had p < 0.05 and stopped." The plan said: 5 looks (days 4, 8, 12, 16, 20) with the limits by O'Brien-Fleming.</p>
<p><code>z</code> holds the z value after each of the 20 days. Repair the code: <code>stop_day</code> is the first <b>planned</b> day on which |z| is over its limit 2.04 · √(5/k), or <code>None</code>. And <code>decision</code>: <code>"ship"</code> or <code>"no effect shown"</code>.</p>`,
      kind: 'nb',
      setup: `import numpy as _n
z = _n.array([.4, 1.1, 1.5, 1.8, 2.1, 1.9, 1.6, 1.7, 1.3, 1.1, 1.2, .9, 1.0, .8, 1.1, 1.3, 1.0, .9, 1.2, 1.1])`,
      cells: [`import numpy as np
z`, `stop_day = int(np.argmax(np.abs(z) > 1.96)) + 1
decision = "ship"
stop_day, decision`],
      goals: [
      { t: 'The planned looks', py: `assert stop_day is None and "2.04" in src, "Only look at days 4, 8, 12, 16 and 20."` },
      { t: 'The decision', py: `assert decision == "no effect shown", "At the end, z = 1.1."` }
    ],
      hint: '<code>for k, day in enumerate([4, 8, 12, 16, 20], 1): ...</code>',
      solution: `# %%
import numpy as np
# %%
stop_day = None
for k, day in enumerate([4, 8, 12, 16, 20], 1):
    if stop_day is None and abs(z[day - 1]) > 2.04 * np.sqrt(5 / k):
        stop_day = day
decision = "no effect shown" if stop_day is None else "ship"
stop_day, decision`
    },
    {
      id: 'ab-fix-it-4',
      title: 'Ticket 4: clicks and clicks',
      instructions: `<p>"Clicks per page view rose, p = 0.0001, n = 60,000 page views." But visitors were assigned, and some of them look at hundreds of pages.</p>
<p>Repair <code>p</code>: with the delta method per visitor (surplus x − R·y; difference of the two ratios; normal distribution).</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1615); _k = 3000; d = _p.DataFrame({"visitor": range(_k), "group": _r.permutation(["new", "old"] * (_k // 2)), "pages": 1 + _r.negative_binomial(.5, .026, _k)}); d["clicks"] = _r.binomial(d.pages, _r.beta(1, 9, _k))
if (d[d.group == "new"].clicks.sum() / d[d.group == "new"].pages.sum()) < (d[d.group == "old"].clicks.sum() / d[d.group == "old"].pages.sum()): d["group"] = d["group"].map({"new": "old", "old": "new"})`,
      cells: [`import numpy as np, pandas as pd
from scipy import stats
d.head(3)`, `s = d.groupby("group")[["clicks", "pages"]].sum()
r = s["clicks"] / s["pages"]
se = np.sqrt((r * (1 - r) / s["pages"]).sum())
p = 2 * stats.norm.sf(abs(r["new"] - r["old"]) / se)
r, p`],
      goals: [
      { t: 'Per visitor', py: `def _q(g): x = d[d.group == g]; R_ = x.clicks.sum() / x.pages.sum(); return R_, (x.clicks - R_ * x.pages).std() / (x.pages.mean() * len(x) ** .5)
(a_, b_), (c_, e_) = _q("new"), _q("old"); assert near(p, 2 * stats.norm.sf(abs(a_ - c_) / (b_ ** 2 + e_ ** 2) ** .5), 1e-4), "For each group: <code>(x - R * y).std() / (y.mean() * np.sqrt(n))</code>"` }
    ],
      hint: 'Write a function that returns R and se for one group.',
      solution: `# %%
import numpy as np, pandas as pd
from scipy import stats
# %%
def ratio(g):
    x = d[d["group"] == g]
    R = x["clicks"].sum() / x["pages"].sum()
    return R, (x["clicks"] - R * x["pages"]).std() / (x["pages"].mean() * np.sqrt(len(x)))

(a, sa), (b, sb) = ratio("new"), ratio("old")
p = 2 * stats.norm.sf(abs(a - b) / np.hypot(sa, sb))
a, b, p`
    }
  ],
  quiz: [
    { q: 'You receive a finished test report. What do you check first?', options: ['The p-value', 'Whether the split of the visitors matches the plan', 'The chart', 'The length of the report'], answer: 1, explain: 'If it doesn\'t match, everything after it is worthless.' },
    { q: '"The mean basket of the buyers rose." What do you ask for?', options: ['The median basket', 'The spend per assigned visitor', 'The largest order', 'The number of products'], answer: 1, explain: 'The version itself decides who becomes a buyer.' },
    { q: 'A flat test, but one of 20 towns has p = 0.02. What is the best answer?', options: ['Introduce it in this town', 'Remove the town', 'It is what chance produces. At most an idea for a new test', 'Repeat until all the towns have p < 0.05'], answer: 2, explain: '20 × 5% = 1 false alarm.' }
  ],
  project:
  {
    id: 'ab-fix-it-p',
    title: 'Ticket 5: it only works in Holm',
    instructions: `<p>"The test was flat, but in Holm the new version brings a lot (p < 0.05). We introduce it there." 20 towns were looked at.</p>
<ol><li><code>holm</code>: the list of the towns that are left after the Holm correction (it may be empty).</li><li><code>overall</code>: the difference in the rate over all towns together, with <code>low</code> and <code>high</code> (95%).</li><li><code>pulled</code>: for each town, the effect pulled towards the common value: weight = τ² / (τ² + se²), with τ = 0.01 (one point). A Series with the town as the index.</li><li><code>holm_now</code>: the pulled value for the town of Holm.</li><li><code>answer</code>: a sentence to the author.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1616); _N = _r.integers(500, 2200, 20); s = _p.DataFrame({"town": ["Oakford", "Fernley", "Westbury", "Holm", "Saltmarsh", "Kiln", "Elmhurst", "Dell", "Northcote", "Riverton", "Ashby", "Brook", "Pine Hill", "Hillside", "Kingsmoor", "Lowfield", "Marsh End", "Stonegate", "Thornby", "Eastvale"], "n_old": _N, "k_old": _r.binomial(_N, .1), "n_new": _N, "k_new": _r.binomial(_N, .102)}); s.loc[3, ["n_old", "k_old", "n_new", "k_new"]] = [620, 52, 620, 76]`,
    cells: [`import numpy as np, pandas as pd
from scipy import stats
from statsmodels.stats.multitest import multipletests
a, b = s["k_old"] / s["n_old"], s["k_new"] / s["n_new"]
s["diff"] = b - a
s["se"] = np.sqrt(a * (1 - a) / s["n_old"] + b * (1 - b) / s["n_new"])
s["p"] = 2 * stats.norm.sf(abs(s["diff"] / s["se"]))
s[s["p"] < 0.05].round(3)`, ``, `answer = ""`],
    goals: [
    { t: 'After the correction', py: `assert list(holm) == s.town[multipletests(s["p"], method="holm")[0]].tolist(), "<code>multipletests(s[\\"p\\"], method=\\"holm\\")[0]</code>"` },
    { t: 'All together', py: `t_ = s[["n_old", "k_old", "n_new", "k_new"]].sum(); a_, b_ = t_.k_old / t_.n_old, t_.k_new / t_.n_new; e_ = (a_ * (1 - a_) / t_.n_old + b_ * (1 - b_) / t_.n_new) ** .5; assert near([overall, low, high], [b_ - a_, b_ - a_ - 1.96 * e_, b_ - a_ + 1.96 * e_], 1e-5), "Add up all the towns first."` },
    { t: 'Pulled', py: `w_ = 1e-4 / (1e-4 + s["se"] ** 2); k = overall + w_ * (s["diff"] - overall); assert near(np.asarray(pulled), k) and near(holm_now, k[3]), "overall + weight · (diff − overall)"` },
    { t: 'The answer', py: `assert len(answer) > 60, "What do you expect in Holm if you introduce it?"` }
  ],
    hint: '<code>w = 0.01**2 / (0.01**2 + s["se"]**2)</code>',
    solution: `# %%
import numpy as np, pandas as pd
from scipy import stats
from statsmodels.stats.multitest import multipletests
a, b = s["k_old"] / s["n_old"], s["k_new"] / s["n_new"]
s["diff"] = b - a
s["se"] = np.sqrt(a * (1 - a) / s["n_old"] + b * (1 - b) / s["n_new"])
s["p"] = 2 * stats.norm.sf(abs(s["diff"] / s["se"]))
# %%
holm = s.loc[multipletests(s["p"], method="holm")[0], "town"].tolist()
t = s[["n_old", "k_old", "n_new", "k_new"]].sum()
x, y = t["k_old"] / t["n_old"], t["k_new"] / t["n_new"]
overall = y - x
half = 1.96 * np.sqrt(x * (1 - x) / t["n_old"] + y * (1 - y) / t["n_new"])
low, high = overall - half, overall + half
w = 0.01 ** 2 / (0.01 ** 2 + s["se"] ** 2)
pulled = pd.Series((overall + w * (s["diff"] - overall)).to_numpy(), index=s["town"])
holm_now = pulled["Holm"]
holm, overall, low, high, holm_now, s.loc[3, "diff"]
# %%
answer = f"Among 20 towns, one with p < 0.05 is to be expected. After the correction nothing is left. For Holm I would expect about {100 * holm_now:+.1f} points instead of {100 * s.loc[3, 'diff']:+.1f}. If you have a good reason why Holm is different, let us test it there again."`
  }
});
