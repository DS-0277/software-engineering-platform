window.LESSONS.push({
  id: 'cuped',
  title: 'Smaller noise',
  summary: 'Using data from before the test (CUPED).',
  sections: [
    {
      heading: 'What you already know about them',
      html: `
<p>Some customers always spend a lot, others always little. These differences have nothing to do with the test, but they land in the noise. If you know how much someone spent <b>before</b>, you can take this part out.</p>
<p>The method is called <b>CUPED</b> (controlled experiment using pre-experiment data). For each person: y is the spend during the test, x the spend before.</p>
<p><b>y_adjusted = y − θ · (x − mean of x)</b>, with θ = cov(x, y) / var(x)</p>
<div class="ds-slot" data-i="0"></div>
<p>The same 4,200 people, the same test. Without the adjustment you can't tell, with it the matter is clear.</p>
`,
      examples: [
        { caption: 'The box test with and without', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
b = pd.read_csv("data/box_test.csv")
theta = b["spend"].cov(b["spend_before"]) / b["spend_before"].var()
b["adjusted"] = b["spend"] - theta * (b["spend_before"] - b["spend_before"].mean())
for col in ["spend", "adjusted"]:
    g = b.groupby("group")[col].agg(["mean", "var", "size"])
    d = g.loc["new", "mean"] - g.loc["old", "mean"]
    se = np.sqrt((g["var"] / g["size"]).sum())
    print(f"{col:<9} difference {d:.2f}, 95%: {d - 1.96 * se:.2f} to {d + 1.96 * se:.2f}")
print(f"correlation {b['spend'].corr(b['spend_before']):.2f}, theta {theta:.2f}")`, out: [{"k":"text","v":"spend     difference 0.80, 95%: -0.18 to 1.78\nadjusted  difference 1.09, 95%: 0.39 to 1.78\ncorrelation 0.70, theta 0.70\n"}] }
      ]
    },
    {
      heading: 'How much does it bring?',
      html: `
<p>The variance shrinks by the factor <b>1 − r²</b>. So does the number of visitors needed.</p>
<div class="tbl"><table><tr><th>Correlation r</th><th>Variance left</th><th>Visitors needed instead of 10,000</th></tr><tr><td>0.3</td><td>91%</td><td>9,100</td></tr><tr><td>0.5</td><td>75%</td><td>7,500</td></tr><tr><td>0.7</td><td>51%</td><td>5,100</td></tr><tr><td>0.9</td><td>19%</td><td>1,900</td></tr></table></div>
`
    },
    {
      heading: 'The one iron rule',
      html: `
<p>x must come <b>from before the test</b>. Then it can't have been changed by the version, and the difference between the groups remains unbiased. If you use something that happened <b>during</b> the test (visits, clicks), you may calculate away the very effect you are looking for.</p>
<p>And it is nothing magical: a regression <code>spend ~ group + spend_before</code> gives practically the same. In it, <code>spend_before</code> is simply another cause (Lesson 16.2).</p>
`,
      tip: 'For new visitors there is no "before". Set x to the mean for them, so that nothing is adjusted, or add a column "new customer yes/no" as well.'
    }
  ],
  exercises: [
    {
      id: 'cuped-1',
      title: 'CUPED by hand',
      instructions: `<p>Use <code>data/ab_checkout.csv</code>: metric <code>spend</code>, x = <code>spend_before</code>.</p>
<ol><li><code>theta</code>: over both groups together.</li><li>A column <code>adj</code>.</li><li><code>raw</code> and <code>cuped</code>: a dictionary each with <code>diff</code> and <code>se</code> (new − old, Welch).</li><li><code>left</code>: the share of the variance that is left (var of <code>adj</code> / var of <code>spend</code>), and <code>check</code>: 1 − r².</li><li><code>wrong</code>: the difference if you use <code>visits</code> (during the test!) as x instead. How far is it from <code>raw["diff"]</code>? Look at the mean of <code>visits</code> in both groups as well.</li><li><code>useful</code>: is it worth it here? (<code>True</code> if at least 10% of the variance disappears.)</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np, pandas as pd
v = pd.read_csv("data/ab_checkout.csv")`, ``],
      goals: [
      { t: 'Theta', py: `assert near(theta, v.spend.cov(v.spend_before) / v.spend_before.var()), "<code>v[\\"spend\\"].cov(v[\\"spend_before\\"]) / v[\\"spend_before\\"].var()</code>"` },
      { t: 'The adjusted column', py: `assert near(v["adj"], v.spend - theta * (v.spend_before - v.spend_before.mean())) and near(v["adj"].mean(), v.spend.mean()), "The mean of all doesn't change."` },
      { t: 'Two results', py: `def _w(x): a_, b_ = x[v.group == "new"], x[v.group == "old"]; return [a_.mean() - b_.mean(), (a_.var() / len(a_) + b_.var() / len(b_)) ** .5]
assert near([raw["diff"], raw["se"]], _w(v.spend)) and near([cuped["diff"], cuped["se"]], _w(v["adj"])), "The same function for both columns."` },
      { t: 'What is left', py: `assert near(left, v["adj"].var() / v.spend.var()) and near(check, 1 - v.spend.corr(v.spend_before) ** 2) and near(left, check, 1e-6) and useful == bool(left <= .9), "Both are the same number."` },
      { t: 'The wrong x', py: `t_ = v.spend.cov(v.visits) / v.visits.var(); y_ = v.spend - t_ * (v.visits - v.visits.mean()); assert near(wrong, y_[v.group == "new"].mean() - y_[v.group == "old"].mean()), "The same calculation with <code>visits</code>."` }
    ],
      done: 'Here the correlation is weak, so it brings little. In the box test, the subscribers order every month, and there it was worth a lot. It costs nothing to look at the old data first.',
      hint: 'A function <code>adjust(x)</code> that returns the adjusted spend helps you twice.',
      solution: `# %%
import numpy as np, pandas as pd
v = pd.read_csv("data/ab_checkout.csv")
# %%
def slope(x):
    return v["spend"].cov(v[x]) / v[x].var()

def adjust(x):
    return v["spend"] - slope(x) * (v[x] - v[x].mean())

def compare(y):
    a, b = y[v["group"] == "new"], y[v["group"] == "old"]
    return {"diff": a.mean() - b.mean(), "se": np.sqrt(a.var() / len(a) + b.var() / len(b))}

theta = slope("spend_before")
v["adj"] = adjust("spend_before")
raw, cuped = compare(v["spend"]), compare(v["adj"])
left = v["adj"].var() / v["spend"].var()
check = 1 - v["spend"].corr(v["spend_before"]) ** 2
wrong = compare(adjust("visits"))["diff"]
useful = bool(left <= 0.9)
print(raw, cuped, left, check, wrong, useful)
v.groupby("group")["visits"].mean()`
    },
    {
      id: 'cuped-2',
      title: 'Which x?',
      instructions: `<p>A test of the plant box, metric: orders in the test month. Which column may you use for CUPED?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Number of support calls in the test month', why: 'Happened during the test. The new box may have caused them.' },
      { text: 'Orders in the three months before the test', why: 'Yes. Nobody can change the past.' },
      { text: 'Opened newsletters in the test month', why: 'Also during the test.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'The correlation with the past is 0.6. How much of the variance is left with CUPED?', options: ['40%', '36%', '64%', '60%'], answer: 2, explain: '1 − 0.6² = 0.64' },
    { q: 'Why mustn\'t x come from the time of the test?', options: ['Because the data isn\'t finished yet', 'Because the version may have changed it, and you would remove part of the effect', 'Because it is too noisy', 'Because of data protection'], answer: 1, explain: 'Only the past can\'t be influenced by the test.' },
    { q: 'What does CUPED do to the average effect?', options: ['It makes it larger', 'It makes it smaller', 'It leaves it unbiased, only the uncertainty shrinks', 'It turns it round'], answer: 2, explain: 'In a single test, the value may still move a little.' }
  ],
  project:
  {
    id: 'cuped-p',
    title: 'Which past is best?',
    instructions: `<p><code>c</code> holds a test with 3,000 customers: <code>group</code>, <code>y</code> (spend during the test), and three columns from before: <code>last_month</code>, <code>last_year</code>, <code>age</code>.</p>
<ol><li><code>r</code>: a Series with the correlation of each column from before with <code>y</code>.</li><li><code>alone</code>: a Series: the share of the variance left for each column (1 − r²).</li><li><code>fit</code>: a regression <code>y ~ new + last_month + last_year + age</code> (<code>new</code> = 0/1).</li><li><code>se_raw</code>, <code>se_all</code>: the standard error of <code>new</code> in <code>y ~ new</code> and in <code>fit</code>.</li><li><code>visitors_saved</code>: 1 − (se_all / se_raw)².</li><li>A simulation: <code>cover</code>: draw 500 new assignments (permutation of <code>new</code>; without any effect), and calculate the share with |t| > 1.96 in the adjusted regression. It has to stay close to 5%. (Tip: subtract the true effect of 1.5 from <code>y</code> in the new group first.)</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(157); _k = 3000; _t = _r.gamma(4, 8, _k); c = _p.DataFrame({"new": _r.permutation([0, 1] * 1500), "last_month": (_t + _r.normal(0, 14, _k)).round(1), "last_year": (12 * _t + _r.normal(0, 70, _k)).round(1), "age": _r.integers(18, 80, _k)}); c["y"] = (_t + 1.5 * c.new + _r.normal(0, 10, _k)).round(2); c["group"] = c["new"].map({0: "old", 1: "new"})`,
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(19)
c.head(3)`, ``],
    goals: [
    { t: 'Correlations', py: `assert all(near(r[k], c[k].corr(c.y)) and near(alone[k], 1 - c[k].corr(c.y) ** 2) for k in ["last_month", "last_year", "age"]), "<code>c[cols].corrwith(c[\\"y\\"])</code>"` },
    { t: 'Two standard errors', py: `m = smf.ols("y ~ new + last_month + last_year + age", c).fit(); assert near(se_all, m.bse["new"]) and near(se_raw, smf.ols("y ~ new", c).fit().bse["new"]) and near(fit.params["new"], m.params["new"]), "<code>fit.bse[\\"new\\"]</code>"` },
    { t: 'Saved', py: `assert near(visitors_saved, 1 - (se_all / se_raw) ** 2) and visitors_saved > .4, "1 − (se_all / se_raw)²"` },
    { t: 'The promise holds', py: `assert .025 <= cover <= .08, "In each round: a new permutation of <code>new</code>, a new regression, count |t| > 1.96."` }
  ],
    hint: 'In the loop: <code>c2["new"] = rng.permutation(c2["new"].to_numpy())</code>. To be faster: calculate the residuals of y with <code>np.linalg.lstsq</code> only once for the columns from before.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(19)
# %%
cols = ["last_month", "last_year", "age"]
r = c[cols].corrwith(c["y"])
alone = 1 - r ** 2
fit = smf.ols("y ~ new + last_month + last_year + age", c).fit()
se_raw = smf.ols("y ~ new", c).fit().bse["new"]
se_all = fit.bse["new"]
visitors_saved = 1 - (se_all / se_raw) ** 2
y0 = c["y"] - 1.5 * c["new"]
X = np.column_stack([np.ones(len(c)), np.zeros(len(c)), c[cols]])
hits = 0
for _ in range(500):
    X[:, 1] = rng.permutation(c["new"].to_numpy())
    A = np.linalg.inv(X.T @ X)
    b = A @ X.T @ y0
    s2 = ((y0 - X @ b) ** 2).sum() / (len(c) - X.shape[1])
    hits += abs(b[1]) > 1.96 * np.sqrt(s2 * A[1, 1])
cover = hits / 500
print(r, se_raw, se_all, visitors_saved, cover, sep="\\n")`
  }
});
