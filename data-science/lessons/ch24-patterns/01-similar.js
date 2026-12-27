window.LESSONS.push({
  id: 'similar',
  title: 'What is similar?',
  summary: 'Distance, scale and mixed data.',
  sections: [
    {
      heading: 'No target, no right answer',
      html: `
<p>Until now there was a column that we wanted to predict. Now there is none. The question is: <b>which customers are similar?</b> Are there types? Which plant is different from all the others?</p>
<p>This is called <b>unsupervised learning</b>. The tricky part: nobody can say "wrong". Every method finds <i>something</i>, even in pure noise. So this chapter needs more scepticism than all the others.</p>
`
    },
    {
      heading: 'Similar means: a small distance',
      html: `
<p>For two customers, the usual (Euclidean) distance adds up the squared differences of all columns and takes the root. This hides three decisions that are <b>yours</b>:</p>
<ol><li><b>Which columns?</b> Every column has a say, even the useless ones.</li><li><b>Which scale?</b> Dollars from 0 to 4,000 shout louder than shares from 0 to 1. So usually scale.</li><li><b>Which weight?</b> Scaled means: everything is equally important. Is that so?</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>Raw, Lea is nearer, because only the dollars count. Scaled, it is Jon: they shop in the same way.</p>
`,
      examples: [
        { caption: 'The same three people, two answers', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
p = pd.DataFrame({"visits": [6, 5, 1], "year_spend": [900, 1400, 950], "online": [0.1, 0.1, 0.9]}, index=["Mia", "Jon", "Lea"])
h = pd.read_csv("data/habits.csv")
spread = pd.Series({"visits": h["visits_a_month"].std(), "year_spend": h["year_spend"].std(), "online": h["share_online"].std()})
def to_mia(t): return np.sqrt(((t - t.loc["Mia"]) ** 2).sum(axis=1)).round(2)
print(pd.DataFrame({"raw": to_mia(p), "scaled": to_mia(p / spread)}))`, out: [{"k":"text","v":"        raw  scaled\nMia    0.00    0.00\nJon  500.00    0.97\nLea   50.26    3.80\n"}] }
      ]
    },
    {
      heading: 'Other distances',
      html: `
<div class="tbl"><table><tr><th>distance</th><th>good for</th></tr><tr><td>Euclidean</td><td>a few numeric columns</td></tr><tr><td>Manhattan (sum of the absolute differences)</td><td>when single outliers shouldn't dominate</td></tr><tr><td>cosine (the angle)</td><td>shares and texts: the <b>mix</b> counts, not the size</td></tr><tr><td>Gower</td><td>mixed data: numbers scaled to 0 to 1, categories "same = 0, different = 1", then the mean</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>"small" and "large" buy the same mix. For cosine they are identical.</p>
`,
      examples: [
        { caption: 'Mix instead of size', kind: 'cell', lang: 'python', code: `baskets = pd.DataFrame({"plants": [2, 20, 1], "tools": [1, 10, 2]}, index=["small", "large", "other"])
b = baskets.to_numpy(float)
cos = 1 - (b @ b[0]) / (np.linalg.norm(b, axis=1) * np.linalg.norm(b[0]))
print(pd.DataFrame({"Euclidean": np.linalg.norm(b - b[0], axis=1).round(2), "cosine": cos.round(3)}, index=baskets.index))`, out: [{"k":"text","v":"       Euclidean  cosine\nsmall       0.00     0.0\nlarge      20.12     0.0\nother       1.41     0.2\n"}] }
      ],
      tip: 'Test your distance with five pairs that you know: "These two should be similar, those two not." If it says otherwise, change it before you group anything.'
    }
  ],
  exercises: [
    {
      id: 'similar-1',
      title: 'Distances by hand',
      instructions: `<p><code>c</code> holds 200 customers: <code>visits</code>, <code>spend</code>, <code>online</code> (0 to 1), <code>town</code>, <code>plan</code>.</p>
<ol><li><code>raw</code>: the Euclidean distance of all customers to row 0 over <code>visits</code>, <code>spend</code>, <code>online</code> (Series).</li><li><code>scaled</code>: the same after dividing by the standard deviation.</li><li><code>n_raw</code>, <code>n_scaled</code>: the index of the nearest other customer in both.</li><li><code>gower(i, j)</code>: the mean of five parts: for the three numeric columns |difference| / (max − min), for <code>town</code> and <code>plan</code> 0 if the same, otherwise 1.</li><li><code>twin</code>: the index of the customer with the smallest Gower distance to row 0 (not row 0 itself).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2411); c = _p.DataFrame({"visits": _r.gamma(2, 1.4, 200).round(1), "spend": _r.gamma(2, 420, 200).round(0), "online": _r.beta(.8, 1.2, 200).round(2), "town": _r.choice(["Saltmarsh", "Oakford", "Westbury"], 200), "plan": _r.choice(["none", "small", "large"], 200, p=[.6, .25, .15])})`,
      cells: [`import numpy as np, pandas as pd
num = ["visits", "spend", "online"]
c.head(3)`, ``],
      goals: [
      { t: 'Raw', py: `q = c[num] - c[num].iloc[0]; assert near(raw.tolist(), np.sqrt((q ** 2).sum(axis=1)).tolist()), "<code>np.sqrt(((c[num] - c[num].iloc[0]) ** 2).sum(axis=1))</code>"` },
      { t: 'Scaled', py: `q = (c[num] - c[num].iloc[0]) / c[num].std(); assert near(scaled.tolist(), np.sqrt((q ** 2).sum(axis=1)).tolist(), 1e-2) and n_raw == raw.drop(0).idxmin() and n_scaled == scaled.drop(0).idxmin(), "Divide by <code>c[num].std()</code>. <code>.drop(0).idxmin()</code>"` },
      { t: 'Gower', py: `w_ = lambda i, j: (sum(abs(c[k][i] - c[k][j]) / (c[k].max() - c[k].min()) for k in num) + (c.town[i] != c.town[j]) + (c.plan[i] != c.plan[j])) / 5; assert near(gower(3, 8), w_(3, 8)) and near(gower(5, 5), 0), "Five parts between 0 and 1, then the mean"` },
      { t: 'The twin', py: `w_ = lambda i, j: (sum(abs(c[k][i] - c[k][j]) / (c[k].max() - c[k].min()) for k in num) + (c.town[i] != c.town[j]) + (c.plan[i] != c.plan[j])) / 5; assert twin == min(range(1, 200), key=lambda j: w_(0, j)), "<code>min(range(1, 200), key=lambda j: gower(0, j))</code>"` }
    ],
      hint: '<code>c.loc[i, "town"] != c.loc[j, "town"]</code> gives True or False, which counts as 1 or 0.',
      solution: `# %%
import numpy as np, pandas as pd
num = ["visits", "spend", "online"]
# %%
raw = np.sqrt(((c[num] - c[num].iloc[0]) ** 2).sum(axis=1))
scaled = np.sqrt((((c[num] - c[num].iloc[0]) / c[num].std()) ** 2).sum(axis=1))
n_raw, n_scaled = raw.drop(0).idxmin(), scaled.drop(0).idxmin()
span = c[num].max() - c[num].min()
def gower(i, j):
    parts = ((c.loc[i, num] - c.loc[j, num]).abs() / span).tolist()
    parts += [c.loc[i, k] != c.loc[j, k] for k in ["town", "plan"]]
    return np.mean(parts)

twin = min(range(1, 200), key=lambda j: gower(0, j))
print(n_raw, n_scaled, twin)
c.loc[[0, n_raw, n_scaled, twin]]`
    },
    {
      id: 'similar-2',
      title: 'Which distance?',
      instructions: `<p>You want to group shops by <b>what</b> they sell (shares of 20 categories), no matter how large they are. What fits?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Euclidean on the raw sales', why: 'Then the large shops end up together.' },
      { text: 'Cosine, or Euclidean on the shares', why: 'Yes. The size drops out, the mix remains.' },
      { text: 'Distance between the postcodes', why: 'This is where they are, not what they sell.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why do you usually scale before measuring distances?', options: ['To save memory', 'So that columns with large numbers don\'t decide everything', 'So that all values are positive', 'It is only cosmetic'], answer: 1, explain: 'Dollars would drown out shares.' },
    { q: 'When is cosine a good distance?', options: ['For ages', 'When the mix counts and not the amount', 'For dates', 'Always'], answer: 1, explain: 'For example words in texts or shares in a basket.' },
    { q: 'What is special about learning without a target?', options: ['It needs no data', 'There is no right answer against which you could test the result', 'It is always more accurate', 'It only works for texts'], answer: 1, explain: 'So you need other proofs: stability and usefulness.' }
  ],
  project:
  {
    id: 'similar-p',
    title: 'Like this customer',
    instructions: `<p>Ida wants to write to the 20 customers who are "most like" her best customer. Use <code>habits.csv</code>.</p>
<ol><li><code>best</code>: the <code>customer</code> with the highest <code>year_spend</code>.</li><li><code>Z</code>: the six columns (without <code>customer</code>), scaled to mean 0 and standard deviation 1, index = customer.</li><li><code>like(cust, w=None, n=20)</code>: the n nearest customers (list). <code>w</code>: a dictionary of weights per column (missing ones = 1). Multiply the squared differences by the weight.</li><li><code>A</code>: <code>like(best)</code>. <code>B</code>: <code>like(best, {"year_spend": 0, "basket": 3})</code>: "the money we already know, look at the basket".</li><li><code>overlap</code>: how many are in both lists?</li><li><code>note</code>: explain to Ida in two sentences why there are two lists, and which one you would take for a mail about large tools.</li></ol>`,
    kind: 'nb',
    data: ['habits'],
    cells: [`import numpy as np, pandas as pd
h = pd.read_csv("data/habits.csv")
h.head(3)`, ``, `note = ""`],
    goals: [
    { t: 'The best customer', py: `assert best == h.loc[h.year_spend.idxmax(), "customer"], "<code>h.loc[h[\\"year_spend\\"].idxmax(), \\"customer\\"]</code>"` },
    { t: 'Scaled', py: `assert Z.shape == (620, 6) and abs(Z.mean()).max() < 1e-9 and near(Z.std().tolist(), [1] * 6, .01), "<code>h.set_index(\\"customer\\")</code>, then (x − mean) / std"` },
    { t: 'The function', py: `d_ = ((Z - Z.loc[7]) ** 2).sum(axis=1).drop(7); assert list(like(7, n=5)) == d_.nsmallest(5).index.tolist() and 7 not in like(7), "Leave out the customer itself"` },
    { t: 'Two lists', py: `w_ = pd.Series(1.0, Z.columns); w_["year_spend"] = 0; w_["basket"] = 3; d_ = ((Z - Z.loc[best]) ** 2 * w_).sum(axis=1).drop(best); assert set(B) == set(d_.nsmallest(20).index) and overlap == len(set(A) & set(B)) and len(note) > 60, "<code>pd.Series(1.0, Z.columns)</code>, then overwrite the weights"` }
  ],
    hint: '<code>weights = pd.Series(w or {}).reindex(Z.columns).fillna(1)</code>',
    solution: `# %%
import numpy as np, pandas as pd
h = pd.read_csv("data/habits.csv")
# %%
best = h.loc[h["year_spend"].idxmax(), "customer"]
Z = h.set_index("customer")
Z = (Z - Z.mean()) / Z.std()
def like(cust, w=None, n=20):
    weights = pd.Series(w or {}, dtype=float).reindex(Z.columns).fillna(1)
    dist = ((Z - Z.loc[cust]) ** 2 * weights).sum(axis=1).drop(cust)
    return dist.nsmallest(n).index.tolist()

A, B = like(best), like(best, {"year_spend": 0, "basket": 3})
overlap = len(set(A) & set(B))
print(best, overlap)
h.set_index("customer").loc[[best] + B[:4]]
# %%
note = f"'Similar' depends on what we compare: {overlap} of 20 customers are in both lists. For a mail about large tools I would take the second one, because it looks for people with equally large baskets and not only for equally high yearly sales."`
  }
});
