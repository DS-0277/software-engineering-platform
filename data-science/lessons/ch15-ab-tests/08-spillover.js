window.LESSONS.push({
  id: 'spillover',
  title: 'When people affect each other',
  summary: 'Spillover, shared stock, and tests by town or by week.',
  sections: [
    {
      heading: 'When the neighbour gets wet too',
      html: `
<p>Every test so far had a silent assumption: what one person gets doesn't change what happens to another. Often this isn't true:</p>
<ul><li><b>Shared stock</b>: the new group buys up the last ferns. The old group finds an empty shelf, and looks worse.</li><li><b>Friends</b>: someone passes on the voucher.</li><li><b>Shared staff</b>: the express delivery of one group makes the other wait longer.</li><li><b>Marketplaces and auctions</b>: whoever bids more takes something away from the others.</li></ul>
<p>This is called <b>interference</b> or <b>spillover</b>. The test then measures a difference that wouldn't exist if everyone had the same version.</p>
<div class="ds-slot" data-i="0"></div>
<p>The test promises almost 70% more sales. In truth it is only about 17%, because the stock isn't enough.</p>
`,
      examples: [
        { caption: 'One stock for two groups', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(158)
def sold(share_new, stock=70, visitors=1000):               # old: 6% want one, new: 10%
    new = rng.random(visitors) < share_new
    want = rng.random(visitors) < np.where(new, 0.10, 0.06)
    ok = want & (np.cumsum(want) <= stock)                    # sold out is sold out
    return ok[new].mean() if new.any() else np.nan, ok[~new].mean() if (~new).any() else np.nan, ok.sum()

r = np.array([sold(0.5) for _ in range(2000)])
print(f"the test says:       new {r[:, 0].mean():.1%} against old {r[:, 1].mean():.1%}")
print(f"everyone gets old:   {np.mean([sold(0)[2] for _ in range(2000)]):.0f} sold a day")
print(f"everyone gets new:   {np.mean([sold(1)[2] for _ in range(2000)]):.0f} sold a day, there are only 70")`, out: [{"k":"text","v":"the test says:       new 8.7% against old 5.2%\neveryone gets old:   60 sold a day\neveryone gets new:   70 sold a day, there are only 70\n"}] }
      ]
    },
    {
      heading: 'What helps',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>How</th><th>Price</th></tr><tr><td><b>By town</b> (cluster)</td><td>the whole town gets the same version</td><td>few units, more noise</td></tr><tr><td><b>By time</b> (switchback)</td><td>the version changes by lot every day or every hour</td><td>after-effects from one block to the next</td></tr><tr><td><b>Separate the stock</b></td><td>each group gets its own</td><td>only works in the warehouse</td></tr><tr><td><b>Measure both</b></td><td>a second control group far away</td><td>complicated</td></tr></table></div>
<p>With towns, the rule from Lesson 14.2 applies: n is the number of towns. That is why you take pairs of similar towns, and data from before.</p>
`,
      tip: 'Think it through to the end: "If <b>everyone</b> had the new version, would each person behave exactly as in the test?" If the answer is no, you have spillover.'
    }
  ],
  exercises: [
    {
      id: 'spillover-1',
      title: 'A switchback test',
      instructions: `<p>The delivery vans have a new route planner. All orders share the same vans, so the planner changes by lot from day to day. <code>w</code> holds 56 days: <code>day</code>, <code>planner</code> (old/new), <code>orders</code>, <code>hours</code> (mean delivery time).</p>
<ol><li><code>plain</code>: the difference in the mean of <code>hours</code>, new − old, over all days.</li><li>The first half of the day after a change still suffers from the old routes. A column <code>changed</code>: is the planner different from that of the day before? (First day: <code>False</code>.)</li><li><code>settled</code>: the difference only for the days with <code>changed == False</code>.</li><li><code>fit</code>: the regression <code>hours ~ new + orders + changed</code> (<code>new</code> = 0/1). <code>est</code>, <code>lo</code>, <code>hi</code>: the effect with its 95% interval.</li><li><code>n_units</code>: what is n here?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1582); _g = _r.permutation([0, 1] * 28); _c = _n.r_[False, _g[1:] != _g[:-1]]; _o = _r.poisson(140, 56); w = _p.DataFrame({"day": range(1, 57), "planner": _n.where(_g == 1, "new", "old"), "orders": _o}); w["hours"] = (5 + .04 * (_o - 140) - .7 * _g + .7 * _c * _n.where(_g == 1, 1, -.2) + _r.normal(0, .4, 56)).round(2)`,
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
w.head(4)`, ``],
      goals: [
      { t: 'The plain difference', py: `m = w.groupby("planner").hours.mean(); assert near(plain, m["new"] - m["old"]), "Mean new − mean old"` },
      { t: 'Days of change', py: `k = (w.planner != w.planner.shift()); k.iloc[0] = False; assert w["changed"].astype(bool).tolist() == k.tolist(), "<code>w[\\"planner\\"] != w[\\"planner\\"].shift()</code>, and the first day is False."` },
      { t: 'Only settled days', py: `k = (w.planner != w.planner.shift()); k.iloc[0] = False; m = w[~k].groupby("planner").hours.mean(); assert near(settled, m["new"] - m["old"]) and settled < plain, "The effect should come out more clearly."` },
      { t: 'The regression', py: `assert near(est, fit.params["new"]) and near([lo, hi], fit.conf_int().loc["new"].tolist()) and hi < 0 and len(fit.params) == 4, "<code>smf.ols(\\"hours ~ new + orders + changed\\", w).fit()</code>"` },
      { t: 'What is n?', py: `assert n_units == 56, "What was drawn by lot?"` }
    ],
      done: 'In the plan for next time: longer blocks (two or three days), so that fewer days are spoiled by the change.',
      hint: '<code>w["changed"] = (w["planner"] != w["planner"].shift()).astype(int)</code>, and set the first one to 0 with <code>w.loc[0, "changed"] = 0</code>.',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
# %%
def gap(d):
    m = d.groupby("planner")["hours"].mean()
    return m["new"] - m["old"]

w["new"] = (w["planner"] == "new").astype(int)
w["changed"] = (w["planner"] != w["planner"].shift()).astype(int)
w.loc[0, "changed"] = 0
plain, settled = gap(w), gap(w[w["changed"] == 0])
fit = smf.ols("hours ~ new + orders + changed", w).fit()
est = fit.params["new"]
lo, hi = fit.conf_int().loc["new"]
n_units = len(w)
plain, settled, est, lo, hi, n_units`
    },
    {
      id: 'spillover-2',
      title: 'Can it spill over?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes, spillover', 'No, simple test'],
      items: [
      { text: 'A voucher that you can send to friends', bucket: 'Yes, spillover', why: 'The old group gets it too.' },
      { text: 'Priority for one group when only 30 roses are left', bucket: 'Yes, spillover', why: 'What one gets, another loses.' },
      { text: 'A chat in which customers advise each other', bucket: 'Yes, spillover', why: 'Better answers help everybody.' },
      { text: 'The font size on the product page', bucket: 'No, simple test', why: 'Your neighbour doesn\'t see it.' },
      { text: 'The order of the photos', bucket: 'No, simple test', why: 'Doesn\'t change anyone else.' },
      { text: 'The text of the order confirmation', bucket: 'No, simple test', why: 'Everybody gets their own.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "spillover" mean?', options: ['The page loads too slowly', 'What one unit gets also changes the result of another', 'Too many visitors come', 'The effect disappears'], answer: 1, explain: 'Then the difference in the test is no longer the effect of introducing it for everybody.' },
    { q: 'Both groups share 50 plants. The new group buys faster. How does the test judge the new version?', options: ['Too badly', 'Too well, because it takes plants away from the old group', 'Correctly', 'It can\'t be calculated'], answer: 1, explain: 'For everybody, only 50 plants would still be sold.' },
    { q: 'In a switchback test, what is drawn by lot?', options: ['The customers', 'The time blocks', 'The towns', 'The metrics'], answer: 1, explain: 'And n is the number of blocks.' }
  ],
  project:
  {
    id: 'spillover-p',
    title: 'Towns in pairs',
    instructions: `<p>20 towns, 10 of them are to get a local radio ad. <code>towns</code> holds <code>town</code>, <code>before</code> and <code>after</code> (sales per week in $1,000), and <code>ad</code> (0/1, already assigned within the pairs <code>pair</code>).</p>
<ol><li><code>plain</code>: the difference in the mean of <code>after</code> (ad − no ad), <code>se_plain</code> (Welch).</li><li>A column <code>growth</code>: after − before. <code>did</code>, <code>se_did</code>: the same with <code>growth</code>.</li><li><code>d</code>: the differences of <code>growth</code> within the pairs. <code>pair_est</code>, <code>se_pair</code>.</li><li><code>table</code>: a DataFrame with the rows <code>plain</code>, <code>growth</code>, <code>pairs</code> and the columns <code>est</code>, <code>se</code>, <code>low</code>, <code>high</code> (± 2.1 · se).</li><li><code>p_perm</code>: a permutation test for the pairs: over all 2¹⁰ sign combinations of <code>d</code>, the share with |mean| ≥ the observed one.</li><li><code>summary</code>: the result and why n isn't the number of customers.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1585); _b = _n.sort(_r.lognormal(4, .5, 20)); _pp = _n.arange(20) // 2; _ad = _n.concatenate([_r.permutation([0, 1]) for _ in range(10)]); towns = _p.DataFrame({"town": [f"Town {i:02d}" for i in range(1, 21)], "pair": _pp, "ad": _ad, "before": _b.round(1)}); towns["after"] = (_b * 1.02 + 2.6 * _ad + _r.normal(0, 1.9, 20) + _n.repeat(_r.normal(0, 1.5, 10), 2)).round(1)`,
    cells: [`import numpy as np, pandas as pd
from itertools import product
towns.head(4)`, ``, `summary = ""`],
    goals: [
    { t: 'Plain and growth', py: `def _w(x): a_, b_ = x[towns.ad == 1], x[towns.ad == 0]; return [a_.mean() - b_.mean(), (a_.var() / 10 + b_.var() / 10) ** .5]
assert near([plain, se_plain], _w(towns.after)) and near([did, se_did], _w(towns.after - towns.before)), "The same function for <code>after</code> and <code>growth</code>."` },
    { t: 'Within the pairs', py: `q = (towns.after - towns.before).groupby([towns.pair, towns.ad]).first().unstack(); k = q[1] - q[0]; assert near([pair_est, se_pair], [k.mean(), k.std() / 10 ** .5]), "<code>towns.pivot(index=\\"pair\\", columns=\\"ad\\", values=\\"growth\\")</code>"` },
    { t: 'Three ways side by side', py: `assert list(table.index) == ["plain", "growth", "pairs"] and near(table.loc["pairs", "low"], pair_est - 2.1 * se_pair), "± 2.1 · se"` },
    { t: 'All 1,024 signs', py: `q = (towns.after - towns.before).groupby([towns.pair, towns.ad]).first().unstack(); k = (q[1] - q[0]).to_numpy(); S = np.array(list(product([1, -1], repeat=10))); assert near(p_perm, (np.abs((S * k).mean(axis=1)) >= abs(k.mean()) - 1e-9).mean()), "<code>np.array(list(product([1, -1], repeat=10)))</code>"` },
    { t: 'The summary', py: `assert len(summary) > 60, "What was assigned?"` }
  ],
    hint: '<code>signs = np.array(list(product([1, -1], repeat=10)))</code>, then <code>(signs * d).mean(axis=1)</code>',
    solution: `# %%
import numpy as np, pandas as pd
from itertools import product
# %%
def welch(col):
    a, b = towns.loc[towns["ad"] == 1, col], towns.loc[towns["ad"] == 0, col]
    return a.mean() - b.mean(), np.sqrt(a.var() / len(a) + b.var() / len(b))

towns["growth"] = towns["after"] - towns["before"]
plain, se_plain = welch("after")
did, se_did = welch("growth")
w = towns.pivot(index="pair", columns="ad", values="growth")
d = (w[1] - w[0]).to_numpy()
pair_est, se_pair = d.mean(), d.std(ddof=1) / np.sqrt(10)
table = pd.DataFrame({"est": [plain, did, pair_est], "se": [se_plain, se_did, se_pair]}, index=["plain", "growth", "pairs"])
table["low"], table["high"] = table["est"] - 2.1 * table["se"], table["est"] + 2.1 * table["se"]
signs = np.array(list(product([1, -1], repeat=10)))
p_perm = (np.abs((signs * d).mean(axis=1)) >= abs(d.mean()) - 1e-9).mean()
print(p_perm)
table.round(2)
# %%
summary = f"The ad brings about \${1000 * pair_est:,.0f} per town and week (p = {p_perm:.3f}). Towns were assigned, so there are only 10 pairs, however many customers live there. Without the sales from before, we would have seen nothing."`
  }
});
