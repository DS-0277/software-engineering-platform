window.LESSONS.push({
  id: 'neighbours',
  title: 'Nearest neighbours',
  summary: 'Predicting from similar cases.',
  sections: [
    {
      heading: 'Ask those who are similar',
      html: `
<p>How much will a new plant bear? Look for the five plants whose sun and feed are most similar, and take the mean. That is the whole model: <b>k nearest neighbours</b> (kNN). There is no training at all, it simply remembers all the cases.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Seven lines of kNN', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
t = pd.read_csv("data/tomatoes.csv")
Z = (t[["sun_hours", "feed_g"]] - t[["sun_hours", "feed_g"]].mean()) / t[["sun_hours", "feed_g"]].std()
def ask(sun, feed, k=5):
    q = (np.array([sun, feed]) - t[["sun_hours", "feed_g"]].mean()) / t[["sun_hours", "feed_g"]].std()
    dist = np.sqrt(((Z - q) ** 2).sum(axis=1))
    return t.loc[dist.nsmallest(k).index]
near_ones = ask(8, 20)
print(near_ones[["sun_hours", "feed_g", "yield_kg"]].to_string(index=False))
print("prediction:", round(near_ones["yield_kg"].mean(), 2), "kg")`, out: [{"k":"text","v":" sun_hours  feed_g  yield_kg\n       8.1      20      5.50\n       7.9      20      5.95\n       7.9      20      5.99\n       8.1      20      5.21\n       8.2      20      4.86\nprediction: 5.5 kg\n"}] }
      ]
    },
    {
      heading: 'The dial is k',
      html: `
<ul><li><b>k = 1:</b> each prediction repeats a single case, with all its chance. Too clever.</li><li><b>k = all:</b> always the overall mean. Too simple.</li><li>In between, you find the best by cross-validation.</li></ul>
`
    },
    {
      heading: 'Two weaknesses',
      html: `
<p><b>Scale.</b> The distance adds up the columns. If one runs from 0 to 4,000 and the other from 0 to 1, only the first one counts. So scale first.</p>
<p><b>Many columns.</b> With twenty columns, everybody is far away from everybody: the "nearest" neighbours are hardly nearer than the rest (the <b>curse of dimensionality</b>). Useless columns are poison here.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'How near is the nearest?', kind: 'cell', lang: 'python', code: `rng = np.random.default_rng(212)
for p in [1, 2, 10, 100]:
    X = rng.uniform(size=(1000, p))
    dist = np.sqrt(((X - 0.5) ** 2).sum(axis=1))
    print(f"{p:>3} columns: the nearest is at {100 * dist.min() / dist.mean():.0f}% of the mean distance")`, out: [{"k":"text","v":"  1 columns: the nearest is at 0% of the mean distance\n  2 columns: the nearest is at 2% of the mean distance\n 10 columns: the nearest is at 53% of the mean distance\n100 columns: the nearest is at 87% of the mean distance\n"}] }
      ],
      tip: 'kNN is slow in use, because it compares with every remembered case, but easy to explain: "These five customers were most like you."'
    }
  ],
  exercises: [
    {
      id: 'neighbours-1',
      title: 'Your own neighbours',
      instructions: `<p><code>a</code> (training, 300 rows) and <code>b</code> (test, 200 rows): <code>size</code>, <code>price</code>, <code>days</code> (how long until a plant was sold).</p>
<ol><li><code>knn(x, k, cols)</code>: a function that predicts <code>days</code> for <b>one</b> row <code>x</code> (a Series) from <code>a</code>: scale with mean and standard deviation from <code>a</code>, Euclidean distance over <code>cols</code>, mean of the k nearest.</li><li><code>mae_raw</code>: the MAE on <code>b</code> with <code>KNeighborsRegressor(10)</code> <b>without</b> scaling, columns <code>size</code> and <code>price</code>.</li><li><code>mae_scaled</code>: the same with <code>StandardScaler</code> in a pipeline.</li><li><code>best_k</code>: the k of 1, 3, 5, 10, 20, 40, 80 with the smallest MAE in <code>cross_val_score</code> on <code>a</code> (5 folds, scaled, <code>KFold(5, shuffle=True, random_state=0)</code>).</li><li><code>noisy</code>: like <code>mae_scaled</code>, but with 20 additional random columns (the notebook has already prepared <code>a2</code> and <code>b2</code>).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2121)
def _mk(n):
    s = _r.uniform(5, 30, n); q = _r.uniform(4, 400, n); return _p.DataFrame({"size": s.round(1), "price": q.round(2), "days": (18 + 14 * _n.sin(s / 4) + .02 * q + _r.normal(0, 4, n)).round(1)})
a, b = _mk(300), _mk(200)
_c = [f"n{i}" for i in range(20)]; a2 = a.join(_p.DataFrame(_r.normal(size=(300, 20)), columns=_c)); b2 = b.join(_p.DataFrame(_r.normal(size=(200, 20)), columns=_c))`,
      cells: [`import numpy as np, pandas as pd
from sklearn.model_selection import KFold, cross_val_score
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
cols = ["size", "price"]
a.head(3)`, ``],
      goals: [
      { t: 'Built by hand', py: `m_ = make_pipeline(StandardScaler(), KNeighborsRegressor(7)).fit(a[cols], a.days); assert near([knn(b.iloc[i], 7, cols) for i in range(5)], m_.predict(b[cols].iloc[:5]).tolist(), 1e-6), "Scale <code>x</code> with the mean and spread of <code>a</code>, too."` },
      { t: 'With and without scaling', py: `e_ = lambda m: (m.fit(a[cols], a.days).predict(b[cols]) - b.days).abs().mean(); assert near(mae_raw, e_(KNeighborsRegressor(10))) and near(mae_scaled, e_(make_pipeline(StandardScaler(), KNeighborsRegressor(10)))) and mae_scaled < mae_raw, "The price runs from 4 to 400, the size only from 5 to 30."` },
      { t: 'The best k', py: `f_ = lambda k: -cross_val_score(make_pipeline(StandardScaler(), KNeighborsRegressor(k)), a[cols], a.days, cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); assert best_k == min([1, 3, 5, 10, 20, 40, 80], key=f_), "<code>min(ks, key=error)</code>"` },
      { t: 'Twenty useless columns', py: `c_ = [c for c in a2.columns if c != "days"]; assert near(noisy, (make_pipeline(StandardScaler(), KNeighborsRegressor(10)).fit(a2[c_], a2.days).predict(b2[c_]) - b2.days).abs().mean()) and noisy > mae_scaled * 1.2, "All columns except <code>days</code>"` }
    ],
      hint: '<code>z = (a[cols] - a[cols].mean()) / a[cols].std(ddof=0)</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.model_selection import KFold, cross_val_score
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
cols = ["size", "price"]
# %%
def knn(x, k, cols):
    m, s = a[cols].mean(), a[cols].std(ddof=0)
    dist = np.sqrt((((a[cols] - m) / s - (x[cols] - m) / s).astype(float) ** 2).sum(axis=1))
    return a.loc[dist.nsmallest(k).index, "days"].mean()
def scaled(k):
    return make_pipeline(StandardScaler(), KNeighborsRegressor(k))
def mae(m, a=a, b=b, cols=cols):
    return (m.fit(a[cols], a["days"]).predict(b[cols]) - b["days"]).abs().mean()

mae_raw, mae_scaled = mae(KNeighborsRegressor(10)), mae(scaled(10))
def cv(k):
    return -cross_val_score(scaled(k), a[cols], a["days"], cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean()

best_k = min([1, 3, 5, 10, 20, 40, 80], key=cv)
noisy = mae(scaled(10), a2, b2, [c for c in a2.columns if c != "days"])
mae_raw, mae_scaled, best_k, noisy`
    },
    {
      id: 'neighbours-2',
      title: 'Outside the known world',
      instructions: `<p>All 300 plants cost between $4 and $400. What does kNN say about one for $2,000?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'An error', why: 'It always gives an answer, and that is the dangerous part.' },
      { text: 'Correspondingly more', why: 'This would be a line. kNN can\'t continue a trend.' },
      { text: 'The same as for one for about $400', why: 'Yes. It asks the nearest ones, and they are all at the edge. It never leaves what it has seen.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does kNN learn in training?', options: ['A formula', 'Weights', 'Nothing, it remembers all the cases', 'Thresholds'], answer: 2, explain: 'The work is done when predicting.' },
    { q: 'Which k is most likely to overfit?', options: ['1', '10', '100', 'All rows'], answer: 0, explain: 'One single, chance neighbour decides.' },
    { q: 'Why does kNN suffer from many useless columns?', options: ['It gets slower', 'The distances contain more and more noise, and the wrong ones become neighbours', 'It forgets', 'It sets them to zero'], answer: 1, explain: 'It can\'t ignore columns.' }
  ],
  project:
  {
    id: 'neighbours-p',
    title: 'More like this',
    instructions: `<p>Build "similar products" for the shop with the 37 products.</p>
<ol><li><code>F</code>: a table (index = <code>product</code>): the columns <code>log_price</code> (logarithm of the price), <code>margin</code> ((price − cost) / price), and one 0/1 column per <code>category</code>.</li><li><code>Z</code>: scale <code>log_price</code> and <code>margin</code>. Multiply the category columns by 0.7: a different category should count, but not outweigh everything else.</li><li><code>similar(name, n=3)</code>: the names of the n nearest other products, as a list.</li><li><code>S</code>: a DataFrame with one row per product and the three suggestions as columns.</li><li><code>same_cat</code>: in how many percent of the 111 suggestions is the category the same?</li><li><code>most</code>: which product is suggested most often?</li></ol>`,
    kind: 'nb',
    data: ['products'],
    cells: [`import numpy as np, pandas as pd
p = pd.read_csv("data/products.csv")
p.head(3)`, ``],
    goals: [
    { t: 'The features', py: `assert list(F.index) == p["product"].tolist() and near(F["log_price"].tolist(), np.log(p.price).tolist()) and near(F["margin"].tolist(), ((p.price - p.cost) / p.price).tolist()) and F.shape == (37, 2 + p.category.nunique()), "<code>pd.get_dummies(p[\\"category\\"], dtype=float)</code>"` },
    { t: 'Scaled', py: `assert abs(Z["log_price"].mean()) < 1e-9 and near(Z.iloc[:, 2:].to_numpy().max(), .7), "(x − mean) / standard deviation, and the dummies times 0.7"` },
    { t: 'Three similar ones', py: `from sklearn.neighbors import NearestNeighbors
i_ = NearestNeighbors(n_neighbors=4).fit(Z.to_numpy()).kneighbors(Z.to_numpy())[1]; assert all(set(similar(n)) == set(Z.index[i_[k][1:]]) for k, n in list(enumerate(Z.index))[:12]) and "Monstera" not in similar("Monstera"), "Leave out the product itself: <code>dist.drop(name).nsmallest(n)</code>"` },
    { t: 'The table', py: `cat_ = p.set_index("product").category; assert S.shape == (37, 3) and near(same_cat, 100 * np.mean([[cat_[x] == cat_[n] for x in S.loc[n]] for n in S.index]), .01) and most == S.stack().value_counts().index[0] or S.stack().value_counts()[most] == S.stack().value_counts().max(), "<code>S.stack().value_counts()</code>"` }
  ],
    hint: '<code>dist = np.sqrt(((Z - Z.loc[name]) ** 2).sum(axis=1))</code>',
    solution: `# %%
import numpy as np, pandas as pd
p = pd.read_csv("data/products.csv")
# %%
F = pd.DataFrame({"log_price": np.log(p["price"]), "margin": (p["price"] - p["cost"]) / p["price"]})
F = F.join(pd.get_dummies(p["category"], dtype=float)).set_index(p["product"])
num = ["log_price", "margin"]
Z = F.copy()
Z[num] = (F[num] - F[num].mean()) / F[num].std()
Z[F.columns.drop(num)] *= 0.7
def similar(name, n=3):
    dist = np.sqrt(((Z - Z.loc[name]) ** 2).sum(axis=1))
    return dist.drop(name).nsmallest(n).index.tolist()

S = pd.DataFrame({name: similar(name) for name in Z.index}).T
cat = p.set_index("product")["category"]
same_cat = 100 * np.mean([[cat[x] == cat[n] for x in S.loc[n]] for n in S.index])
most = S.stack().value_counts().index[0]
print(round(same_cat), most)
S.head(5)`
  }
});
