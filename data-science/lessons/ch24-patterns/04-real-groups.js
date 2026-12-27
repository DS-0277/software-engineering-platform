window.LESSONS.push({
  id: 'real-groups',
  title: 'Are the groups real?',
  summary: 'Stability, usefulness, naming them honestly.',
  sections: [
    {
      heading: 'It always finds something',
      html: `
<p>Give k-means pure noise and ask for four groups. You get four groups, with neat centres and nice colours. Not a word that there is nothing there.</p>
<p>So you need tests of your own:</p>
<ol><li><b>Against noise:</b> is the silhouette clearly better than for data without structure?</li><li><b>Stability:</b> do you find the same groups in another sample?</li><li><b>Another method:</b> does it see something similar?</li><li><b>An outside column:</b> do the groups differ in something that you did <b>not</b> use for grouping?</li><li><b>Use:</b> does anybody do something differently because of it?</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>The trick with <b>shuffled columns</b> is good: each column keeps its distribution, but all connections are destroyed. Whatever is found there was never a group of customers.</p>
`,
      examples: [
        { caption: 'Noise with four groups', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
rng = np.random.default_rng(244)
h = pd.read_csv("data/habits.csv").set_index("customer")
Z = ((h - h.mean()) / h.std()).to_numpy()
def sil(X): return silhouette_score(X, KMeans(4, n_init=5, random_state=0).fit_predict(X))
print("the real customers:", round(float(sil(Z)), 2))
shuffled = [float(sil(np.column_stack([rng.permutation(c) for c in Z.T]))) for _ in range(5)]
print("shuffled columns:  ", np.round(shuffled, 2))`, out: [{"k":"text","v":"the real customers: 0.6\nshuffled columns:   [0.19 0.19 0.19 0.19 0.19]\n"}] }
      ]
    },
    {
      heading: 'The stability test',
      html: `
<p>Draw two samples, group each one, and apply <b>both</b> solutions to the same customers. If they agree (adjusted Rand index near 1), the groups are solid. If they are different each time, the method has cut up a cloud at random.</p>
`
    },
    {
      heading: 'Not types, but slices',
      html: `
<p>Often there are no gaps at all, only a cloud without borders. Grouping it can still be useful (like S, M and L for clothes). Then say so: "We cut the customers into four slices", not "we have discovered four types".</p>
<p>And be careful with <b>names</b>. "Bargain hunters" is a judgement that nobody gets rid of again. "Buys mostly with a discount" says what was measured.</p>
`,
      tip: 'Sentence for the report: "The groups describe what these customers did last year. They don\'t say who they are."'
    }
  ],
  exercises: [
    {
      id: 'real-groups-1',
      title: 'Cluster pure noise',
      instructions: `<p><code>N</code> (500 rows, 5 columns) is pure noise, <code>G</code> contains real groups. Both are arrays.</p>
<ol><li><code>sil(X, k)</code>: the silhouette of <code>KMeans(k, n_init=5, random_state=0)</code>.</li><li><code>T</code>: a table: index k = 2 to 6, columns <code>noise</code> and <code>groups</code>.</li><li><code>stab(X, k, seed)</code>: draw two random halves without overlap (<code>rng = np.random.default_rng(seed)</code>, <code>rng.permutation</code>), fit k-means on each half (<code>n_init=5, random_state=0</code>), predict both on <b>all</b> rows, and return the adjusted Rand index.</li><li><code>S</code>: a Series with the mean of <code>stab(X, 3, seed)</code> for seeds 0 to 9: <code>noise</code> and <code>groups</code>.</li><li><code>null</code>: for <code>G</code>: 10 silhouettes (k = 3) of shuffled columns (seeds 0 to 9). <code>real</code>: is the one of <code>G</code> above all of them?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
_r = _n.random.default_rng(2441); N = _r.normal(size=(500, 5)); _c = _r.normal(0, 2.0, (3, 5)); G = _c[_r.integers(0, 3, 500)] + _r.normal(size=(500, 5))`,
      cells: [`import numpy as np, pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score`, ``],
      goals: [
      { t: 'Silhouettes', py: `assert T.shape == (5, 2) and near(T.loc[4, "noise"], silhouette_score(N, KMeans(4, n_init=5, random_state=0).fit_predict(N)), .01) and T["groups"].idxmax() == 3, "One row per k"` },
      { t: 'The function for stability', py: `assert -.2 < stab(N, 3, 1) < .9 and stab(G, 3, 1) > .85, "<code>m1.predict(X)</code> and <code>m2.predict(X)</code>, then <code>adjusted_rand_score</code>"` },
      { t: 'Solid or random?', py: `assert S["groups"] > S["noise"] + .3, "The mean of ten seeds"` },
      { t: 'Against shuffled columns', py: `assert len(null) == 10 and max(null) < T.loc[3, "groups"] and real == True, "<code>np.column_stack([rng.permutation(c) for c in G.T])</code>"` }
    ],
      hint: '<code>i = rng.permutation(len(X)); a, b = X[i[:n]], X[i[n:]]</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score
# %%
def fit(X, k):
    return KMeans(k, n_init=5, random_state=0).fit(X)
def sil(X, k):
    return silhouette_score(X, fit(X, k).labels_)

T = pd.DataFrame({"noise": [sil(N, k) for k in range(2, 7)], "groups": [sil(G, k) for k in range(2, 7)]}, index=range(2, 7))
def stab(X, k, seed):
    i = np.random.default_rng(seed).permutation(len(X))
    half = len(X) // 2
    return adjusted_rand_score(fit(X[i[:half]], k).predict(X), fit(X[i[half:]], k).predict(X))

S = pd.Series({"noise": np.mean([stab(N, 3, s) for s in range(10)]), "groups": np.mean([stab(G, 3, s) for s in range(10)])})
null = []
for s in range(10):
    rng = np.random.default_rng(s)
    null.append(sil(np.column_stack([rng.permutation(c) for c in G.T]), 3))
real = bool(sil(G, 3) > max(null))
print(S.round(2).to_dict(), real, np.round(max(null), 2))
T.round(2)`
    },
    {
      id: 'real-groups-2',
      title: 'Three groups that nobody uses',
      instructions: `<p>Your three customer groups are stable and clearly separated. But all three get the same letter, the same prices and the same offers. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Publish them, they are real', why: 'Real, yes. And then?' },
      { text: 'They are true, but worthless for now. First ask: what would we do differently?', why: 'Yes. Perhaps other columns lead to groups that fit a decision.' },
      { text: 'Look for more groups', why: 'More of something unused.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'You shuffle each column on its own and group again. What does this show?', options: ['A better grouping', 'How good groups look when there are no connections at all', 'Which column is important', 'The true number of groups'], answer: 1, explain: 'The benchmark for "nothing there".' },
    { q: 'Two halves of the data lead to completely different groups. What does this mean?', options: ['Two kinds of customers', 'The groups aren\'t stable, so they are probably chance', 'k is too small', 'A good result'], answer: 1, explain: 'Don\'t build anything on it.' },
    { q: 'Which name for a group is the most honest?', options: ['"Bargain hunters"', '"Problem customers"', '"Buys over half with a discount"', '"Type C personalities"'], answer: 2, explain: 'Name what was measured.' }
  ],
  project:
  {
    id: 'real-groups-p',
    title: 'Prove it',
    instructions: `<p>Prove (or disprove) that the four customer types from <code>habits.csv</code> are real.</p>
<ol><li><code>Z</code> (scaled), <code>labels</code> (k-means, k = 4, <code>n_init=10, random_state=0</code>).</li><li><code>evidence</code>: a dictionary with</li></ol>
<p>   <code>silhouette</code>, <code>shuffled</code> (the largest of 10 silhouettes with shuffled columns, seeds 0 to 9), <code>stability</code> (mean of 10 splits into halves as in the lab), <code>other_method</code> (adjusted Rand index against <code>AgglomerativeClustering(4)</code>).</p>
<ol><li><code>outside</code>: did we use <code>year_spend</code> for grouping? Repeat the grouping <b>without</b> it (<code>labels5</code>, five columns), and calculate the share of the variance of <code>year_spend</code> that the groups explain: 1 − (sum of squares within the groups) / (total sum of squares).</li><li><code>verdict</code>: <code>"types"</code> or <code>"slices"</code>. <code>report</code>: two sentences with at least two numbers.</li></ol>`,
    kind: 'nb',
    data: ['habits'],
    cells: [`import numpy as np, pandas as pd
from sklearn.cluster import AgglomerativeClustering, KMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score
from sklearn.preprocessing import StandardScaler
h = pd.read_csv("data/habits.csv").set_index("customer")`, ``, `verdict, report = "", ""`],
    goals: [
    { t: 'Four pieces of evidence', py: `z_ = StandardScaler().fit_transform(h); l_ = KMeans(4, n_init=10, random_state=0).fit_predict(z_); assert near(evidence["silhouette"], silhouette_score(z_, l_), .005) and evidence["shuffled"] < evidence["silhouette"] - .2 and evidence["stability"] > .9 and near(evidence["other_method"], adjusted_rand_score(l_, AgglomerativeClustering(4).fit_predict(z_)), .01), "All with the six scaled columns"` },
    { t: 'An outside column', py: `q = h.drop(columns="year_spend"); l_ = KMeans(4, n_init=10, random_state=0).fit_predict(StandardScaler().fit_transform(q)); w_ = h.year_spend.groupby(l_).transform("mean"); assert near(outside, 1 - ((h.year_spend - w_) ** 2).sum() / ((h.year_spend - h.year_spend.mean()) ** 2).sum(), .01), "<code>h[\\"year_spend\\"].groupby(labels5).transform(\\"mean\\")</code>"` },
    { t: 'The verdict', py: `assert verdict == "types" and sum(c.isdigit() for c in report) >= 3, "What speaks for it, with numbers?"` }
  ],
    hint: 'Take over the functions <code>fit</code> and <code>stab</code> from the lab.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.cluster import AgglomerativeClustering, KMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score
from sklearn.preprocessing import StandardScaler
h = pd.read_csv("data/habits.csv").set_index("customer")
# %%
Z = StandardScaler().fit_transform(h)
def fit(X):
    return KMeans(4, n_init=10, random_state=0).fit(X)

labels = fit(Z).labels_
shuffled, stability = [], []
for s in range(10):
    rng = np.random.default_rng(s)
    X = np.column_stack([rng.permutation(c) for c in Z.T])
    shuffled.append(silhouette_score(X, fit(X).labels_))
    i = rng.permutation(len(Z))
    stability.append(adjusted_rand_score(fit(Z[i[:310]]).predict(Z), fit(Z[i[310:]]).predict(Z)))
evidence = {"silhouette": silhouette_score(Z, labels), "shuffled": max(shuffled), "stability": np.mean(stability),
            "other_method": adjusted_rand_score(labels, AgglomerativeClustering(4).fit_predict(Z))}
labels5 = fit(StandardScaler().fit_transform(h.drop(columns="year_spend"))).labels_
y = h["year_spend"]
within = ((y - y.groupby(labels5).transform("mean")) ** 2).sum()
outside = 1 - within / ((y - y.mean()) ** 2).sum()
print({k: round(float(v), 2) for k, v in evidence.items()}, round(outside, 2))
# %%
verdict = "types"
report = f"The four groups are well separated (silhouette {evidence['silhouette']:.2f}, with shuffled data only {evidence['shuffled']:.2f}), and two halves of the customers lead to the same groups (agreement {evidence['stability']:.2f}). Even without looking at the yearly spending, they explain {outside:.0%} of its differences."`
  }
});
