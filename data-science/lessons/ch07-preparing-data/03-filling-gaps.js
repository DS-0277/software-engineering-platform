window.LESSONS.push({
  id: 'filling-gaps',
  title: 'Filling gaps honestly',
  summary: 'Simple fills, model fills, several fills, and adding a flag.',
  sections: [
    {
      heading: 'Four ways to deal with a gap',
      html: `
<p><b>Leave out the row.</b> Simple and often right, if few rows are concerned and the gaps are at random. Many models do it without telling you.</p>
<p><b>Fill with one number</b>, such as the median. Quick, but it makes the data calmer than it is: the spread gets smaller, and relations get weaker.</p>
<p><b>Fill with a model.</b> Estimate the missing value from the other columns. Much better, as long as you don't pretend that the estimate is a measurement.</p>
<p><b>Fill several times.</b> Make five or twenty completed tables, each with other, plausible values. Analyse each one, and put the results together. Then the uncertainty stays honest.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'What one number does to the spread', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(5)
d = pd.DataFrame({"sun": rng.uniform(3, 10, 400)})
d["kg"] = 1.8 + 0.5 * d["sun"] + rng.normal(0, 0.8, 400)
full = d["kg"].copy()
d.loc[rng.random(400) < np.where(d["sun"] < 6, 0.55, 0.1), "kg"] = np.nan      # rather the shady ones are missing

filled = d["kg"].fillna(d["kg"].median())
print(f"truth:  mean {full.mean():.2f}, spread {full.std():.2f}, correlation with sun {full.corr(d['sun']):.2f}")
print(f"median: mean {filled.mean():.2f}, spread {filled.std():.2f}, correlation with sun {filled.corr(d['sun']):.2f}")`, out: [{"k":"text","v":"truth:  mean 5.03, spread 1.28, correlation with sun 0.77\nmedian: mean 5.30, spread 1.07, correlation with sun 0.61\n"}] }
      ]
    },
    {
      heading: 'A model that uses the other columns',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>The mean is right again. But the correlation is now <b>too high</b>, because all estimates lie exactly on the line. Real plants scatter around it. The cure is to add a chance error to each estimate, and to do this several times:</p>
<div class="ds-slot" data-i="1"></div>
`,
      examples: [
        { caption: 'Estimate the yield from the sun', kind: 'cell', lang: 'python', code: `from sklearn.experimental import enable_iterative_imputer      # must be imported first
from sklearn.impute import IterativeImputer

one = pd.DataFrame(IterativeImputer(random_state=0).fit_transform(d[["sun", "kg"]]), columns=["sun", "kg"])
print(f"model:  mean {one['kg'].mean():.2f}, spread {one['kg'].std():.2f}, correlation {one['kg'].corr(one['sun']):.2f}")`, out: [{"k":"text","v":"model:  mean 5.01, spread 1.21, correlation 0.82\n"}] },
        { caption: 'Ten filled tables, one result', kind: 'cell', lang: 'python', code: `means = []
for k in range(10):
    t = IterativeImputer(random_state=k, sample_posterior=True).fit_transform(d[["sun", "kg"]])
    means.append(t[:, 1].mean())
print(f"mean {np.mean(means):.2f}, and between the tables it varies by {np.std(means, ddof=1):.3f}")`, out: [{"k":"text","v":"mean 5.02, and between the tables it varies by 0.017\n"}] }
      ]
    },
    {
      heading: 'The flag',
      html: `
<p>Whatever you do: keep in a column of its own that something was filled in.</p>
<div class="ds-slot" data-i="0"></div>
<p>This helps people who check your work. And it often helps a model: that somebody left the phone number empty can say more than the number itself.</p>
`,
      examples: [
        { caption: 'One column more, and nobody is fooled', kind: 'cell', lang: 'python', code: `d["kg_missing"] = d["kg"].isna()
d["kg_filled"] = d["kg"].fillna(d["kg"].median())
d.groupby("kg_missing").head(2).round(2)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>sun</th><th>kg</th><th>kg_missing</th><th>kg_filled</th></tr></thead><tbody><tr><th>0</th><td>8.64</td><td>6.76</td><td>False</td><td>6.76</td></tr><tr><th>1</th><td>8.66</td><td>5.32</td><td>False</td><td>5.32</td></tr><tr><th>4</th><td>3.38</td><td>NaN</td><td>True</td><td>5.37</td></tr><tr><th>5</th><td>5.68</td><td>NaN</td><td>True</td><td>5.37</td></tr></tbody></table><small>4 rows × 4 columns</small>"}] }
      ],
      tip: 'For counting and adding up, better don\'t fill at all. "We have no report from Station Road" is a clearer sentence than an estimated number.'
    }
  ],
  exercises: [
    {
      id: 'filling-gaps-1',
      title: 'Fill, but leave a trace',
      instructions: `<p><code>p</code> is a table of products with gaps in <code>kg</code> (weight).</p>
<ol><li><code>kg_missing</code>: <code>True</code> where the weight was missing. Do this <b>first</b>.</li><li><code>kg_group</code>: the gaps filled with the median of the same <code>category</code>.</li><li><code>kg_all</code>: the gaps filled with the median of <b>all</b> products.</li><li><code>worse</code>: the category in which the two ways of filling differ the most.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(19); _c = _r.choice(["Pots", "Seeds", "Plants", "Tools"], 160); _m = _p.Series(_c).map({"Pots": 3.2, "Seeds": .05, "Plants": 1.1, "Tools": .7}).values
p = _p.DataFrame({"category": _c, "kg": (_m*_r.lognormal(0, .3, 160)).round(3)}); p.loc[_r.random(160) < .25, "kg"] = _n.nan`,
      cells: [`import pandas as pd
p.groupby("category")["kg"].agg(["median", "count", "size"])`, ``],
      goals: [
      { t: 'The flag', py: `assert p["kg_missing"].sum() == p["kg"].isna().sum() and p["kg"].isna().sum() > 20, "Set the flag before you fill, and don't write into <code>kg</code> itself."` },
      { t: 'Filled with the median of the category', py: `assert near(p["kg_group"], p["kg"].fillna(p.groupby("category")["kg"].transform("median"))), "<code>p[\\"kg\\"].fillna(p.groupby(\\"category\\")[\\"kg\\"].transform(\\"median\\"))</code>"` },
      { t: 'Filled with one number', py: `assert near(p["kg_all"], p["kg"].fillna(p["kg"].median())), "<code>p[\\"kg\\"].fillna(p[\\"kg\\"].median())</code>"` },
      { t: 'Where it makes the largest difference', py: `assert worse == "Pots", "Compare the median of each category with the median of all."` }
    ],
      hint: '<code>(p["kg_group"] - p["kg_all"]).abs().groupby(p["category"]).max()</code>',
      solution: `# %%
import pandas as pd
p["kg_missing"] = p["kg"].isna()
p["kg_group"] = p["kg"].fillna(p.groupby("category")["kg"].transform("median"))
p["kg_all"] = p["kg"].fillna(p["kg"].median())
worse = (p["kg_group"] - p["kg_all"]).abs().groupby(p["category"]).max().idxmax()
worse`
    },
    {
      id: 'filling-gaps-2',
      title: 'Before or after splitting?',
      instructions: `<p>You want to build a model and test it on new data. When do you work out the median for the gaps?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Split first, work out the median from the training part, and use it for both.', why: 'Right. Chapter 19 shows a pipeline that does this for you.' },
      { text: 'Each part with its own median.', why: 'In real use, a single new customer has no median of their own.' },
      { text: 'From all the data, then split.', why: 'Then the test data has already had a say. The result looks a little better than it is.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does filling with the mean do to the spread?', options: ['It gets larger', 'It gets smaller', 'It stays the same', 'It becomes zero'], answer: 1, explain: 'Many values now lie exactly in the middle. The data looks calmer than it is.' },
    { q: 'Why fill in several times instead of once?', options: ['To save time', 'To get rid of the gaps', 'So that the uncertainty of the estimates remains visible in the result', 'Because one fill is always wrong'], answer: 2, explain: 'If the ten results differ a lot, you know little about the gaps.' },
    { q: 'What do you do before you fill?', options: ['Mark in a column of its own where the gaps were', 'Sort the table', 'Delete the column', 'Round'], answer: 0, explain: 'Afterwards nobody can tell the difference any more.' }
  ],
  project:
  {
    id: 'filling-gaps-p',
    title: 'Which fill can be defended?',
    instructions: `<p>In <code>harvest_raw</code>, weights are missing, rather those of small harvests. This time you know what the scales would have shown: it is in <code>truth</code>.</p>
<p>Compare four ways by the mean weight. Leave out the two impossible weights above 20 kg first (Lesson 7.4 shows how).</p>
<ol><li><code>m_drop</code>: rows with gaps left out.</li><li><code>m_median</code>: gaps filled with the median.</li><li><code>m_model</code>: gaps filled with <code>IterativeImputer(random_state=0)</code> from <code>sun_hours</code>.</li><li><code>m_truth</code>: the true mean of the same plants.</li><li><code>best</code>: the name of the closest way: <code>"drop"</code>, <code>"median"</code> or <code>"model"</code>.</li><li><code>still_off</code>: <code>True</code> if even the best way is too high. Say why in <code>reason</code>.</li></ol>`,
    kind: 'nb',
    data: ['harvest_raw'],
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(19); _s = _r.uniform(3, 10, 120); _y = _n.maximum(.3, 1.3 + .45*_s + _r.normal(0, .6, 120))
truth = _p.Series(_y.round(1), index=range(1, 121), name="kg")`,
    cells: [`import pandas as pd
h = pd.read_csv("data/harvest_raw.csv").set_index("plant")
h = h[~(h["weight_kg"] > 20)]
len(h), h["weight_kg"].isna().sum()`, ``, `reason = ""`],
    goals: [
    { t: 'Left out', py: `assert near(m_drop, h["weight_kg"].mean()), "The mean skips the gaps anyway."` },
    { t: 'Filled with the median', py: `assert near(m_median, h["weight_kg"].fillna(h["weight_kg"].median()).mean()), "<code>fillna(h[\\"weight_kg\\"].median())</code>, then the mean."` },
    { t: 'Filled by a model', py: `from sklearn.experimental import enable_iterative_imputer; from sklearn.impute import IterativeImputer
assert near(m_model, IterativeImputer(random_state=0).fit_transform(h[["sun_hours", "weight_kg"]])[:, 1].mean(), 1e-4), "Give it the columns <code>sun_hours</code> and <code>weight_kg</code>. The second column of the result is the filled weight."` },
    { t: 'The truth, and the closest way', py: `assert near(m_truth, truth.loc[h.index].mean()) and best == "model", "<code>truth.loc[h.index].mean()</code>, then compare the distances."` },
    { t: 'What remains', py: `assert bool(still_off) is True and len(reason) > 50, "Even among plants with equal sun, rather the small ones are missing. Write that in your own words."` }
  ],
    hint: '<code>from sklearn.experimental import enable_iterative_imputer</code> has to stand before the import of <code>IterativeImputer</code>.',
    solution: `# %%
import pandas as pd
from sklearn.experimental import enable_iterative_imputer
from sklearn.impute import IterativeImputer
h = pd.read_csv("data/harvest_raw.csv").set_index("plant")
h = h[~(h["weight_kg"] > 20)]
# %%
w = h["weight_kg"]
m_drop = w.mean()
m_median = w.fillna(w.median()).mean()
m_model = IterativeImputer(random_state=0).fit_transform(h[["sun_hours", "weight_kg"]])[:, 1].mean()
m_truth = truth.loc[h.index].mean()
off = {"drop": abs(m_drop - m_truth), "median": abs(m_median - m_truth), "model": abs(m_model - m_truth)}
best = min(off, key=off.get)
still_off = m_model > m_truth
m_truth, m_drop, m_median, m_model, best
# %%
reason = "The model corrects for the sun, but among plants with equal sun the small harvests were still weighed less often."`
  }
});
