window.LESSONS.push({
  id: 'maps',
  title: 'Maps of many columns',
  summary: 't-SNE and UMAP, and what not to read in them.',
  sections: [
    {
      heading: 'Neighbours should stay neighbours',
      html: `
<p>Sometimes no shadow helps, because the structure is bent. <b>t-SNE</b> and <b>UMAP</b> do it differently: they place points on a sheet of paper so that whoever was a <b>near neighbour</b> in many dimensions is one on paper too. For everything else, they don't care much.</p>
<p>The results are the beautiful maps with coloured islands that you know from articles about genes, songs or texts.</p>
`
    },
    {
      heading: 'What you may read, and what not',
      html: `
<div class="tbl"><table><tr><th>in the map</th><th>can you trust it?</th></tr><tr><td>points in the same island</td><td>mostly: they were neighbours</td></tr><tr><td>the <b>size</b> of an island</td><td>no: dense and loose groups come out about the same size</td></tr><tr><td>the <b>distance</b> between islands</td><td>hardly: "far apart" may be chance</td></tr><tr><td>the number of islands</td><td>careful: with a small perplexity, noise breaks up into islands as well</td></tr><tr><td>the position, left or top</td><td>no meaning at all</td></tr></table></div>
`
    },
    {
      heading: 'Perplexity',
      html: `
<p>The most important dial: about how many neighbours does each point look at? Usually 5 to 50. Always try <b>several</b> values, and several starts. Only what appears in all the maps deserves your attention.</p>
<div class="ds-slot" data-i="0"></div>
<p>Five times as far away has become about twice as far on the map.</p>
`,
      examples: [
        { caption: 'Three groups in ten dimensions', kind: 'cell', lang: 'python', code: `import numpy as np
from sklearn.manifold import TSNE
rng = np.random.default_rng(246)
centre = np.zeros((3, 10)); centre[1, 0] = 8; centre[2, 0] = 40           # the third group is five times as far away
g = np.repeat([0, 1, 2], 60)
X = centre[g] + rng.normal(size=(180, 10))
M = TSNE(perplexity=20, random_state=0, init="pca").fit_transform(X)
c = np.array([M[g == k].mean(axis=0) for k in range(3)])
d = lambda a, b: np.linalg.norm(a - b)
print("true distances from the first group:", d(centre[0], centre[1]), d(centre[0], centre[2]))
print("on the map:", round(float(d(c[0], c[1])), 1), round(float(d(c[0], c[2])), 1))`, out: [{"k":"text","v":"true distances from the first group: 8.0 40.0\non the map: 35.8 72.4\n"}] }
      ]
    },
    {
      heading: 'How to work with maps',
      html: `
<ul><li>To <b>look</b>: Are there duplicates? Strange points? Does my colour (year, device, laboratory) form its own islands? That would be a sign of a problem in the data.</li><li><b>Never</b> to group: don't run k-means on the coordinates of the map. Group in the original (or after PCA) and only colour the map with it.</li><li>Never as a proof. The proof comes from Lesson 24.4.</li></ul>
<p>UMAP is faster than t-SNE and keeps a little more of the large picture. It isn't in this page; at home: <code>pip install umap-learn</code>. Everything in the table above applies to it too.</p>
`,
      tip: 'Write under every map: method, perplexity, and "distances and sizes have no meaning".'
    }
  ],
  exercises: [
    {
      id: 'maps-1',
      title: 'Two maps of the same data',
      instructions: `<p><code>X</code> holds 240 texts as 12 numbers each, <code>topic</code> (0 to 3) the true topic.</p>
<ol><li><code>M5</code> and <code>M30</code>: t-SNE maps with <code>perplexity</code> 5 and 30 (<code>random_state=0, init="pca"</code>).</li><li><code>pcs</code>: the first two principal components of <code>X</code> (array).</li><li><code>keep(M, k=10)</code>: the mean share of the 10 nearest neighbours in <code>X</code> that are also among the 10 nearest in <code>M</code>.</li><li><code>K</code>: a Series with <code>keep</code> for <code>pca</code>, <code>tsne5</code>, <code>tsne30</code>.</li><li><code>size_ratio</code>: topic 0 is twice as widely spread as topic 1. What is the ratio on the map <code>M30</code>? (Mean distance of the points to their centre, topic 0 / topic 1.) <code>true_ratio</code>: the same in <code>X</code>.</li><li>Draw <code>M5</code> and <code>M30</code> side by side, coloured by <code>topic</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
_r = _n.random.default_rng(2461); topic = _n.repeat([0, 1, 2, 3], 60); X = _r.normal(0, 4.2, (4, 12))[topic] + _r.normal(size=(240, 12)) * _n.array([2.0, 1.0, 1.4, 1.4])[topic][:, None]`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
from sklearn.neighbors import NearestNeighbors`, ``],
      goals: [
      { t: 'Two maps', py: `assert M5.shape == M30.shape == (240, 2) and not np.allclose(M5, M30) and np.shape(pcs) == (240, 2), "<code>TSNE(perplexity=5, random_state=0, init=\\"pca\\").fit_transform(X)</code>"` },
      { t: 'Who keeps the neighbours?', py: `n_ = lambda A: NearestNeighbors(n_neighbors=11).fit(A).kneighbors(A)[1][:, 1:]; assert near(K["pca"], np.mean([len(set(a) & set(b)) / 10 for a, b in zip(n_(X), n_(pcs))]), .01) and K["tsne30"] > K["pca"], "Compare the sets of the ten neighbours, without the point itself"` },
      { t: 'Sizes deceive', py: `s_ = lambda A, t: np.linalg.norm(A[topic == t] - A[topic == t].mean(axis=0), axis=1).mean(); assert near(true_ratio, s_(X, 0) / s_(X, 1), .01) and near(size_ratio, s_(M30, 0) / s_(M30, 1), .02) and size_ratio < true_ratio * .85, "Mean distance to the centre of the topic"` },
      { t: 'Side by side', py: `assert len(axes) >= 2, "<code>fig, ax = plt.subplots(1, 2)</code>"` }
    ],
      hint: '<code>NearestNeighbors(n_neighbors=11).fit(A).kneighbors(A)[1][:, 1:]</code> leaves out the point itself.',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
from sklearn.neighbors import NearestNeighbors
# %%
M5, M30 = [TSNE(perplexity=p, random_state=0, init="pca").fit_transform(X) for p in (5, 30)]
pcs = PCA(2).fit_transform(X)
def hood(A, k):
    return NearestNeighbors(n_neighbors=k + 1).fit(A).kneighbors(A)[1][:, 1:]
def keep(M, k=10):
    return np.mean([len(set(a) & set(b)) / k for a, b in zip(hood(X, k), hood(M, k))])

K = pd.Series({"pca": keep(pcs), "tsne5": keep(M5), "tsne30": keep(M30)})
def spread(A, t):
    q = A[topic == t]
    return np.linalg.norm(q - q.mean(axis=0), axis=1).mean()

size_ratio, true_ratio = spread(M30, 0) / spread(M30, 1), spread(X, 0) / spread(X, 1)
fig, ax = plt.subplots(1, 2, figsize=(7, 3.2))
for a, M, t in zip(ax, [M5, M30], ["perplexity 5", "perplexity 30"]):
    a.scatter(M[:, 0], M[:, 1], c=topic, s=8); a.set_title(t); a.set_xticks([]); a.set_yticks([])
print(round(true_ratio, 2), round(size_ratio, 2))
K.round(2)`
    },
    {
      id: 'maps-2',
      title: 'An island of its own',
      instructions: `<p>On the map of all customers, there is an island far away from everybody else. "These are completely different people!" What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Delete the island', why: 'Without knowing what it is?' },
      { text: 'Report it', why: 'Distances on the map mean little.' },
      { text: 'Look at the rows: which original columns distinguish them? Perhaps it is only a device or an import error', why: 'Yes. The map asks the question, the table answers it.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does t-SNE try to preserve?', options: ['All distances', 'The variance', 'Who are near neighbours', 'The size of the groups'], answer: 2, explain: 'Large distances hardly count.' },
    { q: 'Two islands are far apart on the map. What does this say about the true distance?', options: ['It is large', 'Hardly anything', 'It is zero', 'It is exactly proportional'], answer: 1, explain: 'Only the neighbourhood is reliable.' },
    { q: 'Should you run k-means on the coordinates of a t-SNE map?', options: ['Yes, there are only two columns', 'No, group in the original data and only colour the map', 'Only with a perplexity of 30', 'Yes, but scaled'], answer: 1, explain: 'Otherwise you group the distortions of the map.' }
  ],
  project:
  {
    id: 'maps-p',
    title: 'A caption for the map',
    instructions: `<p>Ida has found a t-SNE map of your customers in your folder: five coloured islands, one of them tiny and far out on the right. She wants to show it to the managers with the title "Our five customer types, and the VIPs far ahead". Write her a better version.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What the map really shows', placeholder: 'Each point is a customer. Close together means ...', rows: 4 }, { label: 'What must not be read from it', placeholder: 'The size, ...', rows: 4 }, { label: 'The new title', placeholder: '...', rows: 4 }, { label: 'The caption, two sentences', placeholder: 'Method: ...', rows: 4 }, { label: 'What we have to do before we talk about "types"', placeholder: '...', rows: 4 }],
    checklist: ['No blame.', 'The caption names the method and says that distances have no meaning.'],
    model: `<p><b>What it shows:</b> each point is a customer, and points close together have similar shopping habits. Nothing more.</p>
<p><b>What must not be read:</b> the size of the islands, their distance from each other, and left or right. "Far out" doesn't mean "far ahead".</p>
<p><b>Title:</b> "Customers with similar shopping habits: a first look".</p>
<p><b>Caption:</b> "Map with t-SNE (perplexity 30) from six columns of last year's purchases. Neighbouring points are similar; sizes, distances and positions of the islands have no meaning."</p>
<p><b>Before we speak of types:</b> we group in the original data, check whether the same groups appear in a second sample, and look at what the small island has in common. It could be 40 good customers, or 40 test accounts of the web shop.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
