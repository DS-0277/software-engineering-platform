window.LESSONS.push({
  id: 'kmeans',
  title: 'K-means',
  summary: 'How it works, and choosing the number of groups.',
  sections: [
    {
      heading: 'Two steps, again and again',
      html: `
<p>You want k groups. Put k stakes into the garden, somewhere. Then:</p>
<ol><li><b>Assign:</b> each plant belongs to the nearest stake.</li><li><b>Move:</b> each stake moves to the middle (the mean) of its plants.</li></ol>
<p>Repeat until nothing moves any more. That's <b>k-means</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p>The result depends on the start. So scikit-learn starts several times (<code>n_init=10</code>) and keeps the best result: the one with the smallest sum of squared distances to the centres (<b>inertia</b>).</p>
`,
      examples: [
        { caption: 'K-means in eight lines', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
h = pd.read_csv("data/habits.csv").set_index("customer")
Z = ((h - h.mean()) / h.std()).to_numpy()
rng = np.random.default_rng(4)
centre = Z[rng.choice(len(Z), 4, replace=False)]
for step in range(20):
    group = ((Z[:, None] - centre) ** 2).sum(axis=2).argmin(axis=1)
    new = np.array([Z[group == j].mean(axis=0) for j in range(4)])
    if np.allclose(new, centre): break
    centre = new
print("done after", step, "rounds, group sizes:", np.bincount(group))`, out: [{"k":"text","v":"done after 3 rounds, group sizes: [140 162 228  90]\n"}] }
      ]
    },
    {
      heading: 'How many groups?',
      html: `
<p>The inertia <b>always</b> falls with more groups, down to zero if everybody is alone. So don't look for the minimum. Three aids:</p>
<ul><li><b>Elbow:</b> from where on does another group hardly bring anything?</li><li><b>Silhouette:</b> for each point: how much nearer is it to its own group than to the next one? From −1 to 1, the mean should be high.</li><li><b>Use:</b> how many groups can the business treat differently? Eleven customer types for three kinds of mails are too many.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>Here both speak for four.</p>
`,
      examples: [
        { caption: 'Two aids', kind: 'cell', lang: 'python', code: `from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
for k in range(2, 8):
    m = KMeans(k, n_init=10, random_state=0).fit(Z)
    print(f"k = {k}: inertia {m.inertia_:>5.0f}, silhouette {silhouette_score(Z, m.labels_):.2f}")`, out: [{"k":"text","v":"k = 2: inertia  2103, silhouette 0.53\nk = 3: inertia   951, silhouette 0.55\nk = 4: inertia   535, silhouette 0.60\nk = 5: inertia   455, silhouette 0.50\nk = 6: inertia   388, silhouette 0.45\nk = 7: inertia   367, silhouette 0.42\n"}] }
      ]
    },
    {
      heading: 'What k-means assumes',
      html: `
<p>Round groups of about the same size and spread. It never says "this one belongs nowhere". Each outlier pulls a centre towards itself. In the next lesson you get to know other methods.</p>
`,
      tip: 'Always look at the centres in the <b>original</b> units. "Group 2: z = 1.3" tells nobody anything, "Group 2: 100 dollars per basket" does.'
    }
  ],
  exercises: [
    {
      id: 'kmeans-1',
      title: 'Four kinds of customers',
      instructions: `<p>Work with <code>habits.csv</code>.</p>
<ol><li><code>Z</code>: the six columns scaled with <code>StandardScaler</code> (array).</li><li><code>S</code>: a Series: silhouette for k = 2 to 8 (<code>n_init=10, random_state=0</code>). <code>k</code>: the best one.</li><li><code>h["group"]</code>: the groups for this k.</li><li><code>profile</code>: a table: the means of the six <b>original</b> columns per group, and <code>n</code>.</li><li><code>names</code>: a dictionary: group number to one of <code>"regulars"</code>, <code>"gift buyers"</code>, <code>"online planners"</code>, <code>"project gardeners"</code>. Regulars come most often, gift buyers least often, online planners order online, project gardeners have the largest baskets.</li></ol>`,
      kind: 'nb',
      data: ['habits'],
      cells: [`import numpy as np, pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
h = pd.read_csv("data/habits.csv")
cols = ["visits_a_month", "basket", "share_online", "share_tools", "items_per_order", "year_spend"]`, ``],
      goals: [
      { t: 'Scaled', py: `assert np.shape(Z) == (620, 6) and near(np.asarray(Z).std(axis=0).tolist(), [1] * 6, 1e-6), "<code>StandardScaler().fit_transform(h[cols])</code>"` },
      { t: 'How many?', py: `assert len(S) == 7 and k == S.idxmax() == 4 and near(S[4], silhouette_score(Z, KMeans(4, n_init=10, random_state=0).fit(Z).labels_), .01), "<code>pd.Series({k: silhouette_score(...) for k in range(2, 9)})</code>"` },
      { t: 'The profile', py: `assert h["group"].nunique() == 4 and len(profile) == 4 and near(profile["basket"].sort_index().tolist(), h.groupby("group").basket.mean().tolist(), .01) and profile["n"].sum() == 620, "<code>h.groupby(\\"group\\")[cols].mean()</code>, in dollars and visits, not in z"` },
      { t: 'Names', py: `p_ = h.groupby("group")[cols].mean(); assert names[p_.visits_a_month.idxmax()] == "regulars" and names[p_.visits_a_month.idxmin()] == "gift buyers" and names[p_.share_online.idxmax()] == "online planners" and names[p_.basket.idxmax()] == "project gardeners", "Look for the largest value in each column of the profile"` }
    ],
      hint: '<code>profile["basket"].idxmax()</code> gives the group number.',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
h = pd.read_csv("data/habits.csv")
cols = ["visits_a_month", "basket", "share_online", "share_tools", "items_per_order", "year_spend"]
# %%
Z = StandardScaler().fit_transform(h[cols])
def groups(k):
    return KMeans(k, n_init=10, random_state=0).fit(Z).labels_

S = pd.Series({k: silhouette_score(Z, groups(k)) for k in range(2, 9)})
k = S.idxmax()
h["group"] = groups(k)
profile = h.groupby("group")[cols].mean().assign(n=h["group"].value_counts())
names = {profile["visits_a_month"].idxmax(): "regulars", profile["visits_a_month"].idxmin(): "gift buyers",
         profile["share_online"].idxmax(): "online planners", profile["basket"].idxmax(): "project gardeners"}
print(S.round(2).to_dict())
profile.rename(index=names).round(1)`
    },
    {
      id: 'kmeans-2',
      title: 'The inertia is lowest at k = 20',
      instructions: `<p>"So there are 20 customer types." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Right, the smallest value wins', why: 'With 620 groups, the inertia would even be zero.' },
      { text: 'The inertia always falls with k. Look for the elbow, the silhouette and the use', why: 'Yes.' },
      { text: 'Then rather take k = 1', why: 'That wouldn\'t be a grouping.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What happens in the "move" step?', options: ['The points move to the centre', 'Each centre moves to the mean of its points', 'The groups are renamed', 'The number of groups changes'], answer: 1, explain: 'Hence the name k-means.' },
    { q: 'Why does scikit-learn start several times?', options: ['To save time', 'Because a bad start can lead to a bad result', 'To find k', 'Because of missing values'], answer: 1, explain: 'The best of the starts is kept.' },
    { q: 'What does a silhouette of about 0 mean for a point?', options: ['It is in the perfect group', 'It lies between two groups', 'It is an outlier for certain', 'It is in the wrong file'], answer: 1, explain: 'Just as near to one as to the other.' }
  ],
  project:
  {
    id: 'kmeans-p',
    title: 'Groups that somebody uses',
    instructions: `<p>Rosa has the budget for <b>three</b> kinds of letters. Build groups from <code>habits.csv</code> that fit.</p>
<ol><li><code>h["g3"]</code>: k-means with k = 3 (scaled, <code>n_init=10, random_state=0</code>). <code>h["g4"]</code>: with k = 4.</li><li><code>merged</code>: <code>pd.crosstab(h["g4"], h["g3"])</code>: which two of the four types were joined?</li><li><code>lost</code>: the silhouette with 4 minus the one with 3.</li><li><code>stable</code>: how safe is the start? For <code>random_state</code> 0 to 19 with <code>n_init=1</code> and k = 4: a list of the inertias. <code>bad_starts</code>: how many are more than 5% above the smallest?</li><li><code>letters</code>: a dictionary with three entries: group number of <code>g3</code> to the main idea of the letter (at least 15 characters each).</li></ol>`,
    kind: 'nb',
    data: ['habits'],
    cells: [`import numpy as np, pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
h = pd.read_csv("data/habits.csv")
cols = ["visits_a_month", "basket", "share_online", "share_tools", "items_per_order", "year_spend"]
Z = StandardScaler().fit_transform(h[cols])`, ``],
    goals: [
    { t: 'Three and four', py: `assert h.g3.nunique() == 3 and h.g4.nunique() == 4 and near(silhouette_score(Z, h.g3), silhouette_score(Z, KMeans(3, n_init=10, random_state=0).fit(Z).labels_), .005), "Twice <code>KMeans(...).fit(Z).labels_</code>"` },
    { t: 'Who was joined?', py: `assert merged.shape == (4, 3) and merged.to_numpy().sum() == 620 and near(lost, silhouette_score(Z, h.g4) - silhouette_score(Z, h.g3)), "<code>pd.crosstab</code>"` },
    { t: 'Lucky and unlucky starts', py: `i_ = [KMeans(4, n_init=1, random_state=s, init="random").fit(Z).inertia_ for s in range(3)]; assert len(stable) == 20 and bad_starts == sum(v > 1.05 * min(stable) for v in stable), "<code>KMeans(4, n_init=1, random_state=i).fit(Z).inertia_</code>"` },
    { t: 'Three letters', py: `assert set(letters) == {0, 1, 2} and all(len(v) >= 15 for v in letters.values()), "Look at the means per group before you write"` }
  ],
    hint: '<code>h.groupby("g3")[cols].mean()</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
h = pd.read_csv("data/habits.csv")
cols = ["visits_a_month", "basket", "share_online", "share_tools", "items_per_order", "year_spend"]
Z = StandardScaler().fit_transform(h[cols])
# %%
h["g3"] = KMeans(3, n_init=10, random_state=0).fit(Z).labels_
h["g4"] = KMeans(4, n_init=10, random_state=0).fit(Z).labels_
merged = pd.crosstab(h["g4"], h["g3"])
lost = silhouette_score(Z, h["g4"]) - silhouette_score(Z, h["g3"])
stable = [KMeans(4, n_init=1, random_state=i).fit(Z).inertia_ for i in range(20)]
bad_starts = sum(v > 1.05 * min(stable) for v in stable)
P = h.groupby("g3")[cols].mean()
print(merged, round(lost, 2), bad_starts)
P.round(1)
# %%
letters = {i: "Something new is waiting for you on your next visit" for i in range(3)}
letters[P["basket"].idxmax()] = "Plan your big garden project with us, we deliver"
letters[P["share_online"].idxmax()] = "Order online, and we remember the gift dates"`
  }
});
