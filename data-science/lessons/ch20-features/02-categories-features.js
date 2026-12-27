window.LESSONS.push({
  id: 'categories-features',
  title: 'Categories',
  summary: 'One-hot, target encoding, rare values.',
  sections: [
    {
      heading: 'A model calculates, but "Oakford" isn\'t a number',
      html: `
<div class="tbl"><table><tr><th>method</th><th>how</th><th>good for</th></tr><tr><td><b>One-hot</b></td><td>one 0/1 column per value</td><td>up to a few dozen values</td></tr><tr><td><b>Order as a number</b></td><td>small = 1, medium = 2, large = 3</td><td>only if there is a real order</td></tr><tr><td><b>Frequency</b></td><td>how often the value occurs</td><td>when popularity itself matters</td></tr><tr><td><b>Target encoding</b></td><td>the mean outcome of this value</td><td>hundreds of values</td></tr><tr><td><b>Grouping</b></td><td>rare values become "other", or a coarser column (family instead of variety)</td><td>almost always helpful</td></tr></table></div>
<p>Never simply number them (Basil = 1, Fern = 2, Rose = 3): a linear model then believes that a rose is three times as much as basil.</p>
`
    },
    {
      heading: 'Target encoding, and how it cheats',
      html: `
<p>Replace each plant name by the mean number of sales of this plant. <b>One</b> column instead of 300. But: if a name occurs only once, its "mean" is exactly the answer of this one row. The model learns to trust the column blindly, and fails with new rows.</p>
<p>Two remedies:</p>
<ul><li><b>Shrink:</b> (sum of the outcomes + m · overall mean) / (number + m). Rare names stay near the overall mean.</li><li><b>Calculate in folds:</b> the value for a row only comes from <b>other</b> rows. scikit-learn's <code>TargetEncoder</code> does both.</li></ul>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: '300 names, three ways', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import Ridge
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, TargetEncoder
rng = np.random.default_rng(202)
value = rng.normal(0, 3, 300)                                       # each name has its own level
name = rng.zipf(1.5, 4000).clip(max=300) - 1                        # few names are common, most are rare
y = 20 + value[name] + rng.normal(0, 4, 4000)
X = pd.DataFrame({"name": [f"plant {i:03d}" for i in name]})
cv = KFold(5, shuffle=True, random_state=0)
def r2(m, X=X): return cross_val_score(m, X, y, cv=cv, scoring="r2").mean()
cheat = pd.DataFrame({"m": pd.Series(y).groupby(X["name"]).transform("mean")})
print("names:", X["name"].nunique(), " only once:", (X["name"].value_counts() == 1).sum())
print("mean of the target, naive:  ", r2(Ridge(), cheat).round(3), "(too good: each row has seen itself)")
print("one-hot:                    ", r2(make_pipeline(OneHotEncoder(handle_unknown="ignore"), Ridge())).round(3))
print("TargetEncoder in a pipeline:", r2(make_pipeline(TargetEncoder(target_type="continuous", random_state=0), Ridge())).round(3))`, out: [{"k":"text","v":"names: 178  only once: 69\nmean of the target, naive:   0.465 (too good: each row has seen itself)\none-hot:                     0.421\nTargetEncoder in a pipeline: 0.415\n"}] }
      ]
    },
    {
      heading: 'New values will come',
      html: `
<p>Next week there is a plant that wasn't in the training data. Decide beforehand: zeros everywhere (one-hot with <code>ignore</code>), the overall mean (target encoding), or "other". A model that fails because of a new name stands still on a Saturday.</p>
`,
      tip: 'First tidy up: "Basil", "basil " and "BASIL" are three categories for the model. See Chapter 7.'
    }
  ],
  exercises: [
    {
      id: 'categories-features-1',
      title: 'Shrink the rare ones',
      instructions: `<p><code>tr</code> (training) and <code>te</code> (test): <code>name</code> and <code>sales</code>.</p>
<ol><li><code>mean_all</code>: the mean of <code>sales</code> in <code>tr</code>.</li><li><code>enc</code>: a Series per name: (sum of the sales + 10 · mean_all) / (number + 10), only from <code>tr</code>.</li><li><code>te["plain"]</code>: the simple mean per name from <code>tr</code>, <code>te["shrunk"]</code>: from <code>enc</code>. Unknown names get <code>mean_all</code>.</li><li><code>new</code>: how many rows in <code>te</code> have an unknown name?</li><li><code>rmse_plain</code>, <code>rmse_shrunk</code>: the RMSE of the two columns as predictions of <code>sales</code> in <code>te</code>.</li><li><code>m_best</code>: the best m of 0, 1, 2, 5, 10, 20, 50, 100, measured by the RMSE on <code>te</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2021); _v = _r.normal(0, 3, 260); _k = (_r.zipf(1.35, 3200).clip(max=260) - 1); _y = 20 + _v[_k] + _r.normal(0, 6, 3200); _d = _p.DataFrame({"name": [f"plant {i:03d}" for i in _k], "sales": _y.round(1)}); tr, te = _d.iloc[:1200].copy(), _d.iloc[1200:].reset_index(drop=True)`,
      cells: [`import numpy as np, pandas as pd
tr["name"].value_counts().describe().round(1)`, ``],
      goals: [
      { t: 'The overall mean', py: `assert near(mean_all, tr.sales.mean()), "Only from <code>tr</code>"` },
      { t: 'Shrunk', py: `g_ = tr.groupby("name").sales.agg(["sum", "size"]); e_ = (g_["sum"] + 10 * tr.sales.mean()) / (g_["size"] + 10); assert near(enc.sort_index().tolist(), e_.tolist()), "<code>g[\\"sum\\"] + 10 * mean_all</code>, divided by <code>g[\\"size\\"] + 10</code>"` },
      { t: 'In the test', py: `assert new == (~te.name.isin(tr.name)).sum() and near(te["shrunk"].tolist(), te.name.map(enc).fillna(mean_all).tolist()) and near(te["plain"].tolist(), te.name.map(tr.groupby("name").sales.mean()).fillna(mean_all).tolist()), "<code>te[\\"name\\"].map(enc).fillna(mean_all)</code>"` },
      { t: 'It pays off', py: `r_ = lambda p: ((te.sales - p) ** 2).mean() ** .5; assert near(rmse_plain, r_(te.plain)) and near(rmse_shrunk, r_(te.shrunk)) and rmse_shrunk < rmse_plain, "Root of the mean squared error"` },
      { t: 'How much shrinking?', py: `g_ = tr.groupby("name").sales.agg(["sum", "size"]); r_ = lambda m: ((te.sales - te.name.map((g_["sum"] + m * tr.sales.mean()) / (g_["size"] + m)).fillna(tr.sales.mean())) ** 2).mean(); assert m_best == min([0, 1, 2, 5, 10, 20, 50, 100], key=r_), "Noise variance / variance between the names = 36 / 9 = 4: a value near this is best."` }
    ],
      hint: 'Write a function <code>encode(m)</code> that returns the Series.',
      solution: `# %%
import numpy as np, pandas as pd
# %%
mean_all = tr["sales"].mean()
g = tr.groupby("name")["sales"].agg(["sum", "size"])
def encode(m):
    return (g["sum"] + m * mean_all) / (g["size"] + m)
def use(s):
    return te["name"].map(s).fillna(mean_all)
def rmse(p):
    return np.sqrt(((te["sales"] - p) ** 2).mean())

enc = encode(10)
te["plain"], te["shrunk"] = use(encode(0)), use(enc)
new = int((~te["name"].isin(tr["name"])).sum())
rmse_plain, rmse_shrunk = rmse(te["plain"]), rmse(te["shrunk"])
m_best = min([0, 1, 2, 5, 10, 20, 50, 100], key=lambda m: rmse(use(encode(m))))
new, rmse_plain, rmse_shrunk, m_best`
    },
    {
      id: 'categories-features-2',
      title: 'Which encoding?',
      instructions: `<p>For a linear model:</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['One-hot', 'A number', 'Target encoding', 'Leave it out'],
      items: [
      { text: '5 towns', bucket: 'One-hot', why: 'Few values without an order.' },
      { text: '7 weekdays', bucket: 'One-hot', why: 'Sunday isn\'t "seven times Monday".' },
      { text: 'Plan small, medium, large', bucket: 'A number', why: 'A real order. Check whether the steps are about equally large.' },
      { text: 'Age of the customer', bucket: 'A number', why: 'It is a number already.' },
      { text: '1,800 postcodes, 90,000 orders', bucket: 'Target encoding', why: 'Too many for one-hot, enough rows for means. Shrink the rare ones.' },
      { text: 'Order number', bucket: 'Leave it out', why: 'It identifies the row and says nothing about new ones.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is wrong with Basil = 1, Fern = 2, Rose = 3 in a linear model?', options: ['Nothing', 'It invents an order and equal steps that don\'t exist', 'The numbers are too small', 'There are too few plants'], answer: 1, explain: 'One-hot is the safe choice.' },
    { q: 'Why does naive target encoding cheat?', options: ['It is too slow', 'The value of a row contains its own answer, above all with rare categories', 'It produces too many columns', 'It only works with numbers'], answer: 1, explain: 'Calculate it from other rows, and shrink.' },
    { q: 'In use, a town appears that wasn\'t in the training data. What should happen?', options: ['The program stops', 'A rule that was decided beforehand applies, for example zeros or the overall mean', 'The row is deleted', 'The model is trained again at once'], answer: 1, explain: 'New values will come. They always do.' }
  ],
  project:
  {
    id: 'categories-features-p',
    title: '300 plant names',
    instructions: `<p><code>p</code> holds 6,000 sales lines with <code>name</code> (about 300 different ones, for example <code>Ficus elastica 'Robusta'</code>) and <code>margin</code>.</p>
<ol><li><code>p["genus"]</code>: the first word of the name in lower case. <code>n_genus</code>: how many are there?</li><li><code>p["cultivar"]</code>: 1 if the name contains a variety in single quotes, else 0.</li><li><code>cv_r2(X, model)</code>: mean R² with <code>KFold(5, shuffle=True, random_state=0)</code>.</li><li><code>R</code>: a Series with the R² of a <code>Ridge()</code> with: <code>"one-hot name"</code>, <code>"one-hot genus"</code>, <code>"genus + cultivar"</code> (one-hot for the genus, <code>cultivar</code> unchanged), <code>"target name"</code> (<code>TargetEncoder(target_type="continuous", random_state=0)</code>).</li><li><code>winner</code>: the best one. <code>why</code>: why is the coarser column so good here?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2023); _g = ["Ficus", "Monstera", "Philodendron", "Calathea", "Alocasia", "Hoya", "Begonia", "Peperomia", "Dracaena", "Aloe", "Echeveria", "Sansevieria", "Pilea", "Tradescantia", "Syngonium", "Anthurium"]; _s = ["elastica", "lyrata", "deliciosa", "adansonii", "ornata", "makoyana", "carnosa", "kerrii", "rex", "obtusifolia", "marginata", "vera"]; _c = ["Robusta", "Tineke", "Variegata", "Compacta", "Red Star", "Moonlight"]
_all = [(g, f"{g} {s}" + (f" '{c}'" if c else "")) for g in _g for s in _s for c in [None] + _c]; _pick = [_all[i] for i in _r.choice(len(_all), 300, replace=False)]; _lv = dict(zip(_g, _r.normal(0, 3, 16))); _w = 1 / _n.arange(1, 301) ** .6; _i = _r.choice(300, 6000, p=_w / _w.sum())
p = _p.DataFrame({"name": [(_pick[i][1] if u > .08 else _pick[i][1].upper()) for i, u in zip(_i, _r.random(6000))], "margin": [round(9 + _lv[_pick[i][0]] + (2.4 if "'" in _pick[i][1] else 0) + e, 2) for i, e in zip(_i, _r.normal(0, 3.2, 6000))]})`,
    cells: [`import numpy as np, pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.linear_model import Ridge
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, TargetEncoder
p.head(3)`, ``, `why = ""`],
    goals: [
    { t: 'The first word', py: `assert p["genus"].tolist() == p.name.str.lower().str.split().str[0].tolist() and n_genus == 16, "<code>p[\\"name\\"].str.lower().str.split().str[0]</code>"` },
    { t: 'A variety?', py: `assert p["cultivar"].tolist() == p.name.str.contains("'").astype(int).tolist(), "<code>p[\\"name\\"].str.contains(\\"'\\").astype(int)</code>"` },
    { t: 'Four versions', py: `f_ = lambda X, m: cross_val_score(m, X, p.margin, cv=KFold(5, shuffle=True, random_state=0), scoring="r2").mean(); O_ = lambda: OneHotEncoder(handle_unknown="ignore"); assert len(R) == 4 and near(R["one-hot genus"], f_(p[["genus"]], make_pipeline(O_(), Ridge())), .003) and near(R["genus + cultivar"], f_(p[["genus", "cultivar"]], make_pipeline(make_column_transformer((O_(), ["genus"]), ("passthrough", ["cultivar"])), Ridge())), .003), "<code>make_column_transformer((OneHotEncoder(...), [\\"genus\\"]), (\\"passthrough\\", [\\"cultivar\\"]))</code>"
assert R["one-hot name"] < R["genus + cultivar"] and 0 < R["target name"] < 1, "Use the raw <code>name</code> for the other two."` },
    { t: 'The winner', py: `assert winner == R.idxmax() and len(why) > 50, "How many rows are there per name, and how many per genus?"` }
  ],
    hint: 'Some names are in capitals. For one-hot, these are different names.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.linear_model import Ridge
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, TargetEncoder
# %%
p["genus"] = p["name"].str.lower().str.split().str[0]
n_genus = p["genus"].nunique()
p["cultivar"] = p["name"].str.contains("'").astype(int)
def cv_r2(X, model):
    return cross_val_score(model, X, p["margin"], cv=KFold(5, shuffle=True, random_state=0), scoring="r2").mean()

def hot():
    return OneHotEncoder(handle_unknown="ignore")

R = pd.Series({
    "one-hot name": cv_r2(p[["name"]], make_pipeline(hot(), Ridge())),
    "one-hot genus": cv_r2(p[["genus"]], make_pipeline(hot(), Ridge())),
    "genus + cultivar": cv_r2(p[["genus", "cultivar"]], make_pipeline(
        make_column_transformer((hot(), ["genus"]), ("passthrough", ["cultivar"])), Ridge())),
    "target name": cv_r2(p[["name"]], make_pipeline(TargetEncoder(target_type="continuous", random_state=0), Ridge())),
})
winner = R.idxmax()
print(n_genus, winner)
R.round(3)
# %%
why = "Many names occur only a few times, so their own mean is mostly noise. A genus has hundreds of rows, and together with the note about the variety it contains what really decides the margin."`
  }
});
