window.LESSONS.push({
  id: 'borrowing',
  title: 'Borrowing strength',
  summary: 'Small groups pulled towards the average.',
  sections: [
    {
      heading: 'The best and the worst are always small',
      html: `
<p>Which town has the highest rate of returning customers? Look at the top of the list: small towns. And at the bottom: also small towns. Not because small towns are special, but because few customers make the share jump about.</p>
<p>The solution is called <b>shrinkage</b> or <b>partial pooling</b>. Each group is pulled towards the common average, the small ones strongly, the large ones hardly at all.</p>
<div class="tbl"><table><tr><th>Way</th><th>Assumes</th><th>Mistake</th></tr><tr><td>Each group on its own</td><td>groups have nothing in common</td><td>small groups jump about</td></tr><tr><td>All in one pot</td><td>all groups are equal</td><td>real differences disappear</td></tr><tr><td><b>Partial pooling</b></td><td>groups are similar, but not equal</td><td>a small bias, much less scatter</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>This is called <b>empirical Bayes</b>, because the prior comes from the groups. With each group it asks: how much do I believe your own number, and how much do I believe the average? The weight of your own number is <b>n / (n + s)</b>.</p>
`,
      examples: [
        { caption: 'Learn the prior from the groups themselves', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(31)
n = rng.integers(5, 400, 60)                       # 60 towns
true = rng.beta(30, 70, 60)                        # the truth: 30%, sd about 4.5 points
k = rng.binomial(n, true)
raw = k / n

m = k.sum() / n.sum()                              # the common average
between = max(np.average((raw - m) ** 2, weights=n) - m * (1 - m) * 60 / n.sum(), 1e-6)   # real scatter, without the noise
s = m * (1 - m) / between - 1                      # how firm the common prior is, in customers
pulled = (k + m * s) / (n + s)
print(f"common average {m:.3f}, worth about {s:.0f} customers")
for name, x in [("raw", raw), ("all in one pot", np.full(60, m)), ("pulled", pulled)]:
    print(f"{name:<15} mean error {100 * np.sqrt(((x - true) ** 2).mean()):.1f} points")`, out: [{"k":"text","v":"common average 0.299, worth about 151 customers\nraw             mean error 4.5 points\nall in one pot  mean error 4.3 points\npulled          mean error 2.8 points\n"}] }
      ]
    },
    {
      heading: 'For means, too',
      html: `
<p>It works the same way for averages: weight = n / (n + σ² / τ²), where σ² is the scatter within the groups and τ² the scatter between them. In Chapter 17 the same idea returns under the name of <b>mixed model</b>.</p>
`,
      tip: 'Use it for every ranking: shops, products, staff, schools, ads. Whoever ranks by raw shares rewards chance.'
    }
  ],
  exercises: [
    {
      id: 'borrowing-1',
      title: 'Which town?',
      instructions: `<p><code>t</code> holds <code>town</code>, <code>customers</code> and <code>returning</code>. The common prior is known from earlier years: Beta(36, 84), so 30%, worth 120 customers.</p>
<ol><li>A column <code>raw</code>, and a column <code>pulled</code> (posterior mean).</li><li>A column <code>weight</code>: customers / (customers + 120).</li><li><code>top_raw</code>, <code>top_pulled</code>: the names of the three best towns by each measure (lists).</li><li><code>moved</code>: the name of the town whose value moved the most.</li><li>A chart: <code>raw</code> against <code>pulled</code> as points, with the size of the points according to <code>customers</code>, and the diagonal.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(812); _c = [8, 950, 41, 420, 12, 1300, 77, 610, 5, 230, 1800, 19, 340, 64, 510]; _q = _r.beta(36, 84, 15); t = _p.DataFrame({"town": ["Ashby", "Oakford", "Fernley", "Westbury", "Holm", "Saltmarsh", "Kiln", "Elmhurst", "Dell", "Northcote", "Riverton", "Pine Hill", "Hillside", "Brook", "Kingsmoor"], "customers": _c}); t["returning"] = _r.binomial(_c, _q); t.loc[0, "returning"] = 5; t.loc[8, "returning"] = 0`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
t.head(4)`, ``],
      goals: [
      { t: 'Raw and pulled', py: `assert near(t["raw"], t.returning / t.customers) and near(t["pulled"], (t.returning + 36) / (t.customers + 120)), "(returning + 36) / (customers + 120)"` },
      { t: 'The weight', py: `assert near(t["weight"], t.customers / (t.customers + 120)), "n / (n + 120)"` },
      { t: 'The best three', py: `k = t.assign(p=(t.returning + 36) / (t.customers + 120), r=t.returning / t.customers); assert list(top_raw) == k.nlargest(3, "r").town.tolist() and list(top_pulled) == k.nlargest(3, "p").town.tolist(), "<code>t.nlargest(3, \\"raw\\")[\\"town\\"].tolist()</code>"` },
      { t: 'Who moved most?', py: `k = (t.returning / t.customers - (t.returning + 36) / (t.customers + 120)).abs(); assert moved == t.town[k.idxmax()], "<code>(t[\\"raw\\"] - t[\\"pulled\\"]).abs().idxmax()</code>"` },
      { t: 'The chart', py: `assert any(any(len(c.get_offsets()) == 15 for c in a.collections) and a.lines for a in axes), "<code>ax.scatter(raw, pulled, s=customers / 5)</code> and a diagonal."` }
    ],
      hint: 'Ashby with 5 of 8 comes first by raw shares.',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
t["raw"] = t["returning"] / t["customers"]
t["pulled"] = (t["returning"] + 36) / (t["customers"] + 120)
t["weight"] = t["customers"] / (t["customers"] + 120)
top_raw = t.nlargest(3, "raw")["town"].tolist()
top_pulled = t.nlargest(3, "pulled")["town"].tolist()
moved = t.loc[(t["raw"] - t["pulled"]).abs().idxmax(), "town"]
fig, ax = plt.subplots(figsize=(4.6, 3.6))
ax.scatter(t["raw"], t["pulled"], s=t["customers"] / 5 + 8, alpha=0.6)
ax.plot([0, 0.65], [0, 0.65], linestyle="--", linewidth=1)
ax.set_xlabel("raw"); ax.set_ylabel("pulled")
top_raw, top_pulled, moved`
    },
    {
      id: 'borrowing-2',
      title: 'The new gardener',
      instructions: `<p>Two gardeners apply. One had a survival rate of 100% (4 of 4 plants), the other 91% (182 of 200). Usually it is about 80%. Whom do you expect to do better with the next 100 plants?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The first, 100% beats 91%.', why: 'Four plants say almost nothing.' },
      { text: 'The second.', why: 'Pulled with a prior worth 20 plants: (4 + 16) / 24 = 83% against (182 + 16) / 220 = 90%.' },
      { text: 'It can\'t be said.', why: 'You can say what you expect, only not with certainty.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why are small groups at the top <b>and</b> at the bottom of a ranking?', options: ['They work harder', 'Their shares scatter more by chance', 'They are measured wrongly', 'Large groups are left out'], answer: 1, explain: 'Few cases make extreme shares easy.' },
    { q: 'Which group is pulled most strongly towards the average?', options: ['The largest', 'The smallest', 'All equally', 'The best'], answer: 1, explain: 'Its own number carries the least weight: n / (n + s).' },
    { q: 'What does partial pooling cost?', options: ['Nothing at all', 'A small bias, for much less scatter in return', 'Twice the data', 'The common average'], answer: 1, explain: 'On the whole, the error becomes smaller.' }
  ],
  project:
  {
    id: 'borrowing-p',
    title: 'Predict the second half',
    instructions: `<p>The proof of the pudding: <code>h</code> holds <code>first_k</code>, <code>first_n</code> (first half year) and <code>second</code> (the share in the second half year) of 80 products.</p>
<ol><li><code>raw</code>: the share in the first half year.</li><li><code>m</code>: the common average (sum of <code>first_k</code> / sum of <code>first_n</code>).</li><li>A function <code>pull(s)</code>: <code>(first_k + m·s) / (first_n + s)</code>.</li><li><code>err_raw</code>, <code>err_all</code>: the root mean squared error against <code>second</code>, if you predict with <code>raw</code> or with <code>m</code> for everybody.</li><li><code>best_s</code>: the s from <code>range(0, 401, 10)</code> with the smallest error of <code>pull(s)</code>, and <code>err_best</code>.</li><li>A line chart of the error against s, with a point at <code>best_s</code>. <code>message</code>: a sentence.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(880); _n1 = _r.integers(8, 160, 80); _q = _r.beta(14, 56, 80); h = _p.DataFrame({"first_n": _n1, "first_k": _r.binomial(_n1, _q), "second": (_r.binomial(1500, _q) / 1500).round(4)})`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
h.head(3)`, ``, `message = ""`],
    goals: [
    { t: 'Raw and common', py: `assert near(raw, h.first_k / h.first_n) and near(m, h.first_k.sum() / h.first_n.sum()), "Per product, and all together."` },
    { t: 'The function', py: `assert near(pull(50), (h.first_k + m * 50) / (h.first_n + 50)), "(first_k + m·s) / (first_n + s)"` },
    { t: 'Two simple predictions', py: `R = lambda x: float((((x - h.second) ** 2).mean()) ** .5); assert near(err_raw, R(h.first_k / h.first_n)) and near(err_all, R(m)), "Root of the mean of the squared differences."` },
    { t: 'The best mixture', py: `E = {s: float((((pull(s) - h.second) ** 2).mean()) ** .5) for s in range(0, 401, 10)}; assert best_s == min(E, key=E.get) and near(err_best, min(E.values())) and err_best < err_all, "Try all s."` },
    { t: 'A chart and a message', py: `assert any(any(len(l.get_ydata()) >= 40 for l in a.lines) for a in axes) and len(message) > 40, "<code>ax.plot(S, errors)</code>"` }
  ],
    hint: '<code>S = list(range(0, 401, 10))</code> and <code>errors = [rmse(pull(s)) for s in S]</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
# %%
raw = h["first_k"] / h["first_n"]
m = h["first_k"].sum() / h["first_n"].sum()
def pull(s):
    return (h["first_k"] + m * s) / (h["first_n"] + s)

def rmse(x):
    return np.sqrt(((x - h["second"]) ** 2).mean())

err_raw, err_all = rmse(raw), rmse(m)
S = list(range(0, 401, 10))
errors = [rmse(pull(s)) for s in S]
best_s, err_best = S[int(np.argmin(errors))], min(errors)
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(S, errors)
ax.plot(best_s, err_best, "o")
ax.set_xlabel("s: how strongly we pull"); ax.set_ylabel("error in the second half")
err_raw, err_all, best_s, err_best
# %%
message = f"Pulling every product towards the average as if we had seen {best_s} more customers predicts the second half year better than the raw shares and better than one number for all."`
  }
});
