/* Tools inside the lessons of chapter 11 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('count-misses', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

n, kind, level = 10, "bell", 0.95        # kind: "bell", "long tail" or "rare"

rng = np.random.default_rng(3)
draw = {"bell": lambda s: rng.normal(20, 5, s), "long tail": lambda s: rng.lognormal(2.5, 1.0, s), "rare": lambda s: (rng.random(s) < 0.05) * 100.0}[kind]
truth = {"bell": 20, "long tail": np.exp(3.0), "rare": 5}[kind]

def intervals(k):
    x = draw((k, n))
    half = stats.t.ppf((1 + level) / 2, n - 1) * x.std(axis=1, ddof=1) / np.sqrt(n)
    return x.mean(axis=1) - half, x.mean(axis=1) + half

lo, hi = intervals(100)
miss = (truth < lo) | (truth > hi)
fig, ax = plt.subplots(figsize=(7, 3))
for good, colour in [(True, "C0"), (False, "C1")]:
    k = np.flatnonzero(miss != good)
    ax.vlines(k, lo[k], hi[k], color=colour, linewidth=2 if good else 3.5)
ax.axhline(truth, linestyle="--", linewidth=1)
L, H = intervals(20_000)
ax.set_title(f"{miss.sum()} of these 100 miss. In the long run, {((L <= truth) & (truth <= H)).mean():.1%} hit.");`]
  });

  DESK.lab('weigh-survey', {
    kind: 'nb',
    text: `<p>Weights have a price: the scatter grows. The <b>effective sample size</b> (Σw)² / Σw² shows it. If single answers get huge weights, the result hangs on a few people.</p>`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
s = pd.read_csv("data/survey.csv")

young, middle = 0.35, 0.35                 # shares among all customers; the rest is 55+

truth = pd.Series({"18-34": young, "35-54": middle, "55+": 1 - young - middle})
w = s["age_group"].map(truth / s["age_group"].value_counts(normalize=True))
g = s.groupby("age_group")["wants_workshops"].mean()
fig, ax = plt.subplots(figsize=(6, 3))
ax.bar(g.index, g * 100, width=0.6)
ax.axhline(s["wants_workshops"].mean() * 100, linestyle="--", color="C1", label="unweighted")
ax.axhline(np.average(s["wants_workshops"], weights=w) * 100, color="C2", label="weighted")
eff = w.sum() ** 2 / (w ** 2).sum()
ax.legend(); ax.set_ylabel("% want workshops")
ax.set_title(f"500 answers count like {eff:.0f}");`]
  });
})();
