window.LESSONS.push({
  id: 'other-clusters',
  title: 'Other ways to group',
  summary: 'Hierarchical clustering and HDBSCAN.',
  sections: [
    {
      heading: 'Three ideas of a group',
      html: `
<ul><li><b>K-means:</b> a group is what lies round a centre.</li><li><b>Hierarchical:</b> a group is what is joined early. Everybody starts alone, then the two nearest are joined, again and again, until all are together. The history is a tree (<b>dendrogram</b>), and you can cut it at any height.</li><li><b>Density (HDBSCAN):</b> a group is a crowded place, separated from others by empty space. It may have any shape. Whoever stands alone in the empty space belongs to <b>no</b> group.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>The agreement (<b>adjusted Rand index</b>) is 1 for the same groups and about 0 for chance.</p>
`,
      examples: [
        { caption: 'Two moons', kind: 'cell', lang: 'python', code: `import numpy as np
from sklearn.cluster import AgglomerativeClustering, HDBSCAN, KMeans
from sklearn.datasets import make_moons
from sklearn.metrics import adjusted_rand_score
X, true = make_moons(400, noise=0.06, random_state=0)
for name, m in [("k-means", KMeans(2, n_init=10, random_state=0)), ("hierarchical (ward)", AgglomerativeClustering(2)),
                ("hierarchical (single)", AgglomerativeClustering(2, linkage="single")), ("HDBSCAN", HDBSCAN(min_cluster_size=20, copy=True))]:
    g = m.fit_predict(X)
    print(f"{name:<22} agreement {adjusted_rand_score(true, g):.2f}")`, out: [{"k":"text","v":"k-means                agreement 0.27\nhierarchical (ward)    agreement 0.24\nhierarchical (single)  agreement 1.00\nHDBSCAN                agreement 0.99\n"}] }
      ]
    },
    {
      heading: 'Which one, when?',
      html: `
<div class="tbl"><table><tr><th>method</th><th>needs from you</th><th>strength</th><th>weakness</th></tr><tr><td>k-means</td><td>the number k</td><td>fast, easy to explain</td><td>only round groups, everybody must join</td></tr><tr><td>hierarchical</td><td>the height of the cut</td><td>shows all levels: types, sub-types</td><td>slow from about 20,000 rows</td></tr><tr><td>HDBSCAN</td><td>the smallest size of a group</td><td>any shape, recognises outliers</td><td>many columns make everything equally sparse</td></tr></table></div>
<p>With the hierarchical method you choose how to measure the distance between two <b>groups</b>: <code>ward</code> (compact groups, a good start), <code>average</code>, <code>complete</code>, or <code>single</code> (long chains).</p>
<div class="ds-slot" data-i="0"></div>
<p>A large jump in the heights is a good place to cut.</p>
`,
      examples: [
        { caption: 'A dendrogram cut at two heights', kind: 'cell', lang: 'python', code: `import pandas as pd
from scipy.cluster.hierarchy import fcluster, linkage
h = pd.read_csv("data/habits.csv").set_index("customer")
Z = ((h - h.mean()) / h.std()).to_numpy()
L = linkage(Z, "ward")
print("the last five joints happen at the heights", L[-5:, 2].round(0))
for k in [2, 4]:
    print(k, "groups:", np.bincount(fcluster(L, k, "maxclust"))[1:])`, out: [{"k":"text","v":"the last five joints happen at the heights [11. 12. 29. 48. 57.]\n2 groups: [ 90 530]\n4 groups: [ 90 230 160 140]\n"}] }
      ],
      tip: 'HDBSCAN marks outliers with −1. That is not a group. Don\'t calculate a mean from it.'
    }
  ],
  exercises: [
    {
      id: 'other-clusters-1',
      title: 'The right tool',
      instructions: `<p>Three tables with <code>x</code> and <code>y</code>: <code>A</code>, <code>B</code>, <code>C</code>, each with the <code>true</code> groups.</p>
<ol><li><code>run(d, m)</code>: fits the method <code>m</code> to <code>x</code> and <code>y</code> and returns the <code>adjusted_rand_score</code> against <code>true</code>.</li><li><code>T</code>: a table: rows <code>A</code>, <code>B</code>, <code>C</code>; columns <code>kmeans</code> (<code>KMeans(k, n_init=10, random_state=0)</code>), <code>ward</code> (<code>AgglomerativeClustering(k)</code>), <code>density</code> (<code>HDBSCAN(min_cluster_size=15, copy=True)</code>). k = the number of true groups (without −1).</li><li><code>winner</code>: a dictionary: table to the best method.</li><li><code>outliers</code>: how many points does HDBSCAN report as outliers in <code>C</code>?</li><li>Draw the three tables side by side, coloured by <code>true</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2431)
_t = _n.repeat([0, 1, 2], 100); A = _p.DataFrame({"x": _n.array([0, 4.2, 2.1])[_t] + _r.normal(0, .85, 300), "y": _n.array([0, 0, 3.6])[_t] + _r.normal(0, .85, 300), "true": _t})
_t = _n.repeat([0, 1], 150); _w = _r.uniform(0, 2 * _n.pi, 300); _q = _n.where(_t == 0, 1, 3.4); B = _p.DataFrame({"x": _q * _n.cos(_w) + _r.normal(0, .15, 300), "y": _q * _n.sin(_w) + _r.normal(0, .15, 300), "true": _t})
_t = _n.r_[_n.zeros(120, int), _n.ones(120, int), -_n.ones(40, int)]; C = _p.DataFrame({"x": _n.r_[_r.normal(0, .4, 120), _r.normal(4, .4, 120), _r.uniform(-4, 8, 40)], "y": _n.r_[_r.normal(0, .4, 120), _r.normal(1, .4, 120), _r.uniform(-5, 6, 40)], "true": _t})`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import AgglomerativeClustering, HDBSCAN, KMeans
from sklearn.metrics import adjusted_rand_score
tables = {"A": A, "B": B, "C": C}`, ``],
      goals: [
      { t: 'One run', py: `assert near(run(A, KMeans(3, n_init=10, random_state=0)), adjusted_rand_score(A["true"], KMeans(3, n_init=10, random_state=0).fit_predict(A[["x", "y"]]))), "<code>adjusted_rand_score(d[\\"true\\"], m.fit_predict(d[[\\"x\\", \\"y\\"]]))</code>"` },
      { t: 'Nine runs', py: `assert T.shape == (3, 3) and near(T.loc["B", "density"], run(B, HDBSCAN(min_cluster_size=15, copy=True))) and near(T.loc["C", "ward"], run(C, AgglomerativeClustering(2))), "k is 3, 2 and 2"` },
      { t: 'The winners', py: `assert winner == T.idxmax(axis=1).to_dict() and winner["B"] == "density" and outliers == (HDBSCAN(min_cluster_size=15, copy=True).fit_predict(C[["x", "y"]]) == -1).sum(), "<code>T.idxmax(axis=1).to_dict()</code>. Outliers have the label −1."` },
      { t: 'The picture', py: `assert len(axes) >= 3, "<code>fig, ax = plt.subplots(1, 3)</code>"` }
    ],
      hint: '<code>k = d.loc[d["true"] &gt;= 0, "true"].nunique()</code>',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import AgglomerativeClustering, HDBSCAN, KMeans
from sklearn.metrics import adjusted_rand_score
tables = {"A": A, "B": B, "C": C}
# %%
def run(d, m):
    return adjusted_rand_score(d["true"], m.fit_predict(d[["x", "y"]]))

rows = {}
fig, ax = plt.subplots(1, 3, figsize=(8, 2.8))
for i, (name, d) in enumerate(tables.items()):
    k = d.loc[d["true"] >= 0, "true"].nunique()
    rows[name] = {"kmeans": run(d, KMeans(k, n_init=10, random_state=0)), "ward": run(d, AgglomerativeClustering(k)),
                  "density": run(d, HDBSCAN(min_cluster_size=15, copy=True))}
    ax[i].scatter(d["x"], d["y"], c=d["true"], s=8); ax[i].set_title(name)
T = pd.DataFrame(rows).T
winner = T.idxmax(axis=1).to_dict()
outliers = int((HDBSCAN(min_cluster_size=15, copy=True).fit_predict(C[["x", "y"]]) == -1).sum())
print(winner, outliers)
T.round(2)`
    },
    {
      id: 'other-clusters-2',
      title: '38% outliers',
      instructions: `<p>HDBSCAN assigns 38% of your customers to no group. Is that a failure?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Not necessarily: perhaps 38% really are in between. Whether this is a problem depends on the use', why: 'Yes. For letters to everybody, k-means may fit better.' },
      { text: 'Yes, the smallest group size is wrong', why: 'Try it out, but it may also simply be true.' },
      { text: 'Yes, everybody must belong somewhere', why: 'Is that true for your question?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which method can say "this point belongs nowhere"?', options: ['K-means', 'Hierarchical (ward)', 'HDBSCAN', 'None'], answer: 2, explain: 'With the label −1.' },
    { q: 'What does a dendrogram show?', options: ['The number of rows', 'Who was joined with whom, and at which distance', 'The mean of the groups', 'The error'], answer: 1, explain: 'You can cut it at any height.' },
    { q: 'Two groups lie inside each other like two rings. Which method fails?', options: ['K-means', 'HDBSCAN', 'Hierarchical with single linkage', 'All succeed'], answer: 0, explain: 'It needs round groups next to each other.' }
  ],
  project:
  {
    id: 'other-clusters-p',
    title: 'A family tree of products',
    instructions: `<p>Omar wants an overview of the 37 products as a tree: large families, and small ones inside them.</p>
<ol><li><code>F</code>: index = <code>product</code>: <code>log_price</code> (logarithm), <code>margin</code> ((price − cost) / price), both scaled to standard deviation 1, and one 0/1 column per <code>category</code>, multiplied by 0.8.</li><li><code>L</code>: <code>linkage(F, "ward")</code>.</li><li>Draw the dendrogram (<code>dendrogram(L, labels=list(F.index), orientation="right")</code>, figure about 6 × 8).</li><li><code>big</code>: 3 families, <code>small</code>: 8 families (<code>fcluster(L, k, "maxclust")</code>), both as a Series with the index <code>product</code>.</li><li><code>nested</code>: <code>True</code> if every small family lies completely in one large one. (With a tree, it has to.)</li><li><code>families</code>: a dictionary: number of the large family to a list of its three most expensive products.</li></ol>`,
    kind: 'nb',
    data: ['products'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy.cluster.hierarchy import dendrogram, fcluster, linkage
p = pd.read_csv("data/products.csv")`, ``],
    goals: [
    { t: 'The features', py: `assert F.shape == (37, 2 + p.category.nunique()) and near(F.iloc[:, 0].std(), 1, .03) and near(F.iloc[:, 2:].to_numpy().max(), .8), "Two scaled columns, then the dummies times 0.8"` },
    { t: 'The tree', py: `assert np.shape(L) == (36, 4) and near(L[-1, 2], linkage(F, "ward")[-1, 2], 1e-6) and len(axes) >= 1, "<code>linkage(F, \\"ward\\")</code>, <code>dendrogram(L, ...)</code>"` },
    { t: 'Large and small', py: `assert big.nunique() == 3 and small.nunique() == 8 and list(big.index) == list(F.index) and nested == bool((big.groupby(small).nunique() == 1).all()) and nested, "<code>big.groupby(small).nunique()</code> must be 1 everywhere."` },
    { t: 'The families', py: `pr_ = p.set_index("product").price; assert set(families) == set(big.unique()) and all(set(v) == set(pr_[big.index[big == k]].nlargest(3).index) for k, v in families.items()), "<code>nlargest(3)</code> of the prices per family"` }
  ],
    hint: '<code>pd.Series(fcluster(L, 3, "maxclust"), F.index)</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy.cluster.hierarchy import dendrogram, fcluster, linkage
p = pd.read_csv("data/products.csv")
# %%
num = pd.DataFrame({"log_price": np.log(p["price"]), "margin": (p["price"] - p["cost"]) / p["price"]})
F = (num / num.std()).join(pd.get_dummies(p["category"], dtype=float) * 0.8).set_index(p["product"])
L = linkage(F, "ward")
fig, ax = plt.subplots(figsize=(6, 8))
dendrogram(L, labels=list(F.index), orientation="right", ax=ax)
big, small = [pd.Series(fcluster(L, k, "maxclust"), F.index) for k in (3, 8)]
nested = bool((big.groupby(small).nunique() == 1).all())
price = p.set_index("product")["price"]
families = {int(k): price[big.index[big == k]].nlargest(3).index.tolist() for k in big.unique()}
print(nested, big.value_counts().to_dict())
families`
  }
});
