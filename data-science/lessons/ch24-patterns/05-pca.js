window.LESSONS.push({
  id: 'pca',
  title: 'Fewer dimensions',
  summary: 'Principal components.',
  sections: [
    {
      heading: 'A good shadow',
      html: `
<p>Hold a watering can in front of a lamp. From the side, the shadow shows everything: handle, spout, body. From the front, only a round blob. Both shadows have two dimensions instead of three, but one tells you much more.</p>
<p><b>Principal component analysis</b> (PCA) looks for the direction from which the shadow is the <b>widest</b>, that is, with the most variance. That's component 1. Component 2 is the best direction at right angles to it, and so on.</p>
<div class="ds-slot" data-i="0"></div>
<p>The <b>loadings</b> say how a component is made up. PC1 is large if basket, tools, items and yearly spending are large: "buys big". PC2 separates those who come often from those who order online.</p>
`,
      examples: [
        { caption: 'Six columns, two components', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.decomposition import PCA
h = pd.read_csv("data/habits.csv").set_index("customer")
Z = (h - h.mean()) / h.std()
pca = PCA().fit(Z)
print("share of the variance:", pca.explained_variance_ratio_.round(2))
print(pd.DataFrame(pca.components_[:2].T, index=h.columns, columns=["PC1", "PC2"]).round(2))`, out: [{"k":"text","v":"share of the variance: [0.49 0.34 0.1  0.04 0.02 0.01]\n                  PC1   PC2\nvisits_a_month   0.08  0.64\nbasket           0.44 -0.35\nshare_online    -0.07 -0.58\nshare_tools      0.53  0.14\nitems_per_order  0.50 -0.26\nyear_spend       0.52  0.22\n"}] }
      ]
    },
    {
      heading: 'What it is good for',
      html: `
<ul><li><b>Seeing:</b> draw many columns in two dimensions.</li><li><b>Tidying up:</b> 40 columns that all measure something similar become 3 to 5 independent ones.</li><li><b>Before other methods:</b> distances work better in 5 dimensions than in 50.</li><li><b>Finding connections:</b> loadings show which columns move together.</li></ul>
`
    },
    {
      heading: 'Traps',
      html: `
<ol><li><b>Scale first</b>, otherwise the column with the largest numbers wins.</li><li>PCA only knows <b>straight</b> directions. It can't unroll a spiral.</li><li>A lot of variance isn't the same as <b>important</b>. What separates your groups may be in component 5.</li><li>The sign is arbitrary: PC1 and −PC1 are the same.</li><li>Don't give components grand names. "PC1 = quality of life" is a claim, not a result.</li></ol>
`,
      tip: 'How many components? As many as are needed for about 80 to 90% of the variance, or up to the kink in the curve. For prediction: by cross-validation.'
    }
  ],
  exercises: [
    {
      id: 'pca-1',
      title: 'Find the best direction',
      instructions: `<p><code>X</code> holds 400 plants with <code>height</code>, <code>width</code>, <code>leaves</code>, <code>weight</code> (all go together) and <code>ph</code> (separate).</p>
<ol><li><code>Z</code>: scaled (DataFrame, mean 0, standard deviation 1 with <code>ddof=0</code>).</li><li><code>var(a)</code>: for two columns <code>Z[["height", "width"]]</code>: the variance of the shadow in the direction of the angle a (degrees): <code>cos(a) · height + sin(a) · width</code>.</li><li><code>best_angle</code>: the angle from 0 to 179 with the largest variance.</li><li><code>pca</code>: a <code>PCA()</code> on all five columns. <code>share</code>: the cumulative share of the variance (array). <code>need</code>: how many components for at least 90%?</li><li><code>main</code>: the names of the columns whose loading in PC1 is above 0.3 in size.</li><li><code>scores</code>: a DataFrame with <code>pc1</code> and <code>pc2</code> for all plants. Draw it.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2451); _s = _r.normal(size=400); X = _p.DataFrame({"height": (40 + 9 * _s + _r.normal(0, 3, 400)).round(1), "width": (25 + 5 * _s + _r.normal(0, 2, 400)).round(1), "leaves": (30 + 7 * _s + _r.normal(0, 4, 400)).round(0), "weight": (600 + 160 * _s + _r.normal(0, 60, 400)).round(0), "ph": _r.normal(6.5, .3, 400).round(2)})`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.decomposition import PCA
X.corr().round(2)`, ``],
      goals: [
      { t: 'Scaled', py: `assert near(Z.std(ddof=0).tolist(), [1] * 5) and abs(Z.mean()).max() < 1e-9, "<code>(X - X.mean()) / X.std(ddof=0)</code>"` },
      { t: 'The widest shadow', py: `r_ = np.radians(30); assert near(var(30), np.var(np.cos(r_) * Z.height + np.sin(r_) * Z.width), 1e-2) and best_angle in (44, 45, 46), "<code>np.radians(a)</code>. With two scaled columns that go together, it is 45°."` },
      { t: 'Components', py: `p_ = PCA().fit(Z).explained_variance_ratio_.cumsum(); assert near(list(share), p_.tolist(), 1e-6) and need == int((p_ < .9).sum()) + 1, "<code>pca.explained_variance_ratio_.cumsum()</code>"` },
      { t: 'What is in PC1?', py: `assert set(main) == {"height", "width", "leaves", "weight"}, "<code>np.abs(pca.components_[0]) &gt; 0.3</code>"` },
      { t: 'The map', py: `assert scores.shape == (400, 2) and near(scores["pc1"].abs().tolist()[:9], np.abs(PCA().fit_transform(Z)[:9, 0]).tolist(), 1e-6) and len(axes) >= 1, "<code>pca.transform(Z)[:, :2]</code>"` }
    ],
      hint: '<code>max(range(180), key=var)</code>',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.decomposition import PCA
# %%
Z = (X - X.mean()) / X.std(ddof=0)
def var(a):
    a = np.radians(a)
    return np.var(np.cos(a) * Z["height"] + np.sin(a) * Z["width"])

best_angle = max(range(180), key=var)
pca = PCA().fit(Z)
share = pca.explained_variance_ratio_.cumsum()
need = int((share < 0.9).sum()) + 1
main = Z.columns[np.abs(pca.components_[0]) > 0.3].tolist()
scores = pd.DataFrame(pca.transform(Z)[:, :2], columns=["pc1", "pc2"])
fig, ax = plt.subplots(figsize=(5, 3.2))
ax.scatter(scores["pc1"], scores["pc2"], s=8); ax.set_xlabel("PC1: size"); ax.set_ylabel("PC2: soil")
best_angle, share.round(2), need, main`
    },
    {
      id: 'pca-2',
      title: 'The disappointing map',
      instructions: `<p>You draw PC1 against PC2 for customers. The colours (left / stayed) are completely mixed up. Is prediction hopeless?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, PCA always finds the best separation', why: 'It looks for variance, not for separation.' },
      { text: 'Yes, there is no connection', why: 'PCA has never seen the target.' },
      { text: 'No. The two widest directions don\'t have to be the ones that separate the groups', why: 'Yes. It could be in PC4, or only a model sees it.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does the first principal component look for?', options: ['The column with the largest mean', 'The direction with the largest variance', 'The direction that separates the groups best', 'The most important column'], answer: 1, explain: 'The widest shadow.' },
    { q: 'PC1 explains 95% of the variance, and you forgot to scale. What has probably happened?', options: ['A wonderful result', 'The column with the largest numbers fills PC1 almost alone', 'The data are noise', 'PCA is broken'], answer: 1, explain: 'Look at the loadings.' },
    { q: 'Your loadings are all negative, those of your colleague all positive. Who is right?', options: ['You', 'Your colleague', 'Both, the sign is arbitrary', 'Nobody'], answer: 2, explain: 'The direction is the same line.' }
  ],
  project:
  {
    id: 'pca-p',
    title: 'Ten columns, a few ideas',
    instructions: `<p>Tess has a survey with 10 questions (1 to 7), 500 customers (<code>v</code>). Which ideas are behind it?</p>
<ol><li><code>R</code>: the correlation matrix. <code>Z</code>: scaled.</li><li><code>pca</code> with all components. <code>ev</code>: a Series with the shares of the variance (index 1 to 10). <code>n</code>: the number of components with a share above 10% (more than one column would have on average).</li><li><code>load</code>: a DataFrame of the loadings of the first <code>n</code> components (rows = questions).</li><li><code>groups</code>: a dictionary: for each component (1 to n) the list of the questions whose <b>largest</b> loading (in size) is in this component.</li><li><code>flipped</code>: the question that goes against the others of its component (another sign).</li><li><code>names</code>: a dictionary with a careful name for each component.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2452); _a, _b, _c = _r.normal(size=(3, 500)); _q = lambda s, k=1: _n.clip((4 + 1.25 * k * s + _r.normal(0, .75, 500)).round(0), 1, 7).astype(int)
v = _p.DataFrame({"staff_friendly": _q(_a), "advice_good": _q(_a), "felt_welcome": _q(_a), "waited_too_long": _q(_a, -1), "prices_fair": _q(_b), "good_offers": _q(_b), "worth_the_money": _q(_b), "wide_choice": _q(_c * .95), "fresh_plants": _q(_c * .95), "finds_everything": _q(_c * .95)})`,
    cells: [`import numpy as np, pandas as pd
from sklearn.decomposition import PCA
v.head(3)`, ``, `names = {}`],
    goals: [
    { t: 'Shares', py: `z_ = (v - v.mean()) / v.std(ddof=0); e_ = PCA().fit(z_).explained_variance_ratio_; assert near(ev.tolist(), e_.tolist(), 1e-6) and n == (e_ > .1).sum() == 3 and R.shape == (10, 10), "<code>pd.Series(pca.explained_variance_ratio_, range(1, 11))</code>"` },
    { t: 'Loadings', py: `assert load.shape == (10, 3) and near(np.abs(load.to_numpy()).max(), np.abs(PCA(3).fit((v - v.mean()) / v.std(ddof=0)).components_).max(), 1e-6), "<code>pca.components_[:n].T</code>"` },
    { t: 'Which question where?', py: `w_ = load.abs().idxmax(axis=1); assert all(set(groups[k]) == set(w_.index[w_ == k]) for k in groups) and len(groups) == 3 and flipped == "waited_too_long", "<code>load.abs().idxmax(axis=1)</code>"` },
    { t: 'Careful names', py: `assert len(names) == 3 and all(len(str(x)) > 3 for x in names.values()), "For example \\"contact with the staff\\""` }
  ],
    hint: 'Compare the signs within a component: <code>np.sign(load[1])</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.decomposition import PCA
# %%
R = v.corr()
Z = (v - v.mean()) / v.std(ddof=0)
pca = PCA().fit(Z)
ev = pd.Series(pca.explained_variance_ratio_, range(1, 11))
n = int((ev > 0.1).sum())
load = pd.DataFrame(pca.components_[:n].T, index=v.columns, columns=range(1, n + 1))
top = load.abs().idxmax(axis=1)
groups = {k: top.index[top == k].tolist() for k in load}
flipped = next(q for k, qs in groups.items() for q in qs if np.sign(load.loc[q, k]) != np.sign(load.loc[qs, k].sum()))
print(ev.round(2).tolist(), n, flipped, groups)
load.round(2)
# %%
names = {k: "questions about " + ", ".join(q.replace("_", " ") for q in qs[:2]) for k, qs in groups.items()}`
  }
});
